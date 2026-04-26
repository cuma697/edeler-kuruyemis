import { prisma } from "@/lib/prisma";

export async function POST(req) {
  try {
    const body = await req.json();

    const order = await prisma.order.findFirst({
      where: {
        orderNo: body.orderNo,
        phone: body.phone,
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
    console.error(error);

    return Response.json(
      { message: "Sipariş sorgulanamadı." },
      { status: 500 }
    );
  }
}