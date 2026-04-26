import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";

function slugify(text = "") {
  return text
    .toLowerCase()
    .trim()
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function detectCategory(name = "") {
  const n = name.toLowerCase();

  if (
    n.includes("kayısı") ||
    n.includes("incir") ||
    n.includes("hurma") ||
    n.includes("üzüm") ||
    n.includes("erik") ||
    n.includes("mersini") ||
    n.includes("papaya") ||
    n.includes("pomelo") ||
    n.includes("ananas") ||
    n.includes("mango") ||
    n.includes("kivi") ||
    n.includes("hindistan")
  ) {
    return "Kuru Meyve";
  }

  if (n.includes("şeker") || n.includes("çakıl") || n.includes("sucuk")) {
    return "Şekerleme";
  }

  if (n.includes("mısır") || n.includes("soslu")) {
    return "Atıştırmalık";
  }

  if (n.includes("karışık")) {
    return "Karışım";
  }

  return "Kuruyemiş";
}

function parseTextProducts(text = "") {
  const normalized = text.replace(/\r/g, "").replace(/\s+/g, " ").trim();

  const matches = [
    ...normalized.matchAll(
      /(.+?):\s*(\d+(?:[.,]\d+)?)(?=\s+[A-ZÇĞİÖŞÜa-zçğıöşü].+?:|$)/g
    ),
  ];

  return matches
    .map((match) => {
      const name = match[1].trim();
      const price = Number(String(match[2]).replace(",", "."));

      if (!name || !price) return null;

      return {
        name,
        price,
        category: detectCategory(name),
        description: name,
        image: `/uploads/products/${slugify(name)}.jpg`,
        badge: "Yeni",
        isActive: true,
      };
    })
    .filter(Boolean);
}

export async function POST(req) {
  try {
    const authError = await requireAdmin();

    if (authError) {
      return authError;
    }

    const body = await req.json();

    let products = [];

    if (Array.isArray(body.products)) {
      products = body.products;
    }

    if (body.text) {
      products = parseTextProducts(body.text);
    }

    if (!products.length) {
      return Response.json(
        {
          message:
            "Geçerli ürün bulunamadı. Örnek format: Çiğ çekirdek:150 Tuzlu çekirdek:180",
        },
        { status: 400 }
      );
    }

    const cleanProducts = products
      .filter((p) => p.name && p.price)
      .map((p) => ({
        name: p.name,
        category: p.category || detectCategory(p.name),
        description: p.description || p.name,
        price: Number(p.price),
        oldPrice: p.oldPrice ? Number(p.oldPrice) : null,
        image: p.image || `/uploads/products/${slugify(p.name)}.jpg`,
        badge: p.badge || "Yeni",
        isActive: p.isActive !== false,
      }));

    if (cleanProducts.length === 0) {
      return Response.json(
        { message: "Geçerli ürün bulunamadı." },
        { status: 400 }
      );
    }

    const result = await prisma.product.createMany({
      data: cleanProducts,
    });

    return Response.json({
      message: `${result.count} ürün başarıyla yüklendi.`,
      count: result.count,
    });
  } catch (error) {
    console.error("BULK_PRODUCT_ERROR:", error);

    return Response.json(
      {
        message: "Toplu ürün yüklenemedi.",
        error: error.message,
      },
      { status: 500 }
    );
  }
}