import { prisma } from "@/lib/prisma";

export async function PUT(req, context) {
  try {
    const params = await context.params;
    const id = Number(params.id);
    const body = await req.json();

    const updateData = {};

    if (body.status !== undefined) updateData.status = body.status;
    if (body.customerName !== undefined) updateData.customerName = body.customerName;
    if (body.phone !== undefined) updateData.phone = body.phone;
    if (body.city !== undefined) updateData.city = body.city;
    if (body.district !== undefined) updateData.district = body.district || "";
    if (body.address !== undefined) updateData.address = body.address;
    if (body.paymentMethod !== undefined) updateData.paymentMethod = body.paymentMethod;
    if (body.total !== undefined) updateData.total = Number(body.total);

    const order = await prisma.order.update({
      where: { id },
      data: updateData,
      include: {
        items: true,
      },
    });

    return Response.json(order);
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Sipariş güncellenemedi." },
      { status: 500 }
    );
  }
}

export async function DELETE(req, context) {
  try {
    const params = await context.params;
    const id = Number(params.id);

    await prisma.order.delete({
      where: { id },
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Sipariş silinemedi." },
      { status: 500 }
    );
  }
}