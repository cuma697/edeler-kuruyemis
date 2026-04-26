import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return Response.json(products);
  } catch (error) {
    console.error("PRODUCT_GET_ERROR:", error);

    return Response.json(
      {
        message: "Ürünler getirilemedi.",
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const authError = await requireAdmin();
    if (authError) return authError;

    const body = await req.json();

    if (!body.name || !body.price) {
      return Response.json(
        { message: "Ürün adı ve fiyat zorunlu." },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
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
    console.error("PRODUCT_CREATE_ERROR:", error);

    return Response.json(
      {
        message: "Ürün eklenemedi.",
        error: error.message,
      },
      { status: 500 }
    );
  }
}