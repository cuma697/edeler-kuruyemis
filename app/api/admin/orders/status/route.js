import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";

const ALLOWED_STATUS = [
  "Hazırlanıyor",
  "Onaylandı",
  "Kargoya Verildi",
  "Teslim Edildi",
  "İptal Edildi",
];

export async function PATCH(req) {
  try {
    const authError = await requireAdmin();

    if (authError) {
      return authError;
    }

    const { orderNo, status } = await req.json();

    if (!orderNo || !status) {
      return Response.json(
        { message: "Sipariş numarası ve durum gereklidir." },
        { status: 400 }
      );
    }

    if (!ALLOWED_STATUS.includes(status)) {
      return Response.json(
        { message: "Geçersiz sipariş durumu." },
        { status: 400 }
      );
    }

    const order = await prisma.order.update({
      where: {
        orderNo,
      },
      data: {
        status,
      },
      include: {
        items: true,
      },
    });

    return Response.json({
      message: "Sipariş durumu güncellendi.",
      order,
    });
  } catch (error) {
    console.error("ADMIN_ORDER_STATUS_ERROR:", error);

    return Response.json(
      {
        message: "Sipariş durumu güncellenemedi.",
        error: error.message,
      },
      { status: 500 }
    );
  }
}