import { prisma } from "@/lib/prisma";

function createOrderNo() {
  return "EDL-" + Math.floor(100000 + Math.random() * 900000);
}

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return Response.json(orders);
  } catch (error) {
    return Response.json(
      { message: "Siparişler getirilemedi.", error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const body = await req.json();

    const {
      customerName,
      email,
      phone,
      city,
      district,
      address,
      paymentMethod,
      total,
      items,
    } = body;

    if (!customerName || !email || !phone || !city || !address) {
      return Response.json(
        { message: "Müşteri bilgileri eksik." },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return Response.json(
        { message: "Sepet boş." },
        { status: 400 }
      );
    }

    const order = await prisma.order.create({
      data: {
        orderNo: createOrderNo(),
        customerName,
        email,
        phone,
        city,
        district: district || "",
        address,
        paymentMethod,
        total: Number(total),
        status: "Hazırlanıyor",

        items: {
          create: items.map((item) => ({
            name: item.name,
            price: Number(item.price),
            quantity: Number(item.quantity || item.qty || 1),
          })),
        },
      },
      include: {
        items: true,
      },
    });

    return Response.json(order);
  } catch (error) {
    return Response.json(
      { message: "Sipariş kaydedilemedi.", error: error.message },
      { status: 500 }
    );
  }
}