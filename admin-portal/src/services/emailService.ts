export interface SendEmailInput {
  to: string | string[];
  subject: string;
  body: string;
  badgeText?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export interface SendEmailResult {
  sent: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Dispatches a real transactional email through the secured `/api/send-email` route
 * powered by configurable SMTP environment variables (`SMTP_USER`, `SMTP_PASS`, etc.).
 */
export async function sendTransactionalEmail(
  input: SendEmailInput
): Promise<SendEmailResult> {
  if (typeof window === "undefined") {
    return { sent: false, error: "Client-side dispatch only" };
  }

  try {
    const res = await fetch("/api/send-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(input),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.ok) {
      console.warn("[emailService] Email dispatch failed:", data?.error || res.statusText);
      return { sent: false, error: data?.error || `HTTP ${res.status}` };
    }

    return { sent: true, messageId: data.messageId };
  } catch (err: any) {
    console.warn("[emailService] Network error sending email:", err);
    return { sent: false, error: err?.message || "Network error" };
  }
}
