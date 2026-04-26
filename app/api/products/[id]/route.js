import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";

export async function PUT(req, context) {
  try {
    const authError = await requireAdmin();

    if (authError) {
      return authError;
    }

    const params = await context.params;
    const id = Number(params.id);
    const body = await req.json();

    if (!id) {
      return Response.json(
        { message: "Ürün ID geçersiz." },
        { status: 400 }
      );
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        name: body.name,
        category: body.category || "Kuruyemiş",
        description: body.description || "",
        price: Number(body.price),
        oldPrice: body.oldPrice ? Number(body.oldPrice) : null,
        image: body.image || "",
        badge: body.badge || "",
        isActive: body.isActive !== false,
      },
    });

    return Response.json(product);
  } catch (error) {
    console.error("PRODUCT_UPDATE_ERROR:", error);

    return Response.json(
      {
        message: "Ürün güncellenemedi.",
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req, context) {
  try {
    const authError = await requireAdmin();

    if (authError) {
      return authError;
    }

    const params = await context.params;
    const id = Number(params.id);

    if (!id) {
      return Response.json(
        { message: "Ürün ID geçersiz." },
        { status: 400 }
      );
    }

    await prisma.product.delete({
      where: { id },
    });

    return Response.json({
      message: "Ürün silindi.",
    });
  } catch (error) {
    console.error("PRODUCT_DELETE_ERROR:", error);

    return Response.json(
      {
        message: "Ürün silinemedi.",
        error: error.message,
      },
      { status: 500 }
    );
  }
}