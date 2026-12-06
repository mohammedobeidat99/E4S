import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const {
      category = "Sponsorship",
      topic = "",
      companyName = "",
      contactPerson = "",
      email = "",
      phone = "",
      message = "",
    } = body;

    if (!email || !contactPerson) {
      return NextResponse.json(
        { ok: false, error: "Contact person and email are required." },
        { status: 400 }
      );
    }

    const resendKey = process.env.RESEND_API_KEY;
    const adminEmail = process.env.ADMIN_EMAIL || "admin@e4s-usa.com";

    if (!resendKey) {
      return NextResponse.json({
        ok: true,
        emailed: false,
        note: "Inquiry recorded (RESEND_API_KEY not configured).",
      });
    }

    const subject = `[E4S 2027 ${category} Inquiry] ${topic || companyName || contactPerson}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #111827;">
        <div style="background: #102a20; color: #ffffff; padding: 20px 24px; border-radius: 12px 12px 0 0;">
          <h2 style="margin: 0; font-size: 18px;">New ${category} Question — E4S 2027</h2>
          <p style="margin: 6px 0 0; font-size: 13px; color: #b7e4c7;">Submitted directly from the E4S 2027 Conference Website (No account required)</p>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 12px 12px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr><td style="padding: 6px 0; color: #6b7280; width: 150px;"><strong>Topic / Package:</strong></td><td style="padding: 6px 0;">${topic || "General"}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7280;"><strong>Organization:</strong></td><td style="padding: 6px 0;">${companyName || "—"}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7280;"><strong>Contact Person:</strong></td><td style="padding: 6px 0;">${contactPerson}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7280;"><strong>Email:</strong></td><td style="padding: 6px 0;"><a href="mailto:${email}">${email}</a></td></tr>
            <tr><td style="padding: 6px 0; color: #6b7280;"><strong>Phone:</strong></td><td style="padding: 6px 0;">${phone || "—"}</td></tr>
          </table>
          <div style="margin-top: 16px; padding: 14px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px;">
            <div style="font-size: 12px; color: #6b7280; margin-bottom: 6px;"><strong>Question / Message:</strong></div>
            <div style="font-size: 13px; white-space: pre-wrap; line-height: 1.5;">${message || "No additional notes provided."}</div>
          </div>
          <p style="margin-top: 18px; font-size: 12px; color: #6b7280;">
            You can reply directly to this email to respond to <strong>${contactPerson}</strong> (${email}).
          </p>
        </div>
      </div>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "E4S 2027 Conference Secretariat <admin@e4s-usa.com>",
        to: [adminEmail],
        reply_to: email,
        subject,
        html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("Resend inquiry error:", res.status, errText);
      return NextResponse.json({ ok: true, emailed: false });
    }

    return NextResponse.json({ ok: true, emailed: true });
  } catch (err: any) {
    console.error("/api/inquiry error:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Failed to send inquiry." },
      { status: 500 }
    );
  }
}
