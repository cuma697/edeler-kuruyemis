import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    const body = await req.json();
    const { token, password } = body;

    if (!token || !password) {
      return Response.json(
        { message: "Token ve şifre zorunludur." },
        { status: 400 }
      );
    }

    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
    });

    if (!resetToken || resetToken.expiresAt < new Date()) {
      return Response.json(
        { message: "Bağlantı geçersiz veya süresi dolmuş." },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.update({
      where: { email: resetToken.email },
      data: { password: hashedPassword },
    });

    await prisma.passwordResetToken.delete({
      where: { token },
    });

    return Response.json({
      ok: true,
      message: "Şifre başarıyla güncellendi.",
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Şifre güncellenemedi." },
      { status: 500 }
    );
  }
}