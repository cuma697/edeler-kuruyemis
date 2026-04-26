import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";

export async function DELETE() {
  try {
    const authError = await requireAdmin();

    if (authError) {
      return authError;
    }

    const result = await prisma.product.deleteMany({});

    return Response.json({
      success: true,
      count: result.count,
      message: `${result.count} ürün başarıyla silindi.`,
    });
  } catch (error) {
    console.error("BULK_DELETE_ERROR:", error);

    return Response.json(
      {
        success: false,
        message: "Toplu ürün silinemedi.",
        error: error.message,
      },
      { status: 500 }
    );
  }
}