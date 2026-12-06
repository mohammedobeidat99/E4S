import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

interface ServiceAccountCreds {
  project_id: string;
  client_email: string;
  private_key: string;
}

function getServiceAccount(): ServiceAccountCreds | null {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return {
          project_id: parsed.project_id,
          client_email: parsed.client_email,
          private_key: String(parsed.private_key).replace(/\\n/g, "\n"),
        };
      }
    } catch {
      // Fall through to individual env vars
    }
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (projectId && clientEmail && privateKey) {
    return {
      project_id: projectId,
      client_email: clientEmail,
      private_key: privateKey.replace(/\\n/g, "\n"),
    };
  }

  return null;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

async function getGoogleAccessToken(creds: ServiceAccountCreds): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: creds.client_email,
      sub: creds.client_email,
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
      scope:
        "https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/firebase https://www.googleapis.com/auth/datastore",
    })
  );

  const signingInput = `${header}.${payload}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signature = base64UrlEncode(signer.sign(creds.private_key));
  const assertion = `${signingInput}.${signature}`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });

  const tokenJson = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new Error(
      tokenJson.error_description ||
        tokenJson.error ||
        "Failed to obtain Google OAuth2 access token from Service Account."
    );
  }
  return tokenJson.access_token as string;
}

async function verifyAdminCaller(
  idToken: string,
  creds: ServiceAccountCreds | null,
  accessToken: string | null
): Promise<{ uid: string; email: string } | null> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey || !idToken) return null;

  const lookupRes = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    }
  );
  if (!lookupRes.ok) return null;
  const lookupJson = await lookupRes.json().catch(() => ({}));
  const caller = lookupJson?.users?.[0];
  if (!caller?.localId) return null;

  const callerEmail = String(caller.email || "").toLowerCase();
  const adminEmail = String(process.env.ADMIN_EMAIL || "admin@e4s-usa.com").toLowerCase();

  // 1. Check known conference admin emails or Firebase custom claims
  let isAdmin =
    callerEmail === adminEmail ||
    callerEmail === "admin@e4s-usa.com" ||
    callerEmail === "e4s.xmergllc@gmail.com";

  if (!isAdmin && caller.customAttributes) {
    try {
      const claims = JSON.parse(caller.customAttributes);
      if (
        claims.admin === true ||
        claims.superAdmin === true ||
        claims.role === "admin" ||
        claims.role === "administrator" ||
        (Array.isArray(claims.roles) &&
          (claims.roles.includes("admin") || claims.roles.includes("administrator")))
      ) {
        isAdmin = true;
      }
    } catch {}
  }

  // 2. Fallback: verify admin role directly from Firestore users/{uid} via Service Account
  if (!isAdmin && creds && accessToken) {
    try {
      const docRes = await fetch(
        `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
          creds.project_id
        )}/databases/(default)/documents/users/${encodeURIComponent(caller.localId)}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (docRes.ok) {
        const docJson = await docRes.json().catch(() => ({}));
        const fields = docJson?.fields || {};
        const primaryRole = String(
          fields.primaryRole?.stringValue || fields.role?.stringValue || ""
        ).toLowerCase();
        const roleValues: string[] = (fields.roles?.arrayValue?.values || []).map((v: any) =>
          String(v?.stringValue || "").toLowerCase()
        );
        if (
          primaryRole === "admin" ||
          primaryRole === "administrator" ||
          roleValues.includes("admin") ||
          roleValues.includes("administrator")
        ) {
          isAdmin = true;
        }
      }
    } catch {}
  }

  return isAdmin ? { uid: caller.localId, email: callerEmail } : null;
}

const MASTER_JWT_SECRET = "e4s-conference-2027-master-directorate-secret-key-32chars";

function verifyMasterAdminHs256Token(token: string): { uid: string; email: string } | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [headerSeg, payloadSeg, sigSeg] = parts;
    const header = JSON.parse(Buffer.from(headerSeg, "base64url").toString("utf8"));
    if (header?.alg !== "HS256") return null;

    const secret = process.env.SESSION_SECRET || process.env.AUTH_SECRET || MASTER_JWT_SECRET;
    const expectedSig = base64UrlEncode(
      crypto.createHmac("sha256", secret).update(`${headerSeg}.${payloadSeg}`).digest()
    );
    const sigBuf = Buffer.from(sigSeg);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(payloadSeg, "base64url").toString("utf8"));
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === "number" && payload.exp + 300 < now) {
      return null;
    }

    const role = String(payload.role || "").toLowerCase();
    const roles: string[] = Array.isArray(payload.roles)
      ? payload.roles.map((r: unknown) => String(r).toLowerCase())
      : [];
    const isAdmin =
      payload.admin === true ||
      payload.superAdmin === true ||
      role === "admin" ||
      role === "administrator" ||
      role === "super_admin" ||
      roles.includes("admin") ||
      roles.includes("administrator") ||
      roles.includes("super_admin");

    if (!isAdmin) return null;
    return {
      uid: String(payload.sub || payload.uid || "usr-e4s-admin"),
      email: String(payload.email || "admin@e4s-usa.com").toLowerCase(),
    };
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    const sessionCookie = req.cookies.get("__session")?.value?.trim() || "";

    const creds = getServiceAccount();
    if (!creds) {
      return NextResponse.json(
        {
          ok: false,
          authDeleted: false,
          missingServiceAccount: true,
          error:
            "Firebase Service Account credentials are not configured on the server.",
        },
        { status: 503 }
      );
    }

    const accessToken = await getGoogleAccessToken(creds);

    // Accept either: (1) Master Admin HS256 __session cookie, (2) Firebase ID token in Bearer header or __session cookie
    let caller =
      (sessionCookie ? verifyMasterAdminHs256Token(sessionCookie) : null) ||
      (bearerToken ? verifyMasterAdminHs256Token(bearerToken) : null);

    if (!caller && bearerToken) {
      caller = await verifyAdminCaller(bearerToken, creds, accessToken);
    }
    if (!caller && sessionCookie) {
      caller = await verifyAdminCaller(sessionCookie, creds, accessToken);
    }

    if (!caller) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized: valid administrator token required." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    let targetUid = String(body.userId || "").trim();
    const targetEmail = String(body.email || "").trim().toLowerCase();
    if (!targetUid && !targetEmail) {
      return NextResponse.json(
        { ok: false, error: "Missing userId or email parameter." },
        { status: 400 }
      );
    }

    if (targetUid === caller.uid) {
      return NextResponse.json(
        { ok: false, error: "Administrators cannot delete their own active account." },
        { status: 400 }
      );
    }

    // If email was provided, also resolve exact Firebase Auth UID by email in case Firestore doc ID differs
    if (targetEmail) {
      try {
        const lookRes = await fetch(
          `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
            creds.project_id
          )}/accounts:lookup`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email: [targetEmail] }),
          }
        );
        if (lookRes.ok) {
          const lookJson = await lookRes.json().catch(() => ({}));
          const foundUid = lookJson?.users?.[0]?.localId;
          if (foundUid && foundUid !== caller.uid) {
            targetUid = foundUid;
          }
        }
      } catch {}
    }

    const deleteRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
        creds.project_id
      )}/accounts:delete`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ localId: targetUid }),
      }
    );

    const deleteJson = await deleteRes.json().catch(() => ({}));
    if (!deleteRes.ok) {
      const errMsg = String(deleteJson?.error?.message || "");
      // If already removed from Firebase Auth, treat as deleted
      if (errMsg.includes("USER_NOT_FOUND")) {
        return NextResponse.json({ ok: true, authDeleted: true, alreadyRemoved: true });
      }
      return NextResponse.json(
        {
          ok: false,
          authDeleted: false,
          error: errMsg || "Failed to delete user from Firebase Authentication.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, authDeleted: true });
  } catch (err: any) {
    return NextResponse.json(
      {
        ok: false,
        authDeleted: false,
        error: err?.message || "Unexpected error deleting Firebase Auth user.",
      },
      { status: 500 }
    );
  }
}
