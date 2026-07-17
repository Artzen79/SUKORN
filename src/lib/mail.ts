// TODO: swap for real provider (Resend / SES / SMTP) before production.
export async function sendMail(to: string, subject: string, html: string) {
  console.log(`[mail] -> ${to} | ${subject}\n${html}`);
}

export function verifyEmailLink(email: string, token: string) {
  const base = process.env.APP_URL ?? "http://localhost:3100";
  return `${base}/api/auth/verify-email?email=${encodeURIComponent(email)}&token=${token}`;
}

export function resetPasswordLink(email: string, token: string) {
  const base = process.env.APP_URL ?? "http://localhost:3100";
  return `${base}/reset-password?email=${encodeURIComponent(email)}&token=${token}`;
}
