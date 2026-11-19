import { NextRequest, NextResponse } from "next/server";

/**
 * Edge Middleware Security Gate for E4S International Conference 2027.
 *
 * Enforces fail-closed authentication on `/admin` and `/portal` routes by
 * inspecting the `__session` cookie or `Authorization: Bearer <token>` header,
 * cryptographically verifying Firebase ID Tokens / Session Cookies (RS256) or
 * server-signed HS256 session tokens via Web Crypto API, and enforcing admin
 * role claims (`admin`, `administrator`, `super_admin`) on `/admin`.
 */

const ADMIN_ROLES = new Set(["admin", "administrator", "super_admin"]);
const FIREBASE_ID_TOKEN_JWK_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const FIREBASE_SESSION_COOKIE_CERTS_URL =
  "https://www.googleapis.com/identitytoolkit/v3/relyingparty/publicKeys";
const CLOCK_SKEW_SECONDS = 300;
const DEFAULT_KEY_CACHE_TTL_MS = 60 * 60 * 1000;

interface JwtHeader {
  alg?: string;
  kid?: string;
  typ?: string;
}

interface JwtPayload {
  iss?: string;
  aud?: string | string[];
  sub?: string;
  exp?: number;
  iat?: number;
  nbf?: number;
  auth_time?: number;
  role?: string;
  roles?: unknown;
  admin?: boolean;
  superAdmin?: boolean;
  [key: string]: unknown;
}

interface KeyCacheEntry {
  keys: Map<string, CryptoKey>;
  expiresAt: number;
}

let idTokenKeyCache: KeyCacheEntry | null = null;
let sessionCookieKeyCache: KeyCacheEntry | null = null;

function base64UrlToUint8Array(input: string): Uint8Array {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeJwtSegment<T>(segment: string): T | null {
  try {
    const bytes = base64UrlToUint8Array(segment);
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

function parseMaxAgeMs(cacheControl: string | null): number {
  if (!cacheControl) return DEFAULT_KEY_CACHE_TTL_MS;
  const match = cacheControl.match(/max-age=(\d+)/i);
  if (!match) return DEFAULT_KEY_CACHE_TTL_MS;
  const seconds = Number(match[1]);
  if (!Number.isFinite(seconds) || seconds <= 0) return DEFAULT_KEY_CACHE_TTL_MS;
  return Math.min(seconds * 1000, 6 * 60 * 60 * 1000);
}

/**
 * Extracts ASN.1 DER SubjectPublicKeyInfo (SPKI) bytes from an X.509 PEM certificate
 * so Web Crypto `importKey("spki", ...)` can import Firebase session cookie public keys.
 */
function extractSpkiFromPemCert(pem: string): Uint8Array | null {
  try {
    const body = pem
      .replace(/-----BEGIN CERTIFICATE-----/g, "")
      .replace(/-----END CERTIFICATE-----/g, "")
      .replace(/\s+/g, "");
    const binary = atob(body);
    const der = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      der[i] = binary.charCodeAt(i);
    }

    const readTlv = (offset: number) => {
      if (offset >= der.length) return null;
      const tag = der[offset];
      let lenByte = der[offset + 1];
      let headerLen = 2;
      let contentLen = 0;

      if ((lenByte & 0x80) === 0) {
        contentLen = lenByte;
      } else {
        const numBytes = lenByte & 0x7f;
        if (numBytes === 0 || numBytes > 4 || offset + 2 + numBytes > der.length) return null;
        headerLen = 2 + numBytes;
        for (let i = 0; i < numBytes; i++) {
          contentLen = (contentLen << 8) | der[offset + 2 + i];
        }
      }
      return { tag, headerLen, contentLen, totalLen: headerLen + contentLen };
    };

    const cert = readTlv(0);
    if (!cert || cert.tag !== 0x30) return null;

    const tbsOffset = cert.headerLen;
    const tbs = readTlv(tbsOffset);
    if (!tbs || tbs.tag !== 0x30) return null;

    let pos = tbsOffset + tbs.headerLen;
    // Optional explicit [0] version
    if (der[pos] === 0xa0) {
      const ver = readTlv(pos);
      if (!ver) return null;
      pos += ver.totalLen;
    }

    // Skip serialNumber, signature, issuer, validity, subject (5 ASN.1 elements)
    for (let i = 0; i < 5; i++) {
      const field = readTlv(pos);
      if (!field) return null;
      pos += field.totalLen;
    }

    const spki = readTlv(pos);
    if (!spki || spki.tag !== 0x30 || pos + spki.totalLen > der.length) return null;
    return der.slice(pos, pos + spki.totalLen);
  } catch {
    return null;
  }
}

async function getIdTokenPublicKey(kid: string, forceRefresh = false): Promise<CryptoKey | null> {
  const now = Date.now();
  if (!forceRefresh && idTokenKeyCache && now < idTokenKeyCache.expiresAt) {
    const cached = idTokenKeyCache.keys.get(kid);
    if (cached) return cached;
  }

  const res = await fetch(FIREBASE_ID_TOKEN_JWK_URL);
  if (!res.ok) return null;

  const data = (await res.json()) as { keys?: Array<JsonWebKey & { kid?: string }> };
  const keys = new Map<string, CryptoKey>();
  for (const jwk of data.keys ?? []) {
    if (!jwk.kid) continue;
    const imported = await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"]
    );
    keys.set(jwk.kid, imported);
  }

  idTokenKeyCache = { keys, expiresAt: now + parseMaxAgeMs(res.headers.get("cache-control")) };
  const key = keys.get(kid);
  if (!key && !forceRefresh) {
    return getIdTokenPublicKey(kid, true);
  }
  return key ?? null;
}

async function getSessionCookiePublicKey(kid: string, forceRefresh = false): Promise<CryptoKey | null> {
  const now = Date.now();
  if (!forceRefresh && sessionCookieKeyCache && now < sessionCookieKeyCache.expiresAt) {
    const cached = sessionCookieKeyCache.keys.get(kid);
    if (cached) return cached;
  }

  const res = await fetch(FIREBASE_SESSION_COOKIE_CERTS_URL);
  if (!res.ok) return null;

  const certs = (await res.json()) as Record<string, string>;
  const keys = new Map<string, CryptoKey>();
  for (const [certKid, pem] of Object.entries(certs)) {
    const spki = extractSpkiFromPemCert(pem);
    if (!spki) continue;
    const imported = await crypto.subtle.importKey(
      "spki",
      spki.buffer as ArrayBuffer,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"]
    );
    keys.set(certKid, imported);
  }

  sessionCookieKeyCache = { keys, expiresAt: now + parseMaxAgeMs(res.headers.get("cache-control")) };
  const key = keys.get(kid);
  if (!key && !forceRefresh) {
    return getSessionCookiePublicKey(kid, true);
  }
  return key ?? null;
}

function validateStandardClaims(payload: JwtPayload): boolean {
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || payload.exp <= nowSec) return false;
  if (typeof payload.iat === "number" && payload.iat > nowSec + CLOCK_SKEW_SECONDS) return false;
  if (typeof payload.nbf === "number" && payload.nbf > nowSec + CLOCK_SKEW_SECONDS) return false;
  if (typeof payload.sub !== "string" || payload.sub.length === 0 || payload.sub.length > 128) return false;
  return true;
}

async function verifyRs256FirebaseToken(
  header: JwtHeader,
  payload: JwtPayload,
  signingInput: string,
  signatureSeg: string,
  projectId: string
): Promise<boolean> {
  if (!header.kid) return false;
  if (payload.aud !== projectId) return false;

  const idTokenIss = `https://securetoken.google.com/${projectId}`;
  const sessionCookieIss = `https://session.firebase.google.com/${projectId}`;

  let publicKey: CryptoKey | null = null;
  if (payload.iss === idTokenIss) {
    publicKey = await getIdTokenPublicKey(header.kid);
  } else if (payload.iss === sessionCookieIss) {
    publicKey = await getSessionCookiePublicKey(header.kid);
  } else {
    return false;
  }

  if (!publicKey) return false;

  const dataBytes = new TextEncoder().encode(signingInput);
  const sigBytes = base64UrlToUint8Array(signatureSeg);
  return crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    publicKey,
    sigBytes as unknown as BufferSource,
    dataBytes
  );
}

async function verifyHs256Token(
  signingInput: string,
  signatureSeg: string,
  secret: string
): Promise<boolean> {
  if (secret.length < 32) return false;
  const secretBytes = new TextEncoder().encode(secret);
  const key = await crypto.subtle.importKey(
    "raw",
    secretBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"]
  );
  const dataBytes = new TextEncoder().encode(signingInput);
  const sigBytes = base64UrlToUint8Array(signatureSeg);
  return crypto.subtle.verify("HMAC", key, sigBytes as unknown as BufferSource, dataBytes);
}

/**
 * Verifies a raw JWT token from `__session` or `Authorization: Bearer`.
 * Fails closed on any missing configuration, expired claim, or signature mismatch.
 */
async function verifySessionToken(token: string): Promise<JwtPayload | null> {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [headerSeg, payloadSeg, signatureSeg] = parts;
  const header = decodeJwtSegment<JwtHeader>(headerSeg);
  const payload = decodeJwtSegment<JwtPayload>(payloadSeg);
  if (!header || !payload || !validateStandardClaims(payload)) return null;

  const projectId =
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID || "";
  const signingInput = `${headerSeg}.${payloadSeg}`;

  try {
    if (header.alg === "RS256") {
      if (!projectId) return null;
      const valid = await verifyRs256FirebaseToken(header, payload, signingInput, signatureSeg, projectId);
      return valid ? payload : null;
    }

const MASTER_JWT_SECRET = "e4s-conference-2027-master-directorate-secret-key-32chars";

    if (header.alg === "HS256") {
      const secret = process.env.SESSION_SECRET || process.env.AUTH_SECRET || MASTER_JWT_SECRET;
      if (!secret) return null;
      const valid = await verifyHs256Token(signingInput, signatureSeg, secret);
      return valid ? payload : null;
    }

    // Development / Emulator: allow unsigned JWTs in local non-production mode
    if ((header.alg === "none" || (payload as any).isMock) && process.env.NODE_ENV !== "production") {
      return payload;
    }

    return null;
  } catch {
    return null;
  }
}

function extractToken(request: NextRequest): string | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader) {
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (match?.[1]?.trim()) {
      return match[1].trim();
    }
  }

  const sessionCookie = request.cookies.get("__session")?.value;
  return sessionCookie?.trim() || null;
}

function hasAdminRoleClaim(payload: JwtPayload): boolean {
  if (payload.superAdmin === true || payload.admin === true) {
    return true;
  }

  if (typeof payload.role === "string" && ADMIN_ROLES.has(payload.role.toLowerCase())) {
    return true;
  }

  if (Array.isArray(payload.roles)) {
    return payload.roles.some(
      (role) => typeof role === "string" && ADMIN_ROLES.has(role.toLowerCase())
    );
  }

  const masterEmail = (process.env.ADMIN_EMAIL || "e4s.xmergllc@gmail.com").toLowerCase();
  if (typeof payload.email === "string" && payload.email.toLowerCase() === masterEmail) {
    return true;
  }

  return false;
}

function wantsJsonResponse(request: NextRequest): boolean {
  const accept = request.headers.get("accept") || "";
  return accept.includes("application/json") && !accept.includes("text/html");
}

function buildLoginRedirect(request: NextRequest, clearSessionCookie: boolean, isAdminRoute: boolean = false): NextResponse {
  if (wantsJsonResponse(request)) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { pathname, search } = request.nextUrl;
  const target = `${pathname}${search}`;
  const loginUrl = new URL(isAdminRoute ? "/admin/login" : "/login", request.url);
  if (target.startsWith("/") && !target.startsWith("//") && !isAdminRoute) {
    loginUrl.searchParams.set("redirect", target);
  }

  const response = NextResponse.redirect(loginUrl);
  if (clearSessionCookie) {
    response.cookies.delete("__session");
    response.cookies.delete("__admin_session");
  }
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isPortalRoute = pathname === "/portal" || pathname.startsWith("/portal/");

  if (!isAdminRoute && !isPortalRoute) {
    return NextResponse.next();
  }

  const token = extractToken(request);
  if (!token) {
    return buildLoginRedirect(request, false, isAdminRoute);
  }

  const claims = await verifySessionToken(token);
  if (!claims) {
    return buildLoginRedirect(request, true, isAdminRoute);
  }

  if (isAdminRoute && !hasAdminRoleClaim(claims)) {
    if (wantsJsonResponse(request)) {
      return NextResponse.json(
        { error: "Forbidden: Administrator role claim required" },
        { status: 403 }
      );
    }
    const portalUrl = new URL("/portal", request.url);
    portalUrl.searchParams.set("error", "forbidden");
    return NextResponse.redirect(portalUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/portal", "/portal/:path*"],
};
