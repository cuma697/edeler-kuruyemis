import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("ORDERS_GET_ERROR:", error);
    return NextResponse.json(
      { error: "Siparişler alınamadı" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const body = await req.json();

    const orderCode = "EDL-" + Date.now();

    const order = await prisma.order.create({
      data: {
        orderCode,
        name: body.name || "",
        phone: body.phone || "",
        email: body.email || "",
        address: body.address || "",
        paymentMethod: body.paymentMethod || "Kapıda Ödeme",
        total: Number(body.total || 0),
        items: JSON.stringify(body.items || []),
        status: "Hazırlanıyor",
      },
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error("ORDERS_POST_ERROR:", error);
    return NextResponse.json(
      { error: "Sipariş oluşturulamadı" },
      { status: 500 }
    );
  }
}