"use client";

import React, { useState } from "react";

function formatPrice(v) {
  return `₺${Number(v || 0).toLocaleString("tr-TR")}`;
}

export default function SiparisTakipPage() {
  const [orderNo, setOrderNo] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function trackOrder() {
    if (!orderNo || !phone) {
      setError("Sipariş numarası ve telefon girin.");
      return;
    }

    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const response = await fetch("/api/orders/track", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderNo,
          phone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Sipariş bulunamadı.");
        return;
      }

      setOrder(data);
    } catch (e) {
      console.error(e);
      setError("Sipariş sorgulanamadı.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
          <a href="/" className="text-2xl font-black">
            Edeler Kuruyemiş
          </a>

          <a
            href="/"
            className="rounded-xl border px-4 py-2 text-sm font-bold"
          >
            Ana Sayfa
          </a>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-4 py-14">
        <div className="rounded-3xl bg-white p-8 shadow">
          <p className="font-bold uppercase tracking-widest text-amber-700">
            Sipariş Takibi
          </p>

          <h1 className="mt-3 text-4xl font-black">
            Siparişini takip et
          </h1>

          <p className="mt-3 text-stone-500">
            Sipariş numaranı ve telefon numaranı girerek sipariş durumunu görebilirsin.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <input
              value={orderNo}
              onChange={(e) => setOrderNo(e.target.value)}
              placeholder="Örn: EDL-123456"
              className="rounded-xl border p-3"
            />

            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Telefon"
              className="rounded-xl border p-3"
            />
          </div>

          {error ? (
            <p className="mt-4 rounded-xl bg-red-50 p-3 text-red-700">
              {error}
            </p>
          ) : null}

          <button
            onClick={trackOrder}
            disabled={loading}
            className="mt-5 w-full rounded-xl bg-black py-3 font-bold text-white disabled:opacity-50"
          >
            {loading ? "Sorgulanıyor..." : "Siparişi Sorgula"}
          </button>
        </div>

        {order ? (
          <div className="mt-8 rounded-3xl bg-white p-8 shadow">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-stone-500">Sipariş No</p>
                <h2 className="text-2xl font-black">{order.orderNo}</h2>
              </div>

              <div className="rounded-full bg-amber-100 px-5 py-2 font-black text-amber-800">
                {order.status}
              </div>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-stone-50 p-5">
                <p className="text-sm text-stone-500">Müşteri</p>
                <p className="mt-1 font-bold">{order.customerName}</p>
                <p className="text-sm text-stone-500">{order.phone}</p>
              </div>

              <div className="rounded-2xl bg-stone-50 p-5">
                <p className="text-sm text-stone-500">Teslimat</p>
                <p className="mt-1 font-bold">{order.city}</p>
                <p className="text-sm text-stone-500">{order.address}</p>
              </div>

              <div className="rounded-2xl bg-stone-50 p-5">
                <p className="text-sm text-stone-500">Ödeme</p>
                <p className="mt-1 font-bold">{order.paymentMethod}</p>
              </div>

              <div className="rounded-2xl bg-stone-50 p-5">
                <p className="text-sm text-stone-500">Toplam</p>
                <p className="mt-1 text-xl font-black">
                  {formatPrice(order.total)}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xl font-black">Sipariş İçeriği</h3>

              <div className="mt-4 space-y-3">
                {order.items?.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between rounded-2xl bg-stone-50 p-4"
                  >
                    <div>
                      <p className="font-bold">{item.name}</p>
                      <p className="text-sm text-stone-500">
                        Adet: {item.quantity}
                      </p>
                    </div>

                    <p className="font-black">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}