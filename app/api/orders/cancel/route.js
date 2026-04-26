import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function POST(req) {
  try {
    const session = await auth();
    const { orderNo } = await req.json();

    if (!session?.user?.email) {
      return Response.json(
        { message: "Giriş yapmanız gerekiyor." },
        { status: 401 }
      );
    }

    if (!orderNo) {
      return Response.json(
        { message: "Sipariş numarası eksik." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: {
        orderNo,
      },
    });

    if (!order) {
      return Response.json(
        { message: "Sipariş bulunamadı." },
        { status: 404 }
      );
    }

    if (order.email !== session.user.email) {
      return Response.json(
        { message: "Bu sipariş size ait değil." },
        { status: 403 }
      );
    }

    if (
      order.status === "Kargoya Verildi" ||
      order.status === "Teslim Edildi" ||
      order.status === "İptal Edildi"
    ) {
      return Response.json(
        { message: "Bu sipariş iptal edilemez." },
        { status: 400 }
      );
    }

    const updated = await prisma.order.update({
      where: {
        orderNo,
      },
      data: {
        status: "İptal Edildi",
      },
      include: {
        items: true,
      },
    });

    return Response.json({
      message: "Sipariş iptal edildi.",
      order: updated,
    });
  } catch (error) {
    return Response.json(
      { message: "Sipariş iptal edilemedi.", error: error.message },
      { status: 500 }
    );
  }
}