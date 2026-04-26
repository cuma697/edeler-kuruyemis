import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const activeOrders = await prisma.order.findMany({
      where: {
        NOT: {
          status: "İptal Edildi",
        },
      },
    });

    const canceledOrders = await prisma.order.findMany({
      where: {
        status: "İptal Edildi",
      },
    });

    const revenue = activeOrders.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

    const canceledRevenue = canceledOrders.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

    return Response.json({
      revenue,
      canceledRevenue,
      activeOrders: activeOrders.length,
      canceledOrders: canceledOrders.length,
    });
  } catch (error) {
    console.error("REVENUE_ERROR:", error);

    return Response.json(
      { message: "Ciro getirilemedi.", error: error.message },
      { status: 500 }
    );
  }
}