import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export const runtime = "nodejs";

interface BulkUserRowInput {
  email: string;
  name: string;
  university?: string;
  country?: string;
  track?: string;
  role?: string;
}

interface BulkUserResult {
  uid?: string;
  email: string;
  name: string;
  university: string;
  country: string;
  track: string;
  role: string;
  temporaryPassword?: string;
  status: "created" | "skipped" | "error";
  reason?: string;
  emailSent?: boolean;
}

function cleanCell(val: unknown): string {
  if (typeof val !== "string") return String(val ?? "").trim();
  return val.replace(/\u00A0/g, " ").trim();
}

function normalizeRole(raw: string): "admin" | "reviewer" | "author" | "attendee" {
  const lower = raw.toLowerCase();
  if (lower.includes("admin") || lower.includes("chair")) return "admin";
  if (lower.includes("review") || lower.includes("committee")) return "reviewer";
  if (lower.includes("author") || lower.includes("present")) return "author";
  return "reviewer";
}

function normalizeTrack(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower.includes("energy")) return "energy";
  if (lower.includes("engineer")) return "engineering";
  if (lower.includes("environ")) return "environment";
  if (lower.includes("sustain")) return "sustainability";
  return lower || "energy";
}

function generateTempPassword(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.randomBytes(8);
  let suffix = "";
  for (let i = 0; i < 8; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `E4S-${suffix}!`;
}

async function sendWelcomeCredentialsEmail(params: {
  email: string;
  name: string;
  role: string;
  track: string;
  temporaryPassword: string;
}): Promise<boolean> {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (!resendApiKey) return false;

  const fromEmail = process.env.SMTP_USER?.trim() || "admin@e4s-usa.com";
  const fromName =
    process.env.SMTP_FROM_NAME?.trim() || "E4S 2027 Conference Secretariat";
  const isAdminRole = params.role === "admin";
  const loginUrl = isAdminRole
    ? "https://e4s-admin-2027.netlify.app/admin/login"
    : "https://e4s-conference-2027.netlify.app/login";
  const roleLabel = isAdminRole
    ? "Conference Administrator"
    : params.role === "reviewer"
    ? "Peer Reviewer"
    : params.role.toUpperCase();

  const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:0;background-color:#0b0f19;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#e2e8f0;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0b0f19;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#111827;border:1px solid #1f2937;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:28px 32px;background:linear-gradient(135deg,#0f172a 0%,#14261c 100%);border-bottom:1px solid #1f2937;">
              <div style="font-size:22px;font-weight:900;letter-spacing:1px;color:#ffffff;">
                E<span style="color:#84cc16;">4</span>S <span style="font-weight:700;font-size:16px;letter-spacing:2px;color:#cbd5e1;">CONFERENCE 2027</span>
              </div>
              <div style="font-size:11px;font-weight:600;letter-spacing:1.5px;color:#84cc16;margin-top:4px;text-transform:uppercase;">
                Ideas &nbsp;&nbsp; Innovation &nbsp;&nbsp; Impact
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <div style="display:inline-block;padding:4px 12px;border-radius:9999px;background-color:rgba(132,204,22,0.12);border:1px solid rgba(132,204,22,0.35);color:#84cc16;font-size:11px;font-weight:700;text-transform:uppercase;margin-bottom:16px;">
                Account Provisioned • ${roleLabel}
              </div>
              <h1 style="margin:0 0 14px 0;font-size:20px;color:#ffffff;font-weight:800;">
                Welcome to E4S International Conference 2027
              </h1>
              <p style="font-size:14px;line-height:1.7;color:#cbd5e1;margin:0 0 20px 0;">
                Dear <strong>${params.name}</strong>,<br/><br/>
                Your <strong>${roleLabel}</strong> account for the <strong>${params.track.toUpperCase()}</strong> track has been created by the E4S 2027 Conference Directorate.
              </p>
              <div style="background:#0b0f19;border:1px solid #1f2937;border-radius:12px;padding:16px 20px;margin-bottom:20px;font-size:13px;">
                <div style="margin-bottom:8px;"><span style="color:#94a3b8;">Login Email:</span> <strong style="color:#ffffff;">${params.email}</strong></div>
                <div><span style="color:#94a3b8;">Temporary Password:</span> <strong style="color:#84cc16;font-family:monospace;font-size:14px;">${params.temporaryPassword}</strong></div>
              </div>
              <p style="font-size:12px;line-height:1.6;color:#fbbf24;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.3);border-radius:10px;padding:12px 14px;margin:0 0 24px 0;">
                <strong>Security Notice:</strong> For your security, you will be required to set a new personal password immediately after signing in for the first time.
              </p>
              <a href="${loginUrl}" target="_blank" style="display:inline-block;padding:12px 24px;border-radius:10px;background-color:#84cc16;color:#0b0f19;font-size:13px;font-weight:800;text-decoration:none;">
                Sign In to Your Portal &rarr;
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background-color:#0d1320;border-top:1px solid #1f2937;font-size:11px;line-height:1.6;color:#94a3b8;">
              <strong style="color:#e2e8f0;">E4S International Conference 2027 Secretariat</strong><br/>
              Hosted by North Carolina A&amp;T State University &bull; Greensboro, NC, USA &bull; June 15–16, 2027
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${fromName} <${fromEmail}>`,
        to: [params.email],
        reply_to: fromEmail,
        subject: `[E4S 2027] Your ${roleLabel} Account Credentials`,
        html,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get("__session")?.value?.trim();
    if (!sessionCookie) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized: Administrator session required." },
        { status: 401 }
      );
    }

    const firebaseApiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
    if (!firebaseApiKey) {
      return NextResponse.json(
        { ok: false, error: "Firebase API key is not configured on the server." },
        { status: 500 }
      );
    }

    const body = (await request.json()) as {
      users?: BulkUserRowInput[];
      sendWelcomeEmail?: boolean;
    };

    const rows = Array.isArray(body.users) ? body.users : [];
    const sendWelcomeEmail = Boolean(body.sendWelcomeEmail);

    if (rows.length === 0) {
      return NextResponse.json(
        { ok: false, error: "No user rows provided." },
        { status: 400 }
      );
    }

    if (rows.length > 200) {
      return NextResponse.json(
        { ok: false, error: "Maximum 200 accounts per batch upload." },
        { status: 400 }
      );
    }

    const results: BulkUserResult[] = [];

    for (const rawRow of rows) {
      const email = cleanCell(rawRow.email).toLowerCase();
      const name = cleanCell(rawRow.name) || email.split("@")[0] || "Conference Member";
      const university = cleanCell(rawRow.university) || "E4S Partner Institution";
      const country = cleanCell(rawRow.country) || "USA";
      const track = normalizeTrack(cleanCell(rawRow.track));
      const role = normalizeRole(cleanCell(rawRow.role));

      if (!email || !email.includes("@")) {
        results.push({
          email: email || "(empty)",
          name,
          university,
          country,
          track,
          role,
          status: "error",
          reason: "Invalid email address",
        });
        continue;
      }

      const temporaryPassword = generateTempPassword();

      try {
        const signUpRes = await fetch(
          `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(firebaseApiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email,
              password: temporaryPassword,
              returnSecureToken: true,
            }),
          }
        );

        const signUpData = (await signUpRes.json().catch(() => ({}))) as {
          localId?: string;
          idToken?: string;
          error?: { message?: string };
        };

        if (!signUpRes.ok || !signUpData.localId) {
          const errCode = signUpData?.error?.message || "FIREBASE_SIGNUP_FAILED";
          if (errCode.includes("EMAIL_EXISTS")) {
            results.push({
              email,
              name,
              university,
              country,
              track,
              role,
              status: "skipped",
              reason: "Email already registered",
            });
          } else {
            results.push({
              email,
              name,
              university,
              country,
              track,
              role,
              status: "error",
              reason: errCode,
            });
          }
          continue;
        }

        // Update Firebase Auth displayName
        if (signUpData.idToken) {
          await fetch(
            `https://identitytoolkit.googleapis.com/v1/accounts:update?key=${encodeURIComponent(firebaseApiKey)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                idToken: signUpData.idToken,
                displayName: name,
                returnSecureToken: false,
              }),
            }
          ).catch(() => {});
        }

        let emailSent = false;
        if (sendWelcomeEmail) {
          emailSent = await sendWelcomeCredentialsEmail({
            email,
            name,
            role,
            track,
            temporaryPassword,
          });
        }

        results.push({
          uid: signUpData.localId,
          email,
          name,
          university,
          country,
          track,
          role,
          temporaryPassword,
          status: "created",
          emailSent,
        });
      } catch (rowErr: any) {
        results.push({
          email,
          name,
          university,
          country,
          track,
          role,
          status: "error",
          reason: rowErr?.message || "Unexpected error",
        });
      }
    }

    return NextResponse.json({
      ok: true,
      summary: {
        total: results.length,
        created: results.filter((r) => r.status === "created").length,
        skipped: results.filter((r) => r.status === "skipped").length,
        errors: results.filter((r) => r.status === "error").length,
      },
      results,
    });
  } catch (err: any) {
    console.error("[/api/bulk-create-users] Error:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Bulk user creation failed." },
      { status: 500 }
    );
  }
}
