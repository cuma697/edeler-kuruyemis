"use client";

import React, { useEffect, useMemo, useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";

const CATEGORIES = [
  "Tümü",
  "Kuruyemiş",
  "Kuru Meyve",
  "Şekerleme",
  "Atıştırmalık",
  "Karışım",
];

const WEIGHTS = {
  "250 gr": 0.25,
  "500 gr": 0.5,
  "1 kg": 1,
  "2 kg": 2,
  "3 kg": 3,
  "4 kg": 4,
  "5 kg": 5,
  "10 kg": 10,
  "15 kg": 15,
  "20 kg": 20,
  "25 kg": 25,
  "30 kg": 30,
};

function formatPrice(v) {
  return `₺${Number(v || 0).toLocaleString("tr-TR")}`;
}

export default function HomePage() {
  const { data: session } = useSession();

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedWeights, setSelectedWeights] = useState({});
  const [loading, setLoading] = useState(true);

  const [myOrdersOpen, setMyOrdersOpen] = useState(false);
  const [myOrders, setMyOrders] = useState([]);
  const [myOrdersLoading, setMyOrdersLoading] = useState(false);

  const [accountOpen, setAccountOpen] = useState(false);
  const [accountLoading, setAccountLoading] = useState(false);
  const [accountMessage, setAccountMessage] = useState("");

  const [accountForm, setAccountForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [category, setCategory] = useState("Tümü");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("popular");

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authMessage, setAuthMessage] = useState("");

  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderCode, setOrderCode] = useState("");

  const [checkout, setCheckout] = useState({
    fullName: "",
    phone: "",
    city: "",
    district: "",
    address: "",
    paymentMethod: "card",
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (session?.user) {
      setCheckout((prev) => ({
        ...prev,
        fullName: prev.fullName || session.user.name || "",
      }));
    }
  }, [session]);

  async function loadProducts() {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();

      if (Array.isArray(data)) {
        setProducts(data.filter((p) => p.isActive !== false));
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error(error);
      const errorText = error?.message || "Bilinmeyen hata";
alert("Ürünler yüklenemedi: " + errorText);
    } finally {
      setLoading(false);
    }
  }

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (category !== "Tümü") {
      result = result.filter((p) => p.category === category);
    }

    if (search.trim()) {
      const q = search.toLowerCase();

      result = result.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }

    if (sort === "price-asc") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sort === "price-desc") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    }

    if (sort === "name") {
      result.sort((a, b) => String(a.name).localeCompare(String(b.name), "tr"));
    }

    return result;
  }, [products, category, search, sort]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal >= 750 || subtotal === 0 ? 0 : 79;
  const total = subtotal + shipping;

  function openAuth(mode) {
    setAuthMode(mode);
    setAuthMessage("");
    setAuthOpen(true);
  }

  async function demoEmailLogin() {
    if (!authForm.email || !authForm.password) {
      setAuthMessage("E-posta ve şifre girin.");
      return;
    }

    const result = await signIn("credentials", {
      redirect: false,
      email: authForm.email,
      password: authForm.password,
    });

    if (result?.error) {
      setAuthMessage("E-posta veya şifre hatalı.");
      return;
    }

    setAuthOpen(false);
  }

  async function createAccountDemo() {
    if (!authForm.name || !authForm.email || !authForm.phone || !authForm.password) {
      setAuthMessage("Tüm alanları doldurun.");
      return;
    }

    if (authForm.password !== authForm.confirmPassword) {
      setAuthMessage("Şifreler eşleşmiyor.");
      return;
    }

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: authForm.name,
          email: authForm.email,
          phone: authForm.phone,
          password: authForm.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
       setAuthMessage(data.error || data.message || "Kayıt başarısız.");
        return;
      }

      const result = await signIn("credentials", {
        redirect: false,
        email: authForm.email,
        password: authForm.password,
      });

      if (result?.error) {
        setAuthMessage("Kayıt oldu ama giriş yapılamadı.");
        return;
      }

      setCheckout((prev) => ({
        ...prev,
        fullName: authForm.name,
        phone: authForm.phone,
      }));

      setAuthOpen(false);
    } catch (error) {
      console.error(error);
      setAuthMessage("Kayıt sırasında hata oluştu.");
    }
  }

  async function forgotPasswordDemo() {
    if (!authForm.email) {
      setAuthMessage("Şifre sıfırlama için e-posta girin.");
      return;
    }

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: authForm.email,
        }),
      });

      const data = await response.json();
      setAuthMessage(data.message || "Şifre sıfırlama maili gönderildi.");
    } catch (error) {
      console.error(error);
      setAuthMessage("Şifre sıfırlama sırasında hata oluştu.");
    }
  }

  async function loadAccount() {
    setAccountLoading(true);
    setAccountMessage("");

    try {
      const res = await fetch("/api/account");
      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Hesap bilgileri alınamadı.");
        return;
      }

      setAccountForm({
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
      });

      setAccountOpen(true);
    } catch (error) {
      console.error(error);
      alert("Hesap bilgileri alınamadı.");
    } finally {
      setAccountLoading(false);
    }
  }

  async function updateAccount() {
    setAccountMessage("");

    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: accountForm.name,
          phone: accountForm.phone,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setAccountMessage(data.message || "Bilgiler güncellenemedi.");
        return;
      }

      setAccountMessage("Bilgiler güncellendi.");
    } catch (error) {
      console.error(error);
      setAccountMessage("Bilgiler güncellenemedi.");
    }
  }

  async function changePassword() {
    setAccountMessage("");

    try {
      const res = await fetch("/api/account/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(passwordForm),
      });

      const data = await res.json();

      if (!res.ok) {
        setAccountMessage(data.message || "Şifre değiştirilemedi.");
        return;
      }

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setAccountMessage("Şifre başarıyla değiştirildi.");
    } catch (error) {
      console.error(error);
      setAccountMessage("Şifre değiştirilemedi.");
    }
  }

  function addToCart(product, weight = "1 kg") {
    const cartId = `${product.id}-${weight}`;
    const multiplier = WEIGHTS[weight] || 1;
    const calculatedPrice = Number(product.price || 0) * multiplier;

    const existing = cart.find((item) => item.cartId === cartId);

    if (existing) {
      setCart(
        cart.map((item) =>
          item.cartId === cartId ? { ...item, qty: item.qty + 1 } : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          ...product,
          cartId,
          weight,
          price: calculatedPrice,
          qty: 1,
        },
      ]);
    }
  }

  function updateQty(cartId, amount) {
    setCart(
      cart
        .map((item) =>
          item.cartId === cartId
            ? { ...item, qty: Math.max(0, item.qty + amount) }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  }

  function removeCartItem(cartId) {
    setCart(cart.filter((item) => item.cartId !== cartId));
  }

  async function loadMyOrders() {
    setMyOrdersLoading(true);

    try {
      const response = await fetch("/api/my-orders");
      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Siparişler alınamadı.");
        return;
      }

      setMyOrders(Array.isArray(data) ? data : []);
      setMyOrdersOpen(true);
    } catch (error) {
      console.error(error);
      alert("Siparişler alınamadı.");
    } finally {
      setMyOrdersLoading(false);
    }
  }

  async function cancelOrder(orderNo) {
    if (!confirm("Bu siparişi iptal etmek istiyor musunuz?")) return;

    try {
      const response = await fetch("/api/orders/cancel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderNo,
          email: session?.user?.email || "",
        }),
      });

      const text = await response.text();

      let data = {};

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        alert("API JSON dönmedi. Gelen cevap: " + text);
        return;
      }

      if (!response.ok) {
        alert(
          data.message ||
            data.error ||
            "Sipariş iptal edilemedi. HTTP: " + response.status
        );
        return;
      }

      alert(data.message || "Sipariş iptal edildi.");
      await loadMyOrders();
    } catch (error) {
      console.error("CANCEL_ORDER_ERROR:", error);
      alert("Frontend hata: " + error.message);
    }
  }

  async function submitOrder() {
    if (cart.length === 0) {
      alert("Sepet boş.");
      return;
    }

    if (!session?.user) {
      alert("Sipariş vermek için giriş yapınız.");
      openAuth("login");
      return;
    }

    if (!checkout.fullName || !checkout.phone || !checkout.city || !checkout.address) {
      alert("Teslimat bilgilerini doldurun.");
      return;
    }

    if (
      checkout.paymentMethod === "card" &&
      (!checkout.cardName ||
        checkout.cardNumber.replace(/\s/g, "").length < 16 ||
        !checkout.expiry ||
        checkout.cvv.length < 3)
    ) {
      alert("Kart bilgileri eksik.");
      return;
    }

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerName: checkout.fullName,
          email: session?.user?.email || "",
          phone: checkout.phone,
          city: checkout.city,
          district: checkout.district || "",
          address: checkout.address,
          paymentMethod:
            checkout.paymentMethod === "card" ? "Kredi Kartı" : "Kapıda Ödeme",
          total,
          items: cart.map((item) => ({
            id: item.id,
            name: `${item.name} - ${item.weight}`,
            price: item.price,
            quantity: item.qty,
            qty: item.qty,
          })),
        }),
      });

      if (!response.ok) {
  const text = await response.text();
  console.error("ORDER_ERROR:", text);
  alert("Sipariş kaydedilemedi: " + text);
  return;
}

      const orderData = await response.json();

      setOrderCode(orderData.orderNo || orderData.code || "EDL-" + Date.now());
      setCart([]);
      setCheckoutOpen(false);
      setOrderSuccess(true);
    } catch (error) {
      console.error(error);
      alert("Sipariş gönderilemedi.");
    }
  }

  return (
    <main className="min-h-screen bg-[#faf7f1] text-stone-950">
      <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <a href="/" className="flex items-center gap-3">
            <img
              src="/logo.jpeg"
              alt="Edeler Kuruyemiş Logo"
              className="h-12 w-12 rounded-2xl object-cover"
            />

            <span>
              <span className="block text-xl font-black">Edeler Kuruyemiş</span>
              <span className="block text-xs font-medium text-stone-500">
                Taze lezzet, güvenli alışveriş
              </span>
            </span>
          </a>

          <nav className="hidden items-center gap-7 md:flex">
            <a
              href="#urunler"
              className="text-sm font-bold text-stone-700 hover:text-amber-700"
            >
              Ürünler
            </a>

            <a
              href="#avantajlar"
              className="text-sm font-bold text-stone-700 hover:text-amber-700"
            >
              Avantajlar
            </a>

            <a href="/siparis-takip" className="text-sm font-bold text-amber-700">
              Sipariş Takip
            </a>

            <a
              href="#iletisim"
              className="text-sm font-bold text-stone-700 hover:text-amber-700"
            >
              İletişim
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {session?.user ? (
              <>
                <button
                  type="button"
                  onClick={loadMyOrders}
                  className="hidden rounded-2xl bg-amber-400 px-4 py-3 text-sm font-black text-stone-950 md:block"
                >
                  Siparişlerim
                </button>

                <button
                  type="button"
                  onClick={loadAccount}
                  className="hidden rounded-2xl border border-stone-200 px-4 py-3 text-sm font-black md:block"
                >
                  {session.user.name || "Hesabım"}
                </button>

                <button
                  type="button"
                  onClick={() => signOut()}
                  className="hidden rounded-2xl border border-stone-200 px-4 py-3 text-sm font-black md:block"
                >
                  Çıkış
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => openAuth("login")}
                className="hidden rounded-2xl border border-stone-200 px-4 py-3 text-sm font-black md:block"
              >
                Giriş Yap
              </button>
            )}

            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="rounded-2xl bg-stone-950 px-5 py-3 text-sm font-black text-white shadow-lg"
            >
              Sepet ({cartCount})
            </button>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-100 via-[#faf7f1] to-white" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 md:grid-cols-2 lg:py-24">
          <div>
            <div className="inline-flex rounded-full border border-amber-200 bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-amber-700 shadow-sm">
              Premium Kuruyemiş Mağazası
            </div>

            <h1 className="mt-6 text-5xl font-black leading-tight tracking-tight md:text-7xl">
              Taptaze kuruyemişler kapına gelsin.
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-stone-600">
              Günlük paketlenen seçkin kuruyemişleri, kuru meyveleri ve hediyelik
              lezzetleri güvenli ödeme seçenekleriyle sipariş ver.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a
                href="#urunler"
                className="rounded-2xl bg-stone-950 px-7 py-4 text-center text-sm font-black text-white shadow-xl"
              >
                Ürünleri İncele
              </a>

              {!session?.user ? (
                <button
                  type="button"
                  onClick={() => openAuth("register")}
                  className="rounded-2xl border border-amber-500 bg-white px-7 py-4 text-center text-sm font-black text-amber-700"
                >
                  Hesap Oluştur
                </button>
              ) : null}

              <a
                href="/siparis-takip"
                className="rounded-2xl border border-stone-200 bg-white px-7 py-4 text-center text-sm font-black text-stone-900"
              >
                Siparişimi Takip Et
              </a>
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=80"
              alt="Edeler Kuruyemiş"
              className="relative h-[460px] w-full rounded-[2.5rem] object-cover shadow-2xl ring-1 ring-stone-200"
            />

            <div className="absolute bottom-6 left-6 rounded-3xl bg-white/90 p-5 shadow-xl backdrop-blur">
              <p className="text-sm font-bold text-stone-500">Bugünün kampanyası</p>
              <p className="mt-1 text-2xl font-black text-stone-950">
                Ücretsiz kargo
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="avantajlar" className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            ["Günlük Paketleme", "Lezzetini koruyan taze ürünler"],
            ["Gram / Kilogram", "İstediğin miktarı seç, sepete ekle"],
            ["Güvenli Ödeme", "Kredi kartı veya kapıda ödeme"],
            ["Sipariş Takibi", "Sipariş durumunu kolayca sorgula"],
          ].map(([title, text]) => (
            <div
              key={title}
              className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-stone-200"
            >
              <p className="text-lg font-black">{title}</p>
              <p className="mt-2 text-sm leading-6 text-stone-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="urunler" className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.24em] text-amber-700">
              Ürünler
            </p>
            <h2 className="mt-2 text-4xl font-black md:text-5xl">
              Satıştaki ürünler
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ürün ara..."
              className="rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500"
            />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500"
            >
              <option value="popular">Önerilen</option>
              <option value="price-asc">Fiyat artan</option>
              <option value="price-desc">Fiyat azalan</option>
              <option value="name">A-Z</option>
            </select>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setCategory(c)}
              className={
                category === c
                  ? "rounded-full bg-stone-950 px-5 py-3 text-sm font-black text-white"
                  : "rounded-full bg-white px-5 py-3 text-sm font-black text-stone-700 ring-1 ring-stone-200"
              }
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="rounded-[2rem] bg-white p-10 text-center shadow-sm">
            Ürünler yükleniyor...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-[2rem] bg-white p-10 shadow-sm">
            <h3 className="text-2xl font-black">Ürün bulunamadı</h3>
            <p className="mt-2 text-stone-500">
              Admin panelden ürün ekleyince burada görünür.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="group overflow-hidden rounded-[2.2rem] bg-white shadow-sm ring-1 ring-stone-200 transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={
                      product.image ||
                      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80"
                    }
                    className="h-72 w-full object-cover transition duration-500 group-hover:scale-105"
                    alt={product.name}
                  />

                  {product.badge ? (
                    <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-black text-stone-900">
                      {product.badge}
                    </span>
                  ) : null}
                </div>

                <div className="p-6">
                  <h3 className="text-2xl font-black">{product.name}</h3>

                  <p className="mt-1 text-sm font-semibold text-stone-500">
                    {product.category}
                  </p>

                  {product.description ? (
                    <p className="mt-4 min-h-[48px] text-sm leading-6 text-stone-600">
                      {product.description}
                    </p>
                  ) : null}

                  <div className="mt-5 flex items-center gap-3">
                    <p className="text-3xl font-black">
                      {formatPrice(product.price)}
                    </p>

                    {product.oldPrice ? (
                      <p className="text-stone-400 line-through">
                        {formatPrice(product.oldPrice)}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-5">
                    <select
                      value={selectedWeights[product.id] || "1 kg"}
                      onChange={(e) =>
                        setSelectedWeights({
                          ...selectedWeights,
                          [product.id]: e.target.value,
                        })
                      }
                      className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm font-bold text-stone-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    >
                      {Object.keys(WEIGHTS).map((weight) => (
                        <option key={weight} value={weight}>
                          {weight}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() =>
                        addToCart(product, selectedWeights[product.id] || "1 kg")
                      }
                      className="mt-3 w-full rounded-2xl bg-stone-950 py-4 text-sm font-black text-white transition hover:bg-amber-400 hover:text-stone-950"
                    >
                      Sepete Ekle
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="grid gap-7 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[2rem] bg-stone-950 p-8 text-white">
            <p className="text-sm font-black uppercase tracking-[0.24em] text-amber-300">
              Kampanya
            </p>
            <h2 className="mt-3 text-3xl font-black">
              750 TL ve üzeri siparişlerde ücretsiz kargo
            </h2>
            <p className="mt-3 text-stone-300">
              Sepetine ürün ekle, kargo otomatik hesaplansın.
            </p>
          </div>

          <div className="rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-stone-200">
            <h2 className="text-2xl font-black">Sepet Özeti</h2>

            {cart.length === 0 ? (
              <p className="mt-4 text-stone-500">Sepet boş.</p>
            ) : (
              <div className="mt-5 space-y-4">
                {cart.map((item) => (
                  <div
                    key={item.cartId}
                    className="flex items-center justify-between border-b border-stone-100 pb-4"
                  >
                    <div>
                      <p className="font-black">{item.name}</p>
                      <p className="text-xs font-bold text-amber-700">
                        {item.weight}
                      </p>
                      <p className="text-sm text-stone-500">
                        {formatPrice(item.price)} x {item.qty}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQty(item.cartId, -1)}
                        className="h-8 w-8 rounded-full bg-stone-100 font-black"
                      >
                        -
                      </button>

                      <span className="w-6 text-center text-sm font-black">
                        {item.qty}
                      </span>

                      <button
                        type="button"
                        onClick={() => updateQty(item.cartId, 1)}
                        className="h-8 w-8 rounded-full bg-stone-100 font-black"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 space-y-3">
              <div className="flex justify-between text-sm text-stone-600">
                <span>Ara toplam</span>
                <b>{formatPrice(subtotal)}</b>
              </div>

              <div className="flex justify-between text-sm text-stone-600">
                <span>Kargo</span>
                <b>{shipping === 0 ? "Ücretsiz" : formatPrice(shipping)}</b>
              </div>

              <div className="border-t border-dashed border-stone-200 pt-4">
                <div className="flex justify-between text-xl font-black">
                  <span>Toplam</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              disabled={cart.length === 0}
              className="mt-6 w-full rounded-2xl bg-amber-400 py-4 text-sm font-black text-stone-950 disabled:opacity-50"
            >
              Ödemeye Geç
            </button>
          </div>
        </div>
      </section>

      <section id="iletisim" className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-4xl font-black">İletişim</h2>

          <div className="mt-7 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-[#faf7f1] p-6 font-bold">
              📍 Konya / Türkiye
            </div>
            <div className="rounded-3xl bg-[#faf7f1] p-6 font-bold">
              📞 +90 5xx xxx xx xx
            </div>
            <div className="rounded-3xl bg-[#faf7f1] p-6 font-bold">
              ✉️ info@edelerkuruyemis.com
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-stone-950 py-7 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 md:flex-row md:items-center md:justify-between">
          <p className="font-bold">© 2026 Edeler Kuruyemiş</p>
          <div className="flex gap-4 text-sm text-stone-400">
            <a href="/siparis-takip">Sipariş Takip</a>
          </div>
        </div>
      </footer>

      {authOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-black">
                {authMode === "login" && "Giriş Yap"}
                {authMode === "register" && "Hesap Oluştur"}
                {authMode === "forgot" && "Şifremi Unuttum"}
              </h2>

              <button
                type="button"
                onClick={() => setAuthOpen(false)}
                className="rounded-xl border px-3 py-2 font-bold"
              >
                Kapat
              </button>
            </div>

            <div className="mt-6 space-y-3">
              {authMode === "register" ? (
                <>
                  <input
                    value={authForm.name}
                    onChange={(e) =>
                      setAuthForm({ ...authForm, name: e.target.value })
                    }
                    placeholder="Ad Soyad"
                    className="w-full rounded-xl border p-3"
                  />

                  <input
                    value={authForm.phone}
                    onChange={(e) =>
                      setAuthForm({ ...authForm, phone: e.target.value })
                    }
                    placeholder="Telefon"
                    className="w-full rounded-xl border p-3"
                  />
                </>
              ) : null}

              <input
                value={authForm.email}
                onChange={(e) =>
                  setAuthForm({ ...authForm, email: e.target.value })
                }
                placeholder="E-posta"
                className="w-full rounded-xl border p-3"
              />

              {authMode !== "forgot" ? (
                <input
                  type="password"
                  value={authForm.password}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, password: e.target.value })
                  }
                  placeholder="Şifre"
                  className="w-full rounded-xl border p-3"
                />
              ) : null}

              {authMode === "register" ? (
                <input
                  type="password"
                  value={authForm.confirmPassword}
                  onChange={(e) =>
                    setAuthForm({
                      ...authForm,
                      confirmPassword: e.target.value,
                    })
                  }
                  placeholder="Şifre tekrar"
                  className="w-full rounded-xl border p-3"
                />
              ) : null}

              {authMessage ? (
                <div className="rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-800">
                  {authMessage}
                </div>
              ) : null}

              {authMode === "login" ? (
                <button
                  type="button"
                  onClick={demoEmailLogin}
                  className="w-full rounded-xl bg-stone-950 p-3 font-black text-white"
                >
                  E-posta ile Giriş
                </button>
              ) : null}

              {authMode === "register" ? (
                <button
                  type="button"
                  onClick={createAccountDemo}
                  className="w-full rounded-xl bg-stone-950 p-3 font-black text-white"
                >
                  Hesap Oluştur
                </button>
              ) : null}

              {authMode === "forgot" ? (
                <button
                  type="button"
                  onClick={forgotPasswordDemo}
                  className="w-full rounded-xl bg-stone-950 p-3 font-black text-white"
                >
                  Şifre Sıfırlama Gönder
                </button>
              ) : null}

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => signIn("google")}
                  className="rounded-xl border p-3 font-black"
                >
                  Google ile Giriş
                </button>

                <button
                  type="button"
                  onClick={() => signIn("apple")}
                  className="rounded-xl border bg-black p-3 font-black text-white"
                >
                  Apple ile Giriş
                </button>
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-2 text-sm font-bold">
                <button type="button" onClick={() => openAuth("login")}>
                  Giriş
                </button>

                <button
                  type="button"
                  onClick={() => openAuth("register")}
                  className="text-amber-700"
                >
                  Hesap Oluştur
                </button>

                <button type="button" onClick={() => openAuth("forgot")}>
                  Şifremi Unuttum
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/60 p-4">
          <div className="mx-auto my-8 max-w-5xl rounded-[2rem] bg-white p-6 shadow-2xl md:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.2em] text-amber-700">
                  Ödeme
                </p>
                <h2 className="text-3xl font-black">Teslimat ve ödeme</h2>
              </div>

              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="rounded-xl border px-4 py-2 font-bold"
              >
                Kapat
              </button>
            </div>

            <div className="mt-8 grid gap-8 md:grid-cols-[1.2fr_0.8fr]">
              <div>
                <div className="grid gap-4 md:grid-cols-2">
                  <input
                    value={checkout.fullName}
                    onChange={(e) =>
                      setCheckout({ ...checkout, fullName: e.target.value })
                    }
                    placeholder="Ad Soyad"
                    className="rounded-xl border p-3"
                  />

                  <input
                    value={checkout.phone}
                    onChange={(e) =>
                      setCheckout({ ...checkout, phone: e.target.value })
                    }
                    placeholder="Telefon"
                    className="rounded-xl border p-3"
                  />

                  <input
                    value={checkout.city}
                    onChange={(e) =>
                      setCheckout({ ...checkout, city: e.target.value })
                    }
                    placeholder="İl"
                    className="rounded-xl border p-3"
                  />

                  <input
                    value={checkout.district}
                    onChange={(e) =>
                      setCheckout({ ...checkout, district: e.target.value })
                    }
                    placeholder="İlçe"
                    className="rounded-xl border p-3"
                  />

                  <textarea
                    value={checkout.address}
                    onChange={(e) =>
                      setCheckout({ ...checkout, address: e.target.value })
                    }
                    placeholder="Açık adres"
                    className="min-h-[100px] rounded-xl border p-3 md:col-span-2"
                  />
                </div>

                <h3 className="mt-8 text-xl font-black">Ödeme yöntemi</h3>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCheckout({ ...checkout, paymentMethod: "card" })
                    }
                    className={
                      checkout.paymentMethod === "card"
                        ? "rounded-2xl bg-stone-950 p-4 font-black text-white"
                        : "rounded-2xl border p-4 font-black"
                    }
                  >
                    Kredi Kartı
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setCheckout({ ...checkout, paymentMethod: "cash" })
                    }
                    className={
                      checkout.paymentMethod === "cash"
                        ? "rounded-2xl bg-stone-950 p-4 font-black text-white"
                        : "rounded-2xl border p-4 font-black"
                    }
                  >
                    Kapıda Ödeme
                  </button>
                </div>

                {checkout.paymentMethod === "card" ? (
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <input
                      value={checkout.cardName}
                      onChange={(e) =>
                        setCheckout({ ...checkout, cardName: e.target.value })
                      }
                      placeholder="Kart üzerindeki isim"
                      className="rounded-xl border p-3 md:col-span-2"
                    />

                    <input
                      value={checkout.cardNumber}
                      onChange={(e) =>
                        setCheckout({
                          ...checkout,
                          cardNumber: e.target.value
                            .replace(/[^\d ]/g, "")
                            .slice(0, 19),
                        })
                      }
                      placeholder="4242 4242 4242 4242"
                      className="rounded-xl border p-3 md:col-span-2"
                    />

                    <input
                      value={checkout.expiry}
                      onChange={(e) =>
                        setCheckout({
                          ...checkout,
                          expiry: e.target.value.slice(0, 5),
                        })
                      }
                      placeholder="AA/YY"
                      className="rounded-xl border p-3"
                    />

                    <input
                      type="password"
                      value={checkout.cvv}
                      onChange={(e) =>
                        setCheckout({
                          ...checkout,
                          cvv: e.target.value.replace(/\D/g, "").slice(0, 4),
                        })
                      }
                      placeholder="CVV"
                      className="rounded-xl border p-3"
                    />
                  </div>
                ) : (
                  <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">
                    Kapıda ödeme seçildi. Ödeme teslimatta alınacaktır.
                  </div>
                )}
              </div>

              <div className="h-fit rounded-[2rem] bg-[#faf7f1] p-6">
                <h3 className="text-xl font-black">Sipariş Özeti</h3>

                {cart.length === 0 ? (
                  <p className="mt-4 text-stone-500">Sepet boş.</p>
                ) : (
                  <div className="mt-5 space-y-4">
                    {cart.map((item) => (
                      <div
                        key={item.cartId}
                        className="rounded-2xl bg-white p-4 shadow-sm"
                      >
                        <div className="flex justify-between gap-3">
                          <div>
                            <p className="font-black">{item.name}</p>
                            <p className="text-xs font-bold text-amber-700">
                              {item.weight}
                            </p>
                            <p className="text-sm text-stone-500">
                              {formatPrice(item.price)} x {item.qty}
                            </p>
                          </div>

                          <p className="font-black">
                            {formatPrice(item.price * item.qty)}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => updateQty(item.cartId, -1)}
                              className="h-9 w-9 rounded-full bg-stone-100 text-xl font-black"
                            >
                              -
                            </button>

                            <span className="w-8 text-center font-black">
                              {item.qty}
                            </span>

                            <button
                              type="button"
                              onClick={() => updateQty(item.cartId, 1)}
                              className="h-9 w-9 rounded-full bg-stone-950 text-xl font-black text-white"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeCartItem(item.cartId)}
                            className="text-sm font-bold text-red-600"
                          >
                            Sil
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-6 border-t border-stone-200 pt-4">
                  <div className="flex justify-between text-sm">
                    <span>Ara Toplam</span>
                    <b>{formatPrice(subtotal)}</b>
                  </div>

                  <div className="mt-2 flex justify-between text-sm">
                    <span>Kargo</span>
                    <b>{shipping === 0 ? "Ücretsiz" : formatPrice(shipping)}</b>
                  </div>

                  <div className="mt-4 flex justify-between text-2xl font-black">
                    <span>Toplam</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={submitOrder}
                  disabled={cart.length === 0}
                  className="mt-6 w-full rounded-2xl bg-stone-950 py-4 text-sm font-black text-white disabled:opacity-50"
                >
                  Siparişi Onayla
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {myOrdersOpen && (
        <div className="fixed inset-0 z-[500] overflow-y-auto bg-black/60 p-4">
          <div className="mx-auto my-8 max-w-4xl rounded-[2rem] bg-white p-8 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-black">Siparişlerim</h2>

              <button
                type="button"
                onClick={() => setMyOrdersOpen(false)}
                className="rounded-xl border px-4 py-2 font-bold"
              >
                Kapat
              </button>
            </div>

            {myOrdersLoading ? (
              <p className="mt-6">Yükleniyor...</p>
            ) : myOrders.length === 0 ? (
              <p className="mt-6 text-stone-500">Henüz siparişiniz yok.</p>
            ) : (
              <div className="mt-6 space-y-4">
                {myOrders.map((order) => {
                  const canCancel =
                    order.status !== "Kargoya Verildi" &&
                    order.status !== "Teslim Edildi" &&
                    order.status !== "İptal Edildi";

                  return (
                    <div
                      key={order.id || order.orderNo}
                      className="rounded-2xl bg-stone-50 p-5"
                    >
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div>
                          <p className="text-sm text-stone-500">Sipariş No</p>
                          <p className="text-xl font-black">{order.orderNo}</p>
                        </div>

                        <div>
                          <p className="text-sm text-stone-500">Durum</p>
                          <p
                            className={
                              order.status === "İptal Edildi"
                                ? "font-black text-red-600"
                                : "font-black text-amber-700"
                            }
                          >
                            {order.status}
                          </p>
                        </div>

                        <div>
                          <p className="text-sm text-stone-500">Toplam</p>
                          <p className="font-black">{formatPrice(order.total)}</p>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2">
                        {order.items?.map((item) => (
                          <div
                            key={item.id}
                            className="flex justify-between rounded-xl bg-white p-3 text-sm"
                          >
                            <span>
                              {item.name} x {item.quantity || item.qty}
                            </span>

                            <b>
                              {formatPrice(
                                item.price * (item.quantity || item.qty || 1)
                              )}
                            </b>
                          </div>
                        ))}
                      </div>

                      {canCancel ? (
                        <button
                          type="button"
                          onClick={() => cancelOrder(order.orderNo)}
                          className="mt-4 rounded-xl bg-red-600 px-4 py-3 text-sm font-black text-white hover:bg-red-700"
                        >
                          Siparişi İptal Et
                        </button>
                      ) : (
                        <p className="mt-4 rounded-xl bg-stone-100 px-4 py-3 text-sm font-bold text-stone-500">
                          Bu sipariş iptal edilemez.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {accountOpen && (
        <div className="fixed inset-0 z-[600] overflow-y-auto bg-black/60 p-4">
          <div className="mx-auto my-8 max-w-3xl rounded-[2rem] bg-white p-8 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.2em] text-amber-700">
                  Müşteri Paneli
                </p>
                <h2 className="text-3xl font-black">Hesabım</h2>
              </div>

              <button
                type="button"
                onClick={() => setAccountOpen(false)}
                className="rounded-xl border px-4 py-2 font-bold"
              >
                Kapat
              </button>
            </div>

            {accountLoading ? (
              <p className="mt-6">Yükleniyor...</p>
            ) : (
              <div className="mt-8 grid gap-8 md:grid-cols-2">
                <div className="rounded-3xl bg-stone-50 p-5">
                  <h3 className="text-xl font-black">Kişisel Bilgiler</h3>

                  <div className="mt-4 space-y-3">
                    <input
                      value={accountForm.name}
                      onChange={(e) =>
                        setAccountForm({
                          ...accountForm,
                          name: e.target.value,
                        })
                      }
                      placeholder="Ad Soyad"
                      className="w-full rounded-xl border p-3"
                    />

                    <input
                      value={accountForm.email}
                      disabled
                      placeholder="E-posta"
                      className="w-full rounded-xl border bg-stone-100 p-3 text-stone-500"
                    />

                    <input
                      value={accountForm.phone}
                      onChange={(e) =>
                        setAccountForm({
                          ...accountForm,
                          phone: e.target.value,
                        })
                      }
                      placeholder="Telefon"
                      className="w-full rounded-xl border p-3"
                    />

                    <button
                      type="button"
                      onClick={updateAccount}
                      className="w-full rounded-2xl bg-stone-950 py-3 font-black text-white"
                    >
                      Bilgilerimi Güncelle
                    </button>
                  </div>
                </div>

                <div className="rounded-3xl bg-stone-50 p-5">
                  <h3 className="text-xl font-black">Şifremi Değiştir</h3>

                  <div className="mt-4 space-y-3">
                    <input
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          currentPassword: e.target.value,
                        })
                      }
                      placeholder="Mevcut şifre"
                      className="w-full rounded-xl border p-3"
                    />

                    <input
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          newPassword: e.target.value,
                        })
                      }
                      placeholder="Yeni şifre"
                      className="w-full rounded-xl border p-3"
                    />

                    <input
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          confirmPassword: e.target.value,
                        })
                      }
                      placeholder="Yeni şifre tekrar"
                      className="w-full rounded-xl border p-3"
                    />

                    <button
                      type="button"
                      onClick={changePassword}
                      className="w-full rounded-2xl bg-amber-400 py-3 font-black text-stone-950"
                    >
                      Şifreyi Değiştir
                    </button>
                  </div>
                </div>
              </div>
            )}

            {accountMessage ? (
              <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm font-bold text-amber-900">
                {accountMessage}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {orderSuccess && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4">
          <div className="max-w-md rounded-[2rem] bg-white p-10 text-center shadow-2xl">
            <div className="text-5xl">✅</div>

            <h2 className="mt-4 text-3xl font-black">Sipariş alındı</h2>

            <div className="mt-5 rounded-2xl bg-amber-50 p-5 text-center">
              <p className="text-sm text-stone-500">Sipariş Numaranız</p>
              <p className="mt-2 text-3xl font-black text-amber-700">
                {orderCode}
              </p>
            </div>

            <p className="mt-4 text-stone-600">
              Bu sipariş numarası ve telefon numaranızla siparişinizi takip
              edebilirsiniz.
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <a
                href={`/siparis-takip?order=${orderCode}`}
                className="rounded-2xl bg-amber-400 px-7 py-3 font-black text-stone-950"
              >
                Siparişimi Takip Et
              </a>

              <button
                type="button"
                onClick={() => setOrderSuccess(false)}
                className="rounded-2xl bg-stone-950 px-7 py-3 font-black text-white"
              >
                Tamam
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}