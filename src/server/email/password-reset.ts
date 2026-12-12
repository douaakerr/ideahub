import "server-only";

import { Resend } from "resend";

type PasswordResetEmailInput = {
  email: string;
  resetUrl: string;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

export async function sendPasswordResetEmail({
  email,
  resetUrl,
}: PasswordResetEmailInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    throw new Error("Password reset email is not configured.");
  }

  const resend = new Resend(apiKey);
  const safeResetUrl = escapeHtml(resetUrl);

  const { error } = await resend.emails.send({
    from,
    to: email,
    subject: "Reset your IdeaHub password",
    html: `
      <!doctype html>
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="color-scheme" content="light" />
          <title>Reset your IdeaHub password</title>
        </head>
        <body style="margin:0;padding:0;background-color:#f4f6fb;font-family:Arial,Helvetica,sans-serif;color:#17233f;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f6fb;padding:36px 16px;">
            <tr>
              <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e7eaf1;border-radius:16px;overflow:hidden;">
                  <tr>
                    <td style="padding:28px 32px;background-color:#0f1d3a;">
                      <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700;letter-spacing:-0.4px;">IdeaHub</p>
                      <p style="margin:7px 0 0;color:#cbd5e8;font-size:13px;">Ideas grow when we build together.</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:36px 32px 32px;">
                      <p style="margin:0 0 10px;color:#627bff;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">Account security</p>
                      <h1 style="margin:0 0 16px;color:#17233f;font-size:26px;line-height:1.25;">Reset your password</h1>
                      <p style="margin:0 0 26px;color:#596579;font-size:15px;line-height:1.7;">We received a request to reset the password for your IdeaHub account. Use the button below to choose a new password.</p>
                      <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 26px;">
                        <tr>
                          <td align="center" style="border-radius:9px;background-color:#ff6b4a;">
                            <a href="${safeResetUrl}" style="display:inline-block;padding:14px 24px;color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;border-radius:9px;">Reset password</a>
                          </td>
                        </tr>
                      </table>
                      <p style="margin:0 0 12px;color:#596579;font-size:13px;line-height:1.65;">If the button doesn't work, copy and paste this link into your browser:</p>
                      <p style="margin:0 0 26px;overflow-wrap:anywhere;font-size:12px;line-height:1.6;"><a href="${safeResetUrl}" style="color:#5069e8;">${safeResetUrl}</a></p>
                      <div style="height:1px;background-color:#e9edf4;margin:0 0 20px;"></div>
                      <p style="margin:0;color:#788397;font-size:12px;line-height:1.7;">This link is time-limited. If you didn't request a password reset, you can ignore this email. Your password will remain unchanged unless you use the reset link.</p>
                    </td>
                  </tr>
                </table>
                <p style="max-width:560px;margin:18px 0 0;color:#929bad;font-size:11px;line-height:1.6;text-align:center;">This is an automated message from IdeaHub. Please do not reply to this email.</p>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `,
    text: [
      "IdeaHub — Reset your password",
      "",
      "We received a request to reset the password for your IdeaHub account.",
      "Use the following link to choose a new password:",
      resetUrl,
      "",
      "This link is time-limited. If you didn't request a password reset, you can ignore this email. Your password will remain unchanged unless you use the reset link.",
      "",
      "IdeaHub",
    ].join("\n"),
  });

  if (error) {
    throw new Error("Resend could not send the password reset email.");
  }
}
