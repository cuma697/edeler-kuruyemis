import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("ORDERS_GET_ERROR:", error);
    return NextResponse.json([]);
  }
}

export async function POST(req) {
  try {
    const body = await req.json();

    const order = await prisma.order.create({
      data: {
        customerName: body.customerName || body.name || "Müşteri",
        email: body.email || "",
        phone: body.phone || "",
        address: body.address || "",
        total: Number(body.total || 0),
        status: body.status || "Hazırlanıyor",
        orderCode: body.orderCode || "EDL-" + Date.now(),
        items: body.items || [],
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