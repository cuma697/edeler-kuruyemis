import { prisma } from "@/lib/prisma";

export async function POST(req) {
  try {
    const { orderNo, phone } = await req.json();

    if (!orderNo || !phone) {
      return Response.json(
        { message: "Sipariş numarası ve telefon gereklidir." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findFirst({
      where: {
        orderNo,
        phone,
      },
      include: {
        items: true,
      },
    });

    if (!order) {
      return Response.json(
        { message: "Sipariş bulunamadı." },
        { status: 404 }
      );
    }

    return Response.json(order);
  } catch (error) {
    return Response.json(
      { message: "Sipariş getirilemedi.", error: error.message },
      { status: 500 }
    );
  }
}