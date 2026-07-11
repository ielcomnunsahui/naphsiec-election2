// Server-only: sends NAPHSIEC transactional emails via Resend.
// Optimised for inbox delivery: clean HTML + plain text, proper headers,
// no promotional content, single call-to-info.
// Never import from client bundles.

const RESEND_ENDPOINT = "https://api.resend.com/emails";

// Verified sender on huinaphs.xyz. RESEND_FROM_EMAIL overrides if set to a
// value on the same verified domain.
const DEFAULT_FROM = "NAPHS Independent Electoral Committee <verify@huinaphs.xyz>";
const REPLY_TO = "no-reply@huinaphs.xyz";

function fromAddress() {
  return process.env.RESEND_FROM_EMAIL || DEFAULT_FROM;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
}

function otpHtml(opts: { heading: string; intro: string; code: string; preheader: string }) {
  const { heading, intro, code, preheader } = opts;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(heading)}</title>
  </head>
  <body style="margin:0;padding:0;background:#ffffff;color:#111827;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <span style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;overflow:hidden;">${escapeHtml(preheader)}</span>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;width:100%;">
            <tr><td style="padding:0 8px 24px 8px;font-size:14px;color:#374151;">NAPHSIEC</td></tr>
            <tr>
              <td style="padding:8px;">
                <h1 style="margin:0 0 12px 0;font-size:20px;font-weight:600;color:#111827;">${escapeHtml(heading)}</h1>
                <p style="margin:0 0 20px 0;font-size:15px;line-height:1.6;color:#374151;">${escapeHtml(intro)}</p>
                <p style="margin:0 0 8px 0;font-size:14px;color:#374151;">Your verification code is:</p>
                <p style="margin:0 0 20px 0;font-family:Menlo,Consolas,monospace;font-size:28px;font-weight:700;letter-spacing:6px;color:#111827;">${escapeHtml(code)}</p>
                <p style="margin:0 0 12px 0;font-size:14px;line-height:1.6;color:#374151;">This code expires in 10 minutes. If you did not request this, you can ignore this email.</p>
                <p style="margin:24px 0 0 0;font-size:13px;color:#6b7280;">NAPHS Al-Hikmah University Chapter, Ilorin, Nigeria.<br />This is an automated message. Replies are not monitored.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function otpText(opts: { heading: string; intro: string; code: string }) {
  return [
    opts.heading,
    "",
    opts.intro,
    "",
    `Your verification code: ${opts.code}`,
    "",
    "This code expires in 10 minutes.",
    "If you did not request this, you can ignore this email.",
    "",
    "— NAPHS Independent Electoral Committee",
    "NAPHS Al-Hikmah University Chapter, Ilorin, Nigeria.",
    "This is an automated message. Replies are not monitored.",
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
    opts.purpose === "signup" ? "Verify your email address" : "Reset your password";
  const intro =
    opts.purpose === "signup"
      ? "You are completing voter registration with NAPHSIEC. Please use the code below to verify this email address."
      : "You requested a password reset for your NAPHSIEC account. Use the code below to continue.";
  const subject =
    opts.purpose === "signup"
      ? `NAPHSIEC verification code: ${opts.code}`
      : `NAPHSIEC password reset code: ${opts.code}`;
  const preheader = `Your code is ${opts.code}. It expires in 10 minutes.`;

  await send({
    from: fromAddress(),
    to: [opts.to],
    subject,
    html: otpHtml({ heading, intro, code: opts.code, preheader }),
    text: otpText({ heading, intro, code: opts.code }),
    reply_to: REPLY_TO,
    headers: {
      "X-Entity-Ref-ID": `naphsiec-${opts.purpose}-${Date.now()}`,
      "Auto-Submitted": "auto-generated",
    },
  });
}

// Kept as a no-op export to avoid breaking imports; we no longer send the
// separate "account created" email to preserve Resend quota.
export async function sendWelcomeEmail(_opts: { to: string; matric: string }) {
  return;
}
