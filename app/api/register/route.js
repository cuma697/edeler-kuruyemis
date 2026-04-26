import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    const { name, email, phone, password } = await req.json();

    if (!name || !email || !phone || !password) {
      return Response.json(
        { message: "Tüm alanları doldurun." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      return Response.json(
        { message: "Bu email zaten kayıtlı." },
        { status: 400 }
      );
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashed,
      },
    });

    return Response.json({
      message: "Kayıt başarılı.",
      user,
    });
  } catch (error) {
    return Response.json(
      { message: "Kayıt başarısız.", error: error.message },
      { status: 500 }
    );
  }
}