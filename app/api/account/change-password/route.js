import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return Response.json(
        { message: "Giriş yapmanız gerekiyor." },
        { status: 401 }
      );
    }

    const { currentPassword, newPassword, confirmPassword } = await req.json();

    if (!currentPassword || !newPassword || !confirmPassword) {
      return Response.json(
        { message: "Tüm şifre alanlarını doldurun." },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return Response.json(
        { message: "Yeni şifreler eşleşmiyor." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
    });

    if (!user || !user.password) {
      return Response.json(
        { message: "Bu hesap için şifre değiştirilemez." },
        { status: 400 }
      );
    }

    const ok = await bcrypt.compare(currentPassword, user.password);

    if (!ok) {
      return Response.json(
        { message: "Mevcut şifre hatalı." },
        { status: 400 }
      );
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: {
        email: session.user.email,
      },
      data: {
        password: hashed,
      },
    });

    return Response.json({
      message: "Şifre değiştirildi.",
    });
  } catch (error) {
    return Response.json(
      { message: "Şifre değiştirilemedi.", error: error.message },
      { status: 500 }
    );
  }
}