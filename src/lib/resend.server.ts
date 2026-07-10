// Server-only: sends branded NAPHSIEC emails via Resend.
// Never import from client bundles.

const RESEND_ENDPOINT = "https://api.resend.com/emails";

function fromAddress() {
  return process.env.RESEND_FROM_EMAIL || "NAPHSIEC <no-reply@cohssahui.org>";
}

function baseTemplate(opts: { title: string; preheader: string; bodyHtml: string }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${opts.title}</title>
</head>
<body style="margin:0;padding:0;background:#f4f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
<span style="display:none;opacity:0;max-height:0;overflow:hidden;">${opts.preheader}</span>
<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background:#f4f5f7;">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="560" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(15,23,42,0.06);">
      <tr><td style="background:#0f2545;padding:28px 32px;text-align:center;">
        <div style="color:#ffffff;font-size:20px;font-weight:700;letter-spacing:0.5px;">NAPHSIEC</div>
        <div style="color:#a7c4a0;font-size:12px;margin-top:4px;text-transform:uppercase;letter-spacing:1.5px;">Independent Electoral Committee</div>
      </td></tr>
      <tr><td style="padding:36px 32px;">
        ${opts.bodyHtml}
      </td></tr>
      <tr><td style="background:#f9fafb;padding:20px 32px;border-top:1px solid #e5e7eb;text-align:center;color:#6b7280;font-size:12px;">
        NAPHS Al-Hikmah University Chapter · Ilorin, Nigeria<br />
        This is an automated message — please do not reply.
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;
}

function otpBody(purpose: "signup" | "password_reset", code: string) {
  const heading =
    purpose === "signup" ? "Verify your email" : "Reset your password";
  const intro =
    purpose === "signup"
      ? "Welcome to NAPHSIEC. Use the code below to complete your voter registration."
      : "We received a request to reset your NAPHSIEC password. Use the code below to continue.";
  return `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;color:#0f2545;">${heading}</h1>
    <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#4b5563;">${intro}</p>
    <div style="text-align:center;padding:20px;background:#f0f9f4;border:1px dashed #6ea87a;border-radius:12px;margin-bottom:24px;">
      <div style="font-size:12px;text-transform:uppercase;letter-spacing:2px;color:#4b7150;margin-bottom:8px;">Your verification code</div>
      <div style="font-family:'SF Mono',Menlo,Consolas,monospace;font-size:36px;font-weight:700;letter-spacing:12px;color:#0f2545;">${code}</div>
    </div>
    <p style="margin:0 0 8px;font-size:13px;color:#6b7280;">This code expires in <strong>10 minutes</strong>. If you did not request this, you can safely ignore this email.</p>
    <p style="margin:24px 0 0;font-size:13px;color:#6b7280;">Secure. Transparent. Credible Elections.</p>
  `;
}

export async function sendOtpEmail(opts: {
  to: string;
  code: string;
  purpose: "signup" | "password_reset";
}) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY not configured");

  const subject =
    opts.purpose === "signup"
      ? "Your NAPHSIEC verification code"
      : "Reset your NAPHSIEC password";
  const preheader =
    opts.purpose === "signup"
      ? `Your code is ${opts.code}. Expires in 10 minutes.`
      : `Password reset code: ${opts.code}. Expires in 10 minutes.`;

  const html = baseTemplate({
    title: subject,
    preheader,
    bodyHtml: otpBody(opts.purpose, opts.code),
  });

  const res = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromAddress(),
      to: [opts.to],
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    console.error(`[resend] ${res.status} ${body}`);
    throw new Error(`Failed to send email (${res.status})`);
  }
}

export async function sendWelcomeEmail(opts: { to: string; matric: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return; // best-effort
  const subject = "Welcome to NAPHSIEC — your account is ready";
  const html = baseTemplate({
    title: subject,
    preheader: "Your voter account has been created successfully.",
    bodyHtml: `
      <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;color:#0f2545;">Account created 🎉</h1>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#4b5563;">Your NAPHSIEC voter account for matric number <strong>${opts.matric}</strong> is now active.</p>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#4b5563;">When voting opens, sign in with your matric number and password to cast your ballot.</p>
      <p style="margin:24px 0 0;font-size:13px;color:#6b7280;">Secure. Transparent. Credible Elections.</p>
    `,
  });
  await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: fromAddress(), to: [opts.to], subject, html }),
  }).catch(() => undefined);
}
