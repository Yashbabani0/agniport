export type EmailContent = { subject: string; html: string; text: string };
export type OtpPurpose =
  "email-verification" | "sign-in" | "forget-password" | "change-email";

// Email clients need inline colors; keep these aligned with app/globals.css.
const theme = {
  bg: "#100d0d",
  panel: "#1b1514",
  ink: "#fff5ee",
  muted: "#c6b3aa",
  line: "#3b2824",
  accent: "#ff9b81",
  button: "#ff6249",
  buttonInk: "#200805",
};

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character]!,
  );
}

function layout(
  title: string,
  description: string,
  content: string,
  options?: { notice: string; footer: string; eyebrow: string },
) {
  const notice =
    options?.notice ??
    "Never share this email or code with anyone. If you didn’t request this, you can safely ignore this email.";
  const footer =
    options?.footer ?? "This is an automated account security email.";
  const eyebrow = options?.eyebrow ?? "Your next connection starts here";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background-color:${theme.bg};color:${theme.ink};font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escapeHtml(description)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:${theme.bg}"><tr><td align="center" style="padding:40px 16px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px">
<tr><td style="padding:0 8px 24px;color:${theme.accent};font-size:22px;font-weight:700;letter-spacing:-1px">AgniPort<span style="color:${theme.muted};font-weight:400"> / </span><span style="font-size:12px;letter-spacing:2px">DASHBOARD</span></td></tr>
<tr><td style="border:1px solid ${theme.line};border-top:3px solid ${theme.button};border-radius:16px;background-color:${theme.panel};padding:36px 28px">
<p style="margin:0 0 16px;color:${theme.accent};font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase">${escapeHtml(eyebrow)}</p>
<h1 style="margin:0 0 16px;font-size:30px;line-height:1.2;letter-spacing:-1px;color:${theme.ink}">${escapeHtml(title)}</h1>
<p style="margin:0 0 28px;color:${theme.muted};font-size:16px;line-height:1.7">${escapeHtml(description)}</p>
${content}
<p style="margin:28px 0 0;padding-top:24px;border-top:1px solid ${theme.line};color:${theme.muted};font-size:12px;line-height:1.8">${escapeHtml(notice)}</p>
</td></tr>
<tr><td style="padding:24px 8px;color:${theme.muted};font-size:12px;line-height:1.8">AgniPort &middot; Keep your conversations moving.<br>${escapeHtml(footer)}</td></tr>
</table></td></tr></table></body></html>`;
}

export function invitationEmail({
  organizationName,
  inviterName,
  role,
  url,
}: {
  organizationName: string;
  inviterName: string;
  role: string;
  url: string;
}): EmailContent {
  const parsed = new URL(url);
  if (!["https:", "http:"].includes(parsed.protocol))
    throw new Error("Invalid invitation URL");
  const title = `Join ${organizationName}`;
  const roleLabel = role === "admin" ? "Admin" : "Member";
  const description = `${inviterName} invited you to join ${organizationName} on AgniPort. Bring your team’s email, domains, and delivery together in one workspace.`;
  const notice =
    "This invitation is intended for your email address. Sign in or create an account using this address to accept. If you weren’t expecting this invitation, you can ignore it.";
  return {
    subject: `Join ${organizationName} on AgniPort`,
    text: `${title}\n\n${description}\n\nOrganization: ${organizationName}\nRole: ${roleLabel}\n\nAccept invitation: ${url}\n\nThis invitation expires in 7 days.\n\n${notice}`,
    html: layout(
      title,
      description,
      `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:28px;border:1px solid ${theme.line};border-radius:12px;background-color:${theme.bg}"><tr><td style="padding:20px"><p style="margin:0 0 8px;color:${theme.muted};font-size:11px;letter-spacing:2px">YOUR WORKSPACE</p><p style="margin:0 0 12px;color:${theme.ink};font-size:20px;font-weight:700">${escapeHtml(organizationName)}</p><p style="margin:0;color:${theme.muted};font-size:14px">You’re joining as <strong style="color:${theme.accent}">${roleLabel}</strong></p></td></tr></table>
      <table role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="${theme.button}" style="border-radius:8px"><a href="${escapeHtml(url)}" style="display:inline-block;padding:15px 24px;color:${theme.buttonInk};font-size:15px;font-weight:700;text-decoration:none">Accept invitation &rarr;</a></td></tr></table>
      <p style="margin:20px 0 8px;color:${theme.muted};font-size:12px;line-height:1.8">This invitation expires in 7 days. If the button doesn’t work, copy this link into your browser:</p><a href="${escapeHtml(url)}" style="color:${theme.accent};font-size:12px;word-break:break-all">${escapeHtml(url)}</a>`,
      {
        notice,
        footer: "This is an organization invitation from AgniPort.",
        eyebrow: "You’re invited",
      },
    ),
  };
}

export function otpEmail(otp: string, purpose: OtpPurpose): EmailContent {
  const titles: Record<OtpPurpose, string> = {
    "email-verification": "Verify your email",
    "sign-in": "Your sign-in code",
    "forget-password": "Reset your password",
    "change-email": "Confirm your email change",
  };
  const title = titles[purpose];
  const description =
    purpose === "email-verification"
      ? "One last step. Enter this code in AgniPort to verify your email and get started."
      : purpose === "sign-in"
        ? "Enter this code in AgniPort to securely sign in to your account."
        : purpose === "change-email"
          ? "Enter this code in AgniPort to confirm your email address change."
          : "Enter this code in AgniPort to reset your password.";
  return {
    subject: `${title} | AgniPort`,
    text: `${title}\n\n${description}\n\n${otp}\n\nThis code expires in 5 minutes. Only the most recently requested code will work.\n\nNever share this code. If you didn’t request this, ignore this email.`,
    html: layout(
      title,
      description,
      `<div style="border:1px solid ${theme.line};border-radius:12px;padding:24px 12px;text-align:center;background-color:${theme.bg}"><p style="margin:0 0 10px;color:${theme.muted};font-size:11px;letter-spacing:2px">YOUR ONE-TIME CODE</p><p style="margin:0;color:${theme.accent};font-family:Consolas,monospace;font-size:36px;font-weight:700;letter-spacing:8px">${escapeHtml(otp)}</p></div><p style="margin:16px 0 0;color:${theme.muted};text-align:center;font-size:12px;line-height:1.8">Expires in 5 minutes. Only your latest code will work.</p>`,
    ),
  };
}

export function passwordResetEmail(url: string): EmailContent {
  const parsed = new URL(url);
  if (!["https:", "http:"].includes(parsed.protocol))
    throw new Error("Invalid password reset URL");
  const title = "A fresh start for your password";
  const description =
    "We received a request to reset your AgniPort password. Choose a new password using the secure link below.";
  return {
    subject: "Reset your password | AgniPort",
    text: `${title}\n\n${description}\n\n${url}\n\nThis link expires in 1 hour. If you didn’t request this, ignore this email.`,
    html: layout(
      title,
      description,
      `<table role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="${theme.button}" style="border-radius:8px"><a href="${escapeHtml(url)}" style="display:inline-block;padding:15px 24px;color:${theme.buttonInk};font-size:15px;font-weight:700;text-decoration:none">Reset password &rarr;</a></td></tr></table><p style="margin:20px 0 8px;color:${theme.muted};font-size:12px;line-height:1.8">This link expires in 1 hour. If the button doesn’t work, copy this link into your browser:</p><a href="${escapeHtml(url)}" style="color:${theme.accent};font-size:12px;word-break:break-all">${escapeHtml(url)}</a>`,
    ),
  };
}
