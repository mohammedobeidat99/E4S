import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

interface SendEmailPayload {
  to: string | string[];
  subject: string;
  body: string;
  badgeText?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildBrandedHtmlEmail(params: {
  subject: string;
  body: string;
  badgeText?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}): string {
  const safeSubject = escapeHtml(params.subject);
  const safeBadge = escapeHtml(params.badgeText || "Official Conference Notification");
  const formattedBody = escapeHtml(params.body).replace(/\r?\n/g, "<br/>");
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://e4s-2027-conference.netlify.app").replace(/\/$/, "");
  const siteHost = siteUrl.replace(/^https?:\/\//, "");
  const ctaUrl = params.ctaUrl || `${siteUrl}/portal`;
  const ctaLabel = escapeHtml(params.ctaLabel || "Open Conference Portal");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeSubject}</title>
</head>
<body style="margin:0;padding:0;background-color:#0b0f19;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#e2e8f0;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0b0f19;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#111827;border:1px solid #1f2937;border-radius:16px;overflow:hidden;">
          <!-- Header -->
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

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <div style="display:inline-block;padding:4px 12px;border-radius:9999px;background-color:rgba(132,204,22,0.12);border:1px solid rgba(132,204,22,0.35);color:#84cc16;font-size:11px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:16px;">
                ${safeBadge}
              </div>

              <h1 style="margin:0 0 18px 0;font-size:20px;line-height:1.35;color:#ffffff;font-weight:800;">
                ${safeSubject}
              </h1>

              <div style="font-size:14px;line-height:1.75;color:#cbd5e1;margin-bottom:28px;">
                ${formattedBody}
              </div>

              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="border-radius:10px;background-color:#84cc16;">
                    <a href="${ctaUrl}" target="_blank" style="display:inline-block;padding:12px 24px;font-size:13px;font-weight:800;color:#0b0f19;text-decoration:none;">
                      ${ctaLabel} &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px;background-color:#0d1320;border-top:1px solid #1f2937;font-size:11px;line-height:1.6;color:#94a3b8;">
              <strong style="color:#e2e8f0;">E4S International Conference 2027 Secretariat</strong><br/>
              Hosted by North Carolina A&amp;T State University &bull; Greensboro, NC, USA<br/>
              June 15–16, 2027 &bull; <a href="${siteUrl}" style="color:#84cc16;text-decoration:none;">${siteHost}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function POST(request: NextRequest) {
  try {
    // Require authenticated admin session cookie
    const sessionCookie = request.cookies.get("__session")?.value?.trim();
    if (!sessionCookie) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized: Administrator session required." },
        { status: 401 }
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const smtpUser = process.env.SMTP_USER?.trim() || "admin@e4s-usa.com";
    const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, "").trim();
    const smtpHost = process.env.SMTP_HOST?.trim() || "smtp.office365.com";
    const smtpPort = Number(process.env.SMTP_PORT || "587");
    const smtpFromName =
      process.env.SMTP_FROM_NAME?.trim() || "E4S 2027 Conference Secretariat";

    if (!resendApiKey && (!smtpUser || !smtpPass)) {
      return NextResponse.json(
        { ok: false, error: "Email provider credentials are not configured on the server." },
        { status: 500 }
      );
    }

    const payload = (await request.json()) as Partial<SendEmailPayload>;
    const rawRecipients = Array.isArray(payload.to)
      ? payload.to
      : typeof payload.to === "string"
      ? [payload.to]
      : [];

    const recipients = rawRecipients
      .map((r) => (typeof r === "string" ? r.trim() : ""))
      .filter((r) => r.includes("@"));

    if (recipients.length === 0) {
      return NextResponse.json(
        { ok: false, error: "No valid recipient email address provided." },
        { status: 400 }
      );
    }

    const subject = (payload.subject || "").trim();
    const body = (payload.body || "").trim();
    if (!subject || !body) {
      return NextResponse.json(
        { ok: false, error: "Email subject and body are required." },
        { status: 400 }
      );
    }

    const html = buildBrandedHtmlEmail({
      subject,
      body,
      badgeText: payload.badgeText,
      ctaLabel: payload.ctaLabel,
      ctaUrl: payload.ctaUrl,
    });

    // Prefer Resend API when configured (better deliverability & works with M365 Security Defaults)
    if (resendApiKey) {
      const resendPayload: Record<string, unknown> = {
        from: `${smtpFromName} <${smtpUser}>`,
        to: recipients.length === 1 ? [recipients[0]] : [smtpUser],
        reply_to: smtpUser,
        subject,
        text: body,
        html,
      };
      if (recipients.length > 1) {
        resendPayload.bcc = recipients;
      }

      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(resendPayload),
      });

      const resendData = await resendRes.json().catch(() => ({}));
      if (!resendRes.ok) {
        return NextResponse.json(
          {
            ok: false,
            error:
              resendData?.message ||
              resendData?.error ||
              `Resend API error (${resendRes.status})`,
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        provider: "resend",
        messageId: resendData?.id,
        recipientCount: recipients.length,
      });
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      requireTLS: smtpPort === 587,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const info = await transporter.sendMail({
      from: `"${smtpFromName}" <${smtpUser}>`,
      to: recipients.length === 1 ? recipients[0] : smtpUser,
      bcc: recipients.length > 1 ? recipients : undefined,
      replyTo: smtpUser,
      subject,
      text: body,
      html,
    });

    return NextResponse.json({
      ok: true,
      provider: "smtp",
      messageId: info.messageId,
      recipientCount: recipients.length,
    });
  } catch (err: any) {
    console.error("[/api/send-email] SMTP delivery error:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Failed to send email via SMTP." },
      { status: 500 }
    );
  }
}
