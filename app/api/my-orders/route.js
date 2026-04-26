import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return Response.json(
        { message: "Giriş yapmanız gerekiyor." },
        { status: 401 }
      );
    }

    const orders = await prisma.order.findMany({
      where: {
        email: session.user.email,
      },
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