import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json([
    {
      id: 1,
      name: "Antep Fıstığı",
      price: 350,
      image: "/urun1.jpg",
      active: true
    },
    {
      id: 2,
      name: "Karışık Çerez",
      price: 220,
      image: "/urun2.jpg",
      active: true
    },
    {
      id: 3,
      name: "Badem",
      price: 280,
      image: "/urun3.jpg",
      active: true
    }
  ]);
}