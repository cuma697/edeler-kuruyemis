import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return Response.json(
        { message: "Giriş yapmanız gerekiyor." },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
      },
    });

    return Response.json(user);
  } catch (error) {
    return Response.json(
      { message: "Hesap bilgileri getirilemedi.", error: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    const session = await auth();
    const body = await req.json();

    if (!session?.user?.email) {
      return Response.json(
        { message: "Giriş yapmanız gerekiyor." },
        { status: 401 }
      );
    }

    const user = await prisma.user.update({
      where: {
        email: session.user.email,
      },
      data: {
        name: body.name || "",
        phone: body.phone || "",
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
      },
    });

    return Response.json({
      message: "Bilgiler güncellendi.",
      user,
    });
  } catch (error) {
    return Response.json(
      { message: "Bilgiler güncellenemedi.", error: error.message },
      { status: 500 }
    );
  }
}