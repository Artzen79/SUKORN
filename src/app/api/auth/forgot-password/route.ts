import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/validation/auth";
import { generateToken, hashToken, passwordResetIdentifier, PASSWORD_RESET_TTL_MS } from "@/lib/tokens";
import { sendMail, resetPasswordLink } from "@/lib/mail";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { email } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  // always respond ok — don't leak whether the email is registered
  if (user?.password) {
    const identifier = passwordResetIdentifier(email);
    const rawToken = generateToken();
    await prisma.verificationToken.deleteMany({ where: { identifier } });
    await prisma.verificationToken.create({
      data: {
        identifier,
        token: hashToken(rawToken),
        expires: new Date(Date.now() + PASSWORD_RESET_TTL_MS),
      },
    });
    await sendMail(
      email,
      "รีเซ็ตรหัสผ่าน",
      `คลิกลิงก์เพื่อตั้งรหัสผ่านใหม่ (หมดอายุใน 1 ชั่วโมง): ${resetPasswordLink(email, rawToken)}`
    );
  }

  return NextResponse.json({ ok: true });
}
