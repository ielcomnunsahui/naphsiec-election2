// Server-only: sends NAPHSIEC transactional OTP emails via Resend.
//
// Deliverability principles applied:
// - Simple, single-purpose transactional content (no marketing language).
// - Neutral subject line (no code, no urgency, no ALL CAPS, no emoji).
// - Balanced HTML + plain-text alternative (multipart/alternative via Resend).
// - Minimal inline CSS, no hidden preheader tricks, no tracking pixels.
// - Standards-compliant headers only. Resend adds DKIM/Return-Path/List-Unsubscribe.
// - Verified sending domain aligned with From (SPF + DKIM + DMARC on cohssahui.org).
// - Consistent From address for reputation building.
//
// Never import from client bundles.

const RESEND_ENDPOINT = "https://api.resend.com/emails";

// Verified sender on cohssahui.org. Keep name + local-part stable to build
// sender reputation with Gmail/Outlook/Yahoo. RESEND_FROM_EMAIL overrides
// only if it uses the same verified domain.
const DEFAULT_FROM = "NAPHS Independent Electoral Committee <verify@cohssahui.org>";
const REPLY_TO = "support@cohssahui.org";

function fromAddress() {
  return process.env.RESEND_FROM_EMAIL || DEFAULT_FROM;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
}

function otpHtml(opts: { heading: string; intro: string; code: string }) {
  const { heading, intro, code } = opts;
  // Minimal, semantic HTML. No hidden preheader, no tracking pixels,
  // no external images, no web fonts. Inline styles only.
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(heading)}</title>
  </head>
  <body style="margin:0;padding:24px;background:#ffffff;color:#111827;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;">
    <div style="max-width:520px;margin:0 auto;">
      <p style="margin:0 0 16px 0;">Hello,</p>
      <p style="margin:0 0 16px 0;">${escapeHtml(intro)}</p>
      <p style="margin:0 0 8px 0;">Your verification code is:</p>
      <p style="margin:0 0 16px 0;font-family:Consolas,Menlo,monospace;font-size:26px;font-weight:bold;letter-spacing:4px;color:#111827;">${escapeHtml(code)}</p>
      <p style="margin:0 0 16px 0;">This code will expire in 10 minutes. If you did not request it, you can safely ignore this email.</p>
      <p style="margin:24px 0 0 0;">Thank you,<br />NAPHS Independent Electoral Committee</p>
      <p style="margin:16px 0 0 0;font-size:12px;color:#6b7280;">NAPHS Al-Hikmah University Chapter, Ilorin, Nigeria.</p>
    </div>
  </body>
</html>`;
}

function otpText(opts: { intro: string; code: string }) {
  return [
    "Hello,",
    "",
    opts.intro,
    "",
    `Your verification code: ${opts.code}`,
    "",
    "This code will expire in 10 minutes.",
    "If you did not request it, you can safely ignore this email.",
    "",
    "Thank you,",
    "NAPHS Independent Electoral Committee",
    "NAPHS Al-Hikmah University Chapter, Ilorin, Nigeria.",
  ].join("\n");
}

async function send(payload: Record<string, unknown>) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY not configured");
  const res = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`[resend] ${res.status} ${body}`);
    throw new Error(`Failed to send email (${res.status})`);
  }
}

export async function sendOtpEmail(opts: {
  to: string;
  code: string;
  purpose: "signup" | "password_reset";
}) {
  const heading =
    opts.purpose === "signup"
      ? "Your NAPHSIEC Verification Code"
      : "Your NAPHSIEC Password Reset Code";
  const intro =
    opts.purpose === "signup"
      ? "Please use the code below to verify your email address and complete your voter registration."
      : "Please use the code below to reset the password on your NAPHSIEC account.";
  const subject =
    opts.purpose === "signup"
      ? "Your NAPHSIEC Verification Code"
      : "Your NAPHSIEC Password Reset Code";

  await send({
    from: fromAddress(),
    to: [opts.to],
    subject,
    html: otpHtml({ heading, intro, code: opts.code }),
    text: otpText({ intro, code: opts.code }),
    reply_to: REPLY_TO,
  });
}

// Kept as a no-op export to avoid breaking imports; we no longer send the
// separate "account created" email to preserve Resend quota and reduce
// email volume per user (better for sender reputation).
export async function sendWelcomeEmail(_opts: { to: string; matric: string }) {
  return;
}
