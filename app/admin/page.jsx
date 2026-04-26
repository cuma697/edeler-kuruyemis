"use client";

import { useEffect, useMemo, useState } from "react";

const EMPTY_PRODUCT = {
  name: "",
  category: "Kuruyemiş",
  description: "",
  price: "",
  oldPrice: "",
  image: "",
  badge: "",
  isActive: true,
};

const ORDER_STATUSES = [
  "Hazırlanıyor",
  "Onaylandı",
  "Kargoya Verildi",
  "Teslim Edildi",
  "İptal Edildi",
];

const CATEGORIES = [
  "Kuruyemiş",
  "Kuru Meyve",
  "Şekerleme",
  "Atıştırmalık",
  "Karışım",
];

function formatPrice(value) {
  return `₺${Number(value || 0).toLocaleString("tr-TR")}`;
}

async function safeJson(res) {
  const text = await res.text();

  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {
      message: text || "Geçersiz sunucu cevabı.",
    };
  }
}

export default function AdminPage() {
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [adminLogin, setAdminLogin] = useState({
    username: "",
    password: "",
  });
  const [adminLoginError, setAdminLoginError] = useState("");

  const [tab, setTab] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [editingId, setEditingId] = useState(null);

  const [bulkText, setBulkText] = useState(`Çiğ çekirdek:150
Tuzlu çekirdek:180
Tuzsuz çekirdek:180
Tuzlu leblebi:200
Tuzsuz leblebi:200
Leblebi şekeri:200
Renkli şeker:200
Soslu fıstık:200
Soslu mısır:200
Çıtır leblebi:200
Beyaz leblebi:200
Patlak mısır:50`);

  useEffect(() => {
    const savedLogin = localStorage.getItem("edelerAdminLogin");

    if (savedLogin === "true") {
      setAdminLoggedIn(true);
      loadAll();
    } else {
      setLoading(false);
    }
  }, []);

  async function handleAdminLogin() {
    setAdminLoginError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(adminLogin),
      });

      const data = await safeJson(res);

      if (!res.ok) {
        setAdminLoginError(data.message || "Kullanıcı adı veya şifre hatalı.");
        return;
      }

      localStorage.setItem("edelerAdminLogin", "true");
      setAdminLoggedIn(true);
      await loadAll();
    } catch (error) {
      console.error("ADMIN_LOGIN_ERROR:", error);
      setAdminLoginError("Giriş yapılamadı.");
    }
  }

  function handleAdminLogout() {
    localStorage.removeItem("edelerAdminLogin");
    setAdminLoggedIn(false);
    setAdminLogin({
      username: "",
      password: "",
    });
  }

  async function loadAll() {
    setLoading(true);
    await Promise.all([loadProducts(), loadOrders()]);
    setLoading(false);
  }

  async function loadProducts() {
    try {
      const res = await fetch("/api/products");
      const data = await safeJson(res);

      if (!res.ok) {
        alert(data.message || "Ürünler yüklenemedi.");
        return;
      }

      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("LOAD_PRODUCTS_ERROR:", error);
      alert("Ürünler yüklenemedi.");
    }
  }

  async function loadOrders() {
    try {
      const res = await fetch("/api/orders");
      const data = await safeJson(res);

      if (!res.ok) {
        alert(data.message || "Siparişler yüklenemedi.");
        return;
      }

      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("LOAD_ORDERS_ERROR:", error);
      alert("Siparişler yüklenemedi.");
    }
  }

  const revenue = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== "İptal Edildi");
    const canceledOrders = orders.filter((o) => o.status === "İptal Edildi");

    return {
      realRevenue: activeOrders.reduce(
        (sum, order) => sum + Number(order.total || 0),
        0
      ),
      canceledRevenue: canceledOrders.reduce(
        (sum, order) => sum + Number(order.total || 0),
        0
      ),
      activeCount: activeOrders.length,
      canceledCount: canceledOrders.length,
      totalCount: orders.length,
      preparingCount: orders.filter((o) => o.status === "Hazırlanıyor").length,
      completedCount: orders.filter((o) => o.status === "Teslim Edildi").length,
    };
  }, [orders]);

  async function saveProduct() {
    if (!productForm.name || !productForm.price) {
      alert("Ürün adı ve fiyat gerekli.");
      return;
    }

    try {
      const payload = {
        ...productForm,
        price: Number(productForm.price),
        oldPrice: productForm.oldPrice ? Number(productForm.oldPrice) : null,
        isActive: productForm.isActive !== false,
      };

      const url = editingId ? `/api/products/${editingId}` : "/api/products";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await safeJson(res);

      if (!res.ok) {
        alert(data.message || "Ürün kaydedilemedi.");
        return;
      }

      alert(editingId ? "Ürün güncellendi." : "Ürün eklendi.");
      setEditingId(null);
      setProductForm(EMPTY_PRODUCT);
      await loadProducts();
    } catch (error) {
      console.error("SAVE_PRODUCT_ERROR:", error);
      alert("Ürün kaydedilemedi.");
    }
  }

  function editProduct(product) {
    if (!product?.id) {
      alert("Ürün ID bulunamadı.");
      return;
    }

    setEditingId(product.id);

    setProductForm({
      name: product.name || "",
      category: product.category || "Kuruyemiş",
      description: product.description || "",
      price: product.price || "",
      oldPrice: product.oldPrice || "",
      image: product.image || "",
      badge: product.badge || "",
      isActive: product.isActive !== false,
    });

    setTab("products");
  }

  async function deleteProduct(id) {
    if (!id) {
      alert("Ürün ID bulunamadı.");
      return;
    }

    if (!confirm("Bu ürünü silmek istiyor musunuz?")) return;

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      const data = await safeJson(res);

      if (!res.ok) {
        alert(data.message || "Ürün silinemedi.");
        return;
      }

      alert("Ürün silindi.");

      if (editingId === id) {
        setEditingId(null);
        setProductForm(EMPTY_PRODUCT);
      }

      await loadProducts();
    } catch (error) {
      console.error("DELETE_PRODUCT_ERROR:", error);
      alert("Ürün silinemedi.");
    }
  }

  async function deleteAllProducts() {
    if (
      !confirm("TÜM ürünleri silmek istiyor musunuz? Bu işlem geri alınamaz.")
    ) {
      return;
    }

    try {
      const res = await fetch("/api/products/bulk-delete", {
        method: "DELETE",
      });

      const data = await safeJson(res);

      if (!res.ok) {
        alert(data.message || "Toplu ürün silinemedi.");
        return;
      }

      alert(data.message || "Tüm ürünler silindi.");
      setEditingId(null);
      setProductForm(EMPTY_PRODUCT);
      await loadProducts();
    } catch (error) {
      console.error("DELETE_ALL_PRODUCTS_ERROR:", error);
      alert("Toplu ürün silinemedi.");
    }
  }

  async function toggleProduct(product) {
    if (!product?.id) {
      alert("Ürün ID bulunamadı.");
      return;
    }

    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...product,
          isActive: !(product.isActive !== false),
        }),
      });

      const data = await safeJson(res);

      if (!res.ok) {
        alert(data.message || "Ürün durumu değiştirilemedi.");
        return;
      }

      await loadProducts();
    } catch (error) {
      console.error("TOGGLE_PRODUCT_ERROR:", error);
      alert("Ürün durumu değiştirilemedi.");
    }
  }

  async function importBulkProductsFromText() {
    if (!bulkText.trim()) {
      alert("Ürün listesi boş.");
      return;
    }

    try {
      const res = await fetch("/api/products/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: bulkText,
        }),
      });

      const data = await safeJson(res);

      if (!res.ok) {
        alert(data.message || "Toplu ürün yüklenemedi.");
        return;
      }

      alert(data.message || "Ürünler yüklendi.");
      await loadProducts();
    } catch (error) {
      console.error("BULK_IMPORT_ERROR:", error);
      alert("Toplu ürün yüklenemedi.");
    }
  }

  async function updateOrderStatus(orderNo, status) {
    if (!orderNo || !status) {
      alert("Sipariş numarası veya durum eksik.");
      return;
    }

    try {
      const res = await fetch("/api/admin/orders/status", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderNo,
          status,
        }),
      });

      const data = await safeJson(res);

      if (!res.ok) {
        alert(data.message || "Sipariş durumu güncellenemedi.");
        return;
      }

      alert("Sipariş durumu güncellendi.");
      await loadOrders();
    } catch (error) {
      console.error("UPDATE_ORDER_STATUS_ERROR:", error);
      alert("Sipariş durumu güncellenemedi.");
    }
  }

  if (!adminLoggedIn) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf7f1] p-4">
        <div className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-xl">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-amber-700">
            Edeler Kuruyemiş
          </p>

          <h1 className="mt-2 text-3xl font-black">Admin Girişi</h1>

          <p className="mt-2 text-sm font-semibold text-stone-500">
            Yönetim paneline erişmek için giriş yap.
          </p>

          <div className="mt-6 space-y-4">
            <input
              value={adminLogin.username}
              onChange={(e) =>
                setAdminLogin({
                  ...adminLogin,
                  username: e.target.value,
                })
              }
              placeholder="Kullanıcı adı"
              className="w-full rounded-xl border p-3"
            />

            <input
              type="password"
              value={adminLogin.password}
              onChange={(e) =>
                setAdminLogin({
                  ...adminLogin,
                  password: e.target.value,
                })
              }
              placeholder="Şifre"
              className="w-full rounded-xl border p-3"
            />

            {adminLoginError ? (
              <div className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-600">
                {adminLoginError}
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleAdminLogin}
              className="w-full rounded-2xl bg-stone-950 py-4 font-black text-white"
            >
              Giriş Yap
            </button>

            <a
              href="/"
              className="block w-full rounded-2xl bg-stone-100 py-4 text-center font-black text-stone-950"
            >
              Siteye Dön
            </a>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf7f1] text-stone-950">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
          <div>
            <h1 className="text-3xl font-black">Edeler Admin Panel</h1>
            <p className="text-sm font-semibold text-stone-500">
              Ürün / Sipariş / Ciro Yönetimi
            </p>
          </div>

          <div className="flex gap-3">
            <a
              href="/"
              className="rounded-2xl bg-stone-950 px-5 py-3 text-sm font-black text-white"
            >
              Siteye Dön
            </a>

            <button
              type="button"
              onClick={handleAdminLogout}
              className="rounded-2xl bg-red-600 px-5 py-3 text-sm font-black text-white"
            >
              Admin Çıkış
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8 flex flex-wrap gap-3">
          <TabButton active={tab === "dashboard"} onClick={() => setTab("dashboard")}>
            Dashboard
          </TabButton>

          <TabButton active={tab === "products"} onClick={() => setTab("products")}>
            Ürünler
          </TabButton>

          <TabButton active={tab === "orders"} onClick={() => setTab("orders")}>
            Siparişler
          </TabButton>
        </div>

        {loading ? (
          <div className="rounded-3xl bg-white p-10 text-center font-black">
            Yükleniyor...
          </div>
        ) : null}

        {tab === "dashboard" && !loading ? (
          <section>
            <div className="grid gap-5 md:grid-cols-4">
              <Card title="Gerçek Ciro" value={formatPrice(revenue.realRevenue)} />
              <Card title="İptal Tutar" value={formatPrice(revenue.canceledRevenue)} />
              <Card title="Aktif Sipariş" value={revenue.activeCount} />
              <Card title="İptal Sipariş" value={revenue.canceledCount} />
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              <Card title="Toplam Sipariş" value={revenue.totalCount} />
              <Card title="Hazırlanıyor" value={revenue.preparingCount} />
              <Card title="Teslim Edildi" value={revenue.completedCount} />
            </div>
          </section>
        ) : null}

        {tab === "products" && !loading ? (
          <section className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
            <div className="space-y-8">
              <div className="rounded-3xl bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-black">
                  {editingId ? "Ürün Düzenle" : "Ürün Ekle"}
                </h2>

                <div className="mt-5 space-y-3">
                  <input
                    value={productForm.name}
                    onChange={(e) =>
                      setProductForm({ ...productForm, name: e.target.value })
                    }
                    placeholder="Ürün adı"
                    className="w-full rounded-xl border p-3"
                  />

                  <select
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm({ ...productForm, category: e.target.value })
                    }
                    className="w-full rounded-xl border p-3"
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>

                  <input
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm({ ...productForm, price: e.target.value })
                    }
                    placeholder="Fiyat"
                    type="number"
                    className="w-full rounded-xl border p-3"
                  />

                  <input
                    value={productForm.oldPrice}
                    onChange={(e) =>
                      setProductForm({ ...productForm, oldPrice: e.target.value })
                    }
                    placeholder="Eski fiyat"
                    type="number"
                    className="w-full rounded-xl border p-3"
                  />

                  <input
                    value={productForm.image}
                    onChange={(e) =>
                      setProductForm({ ...productForm, image: e.target.value })
                    }
                    placeholder="Görsel URL"
                    className="w-full rounded-xl border p-3"
                  />

                  <input
                    value={productForm.badge}
                    onChange={(e) =>
                      setProductForm({ ...productForm, badge: e.target.value })
                    }
                    placeholder="Rozet: Yeni / İndirim"
                    className="w-full rounded-xl border p-3"
                  />

                  <textarea
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        description: e.target.value,
                      })
                    }
                    placeholder="Açıklama"
                    className="min-h-[90px] w-full rounded-xl border p-3"
                  />

                  <label className="flex items-center gap-3 rounded-xl border p-3 font-bold">
                    <input
                      type="checkbox"
                      checked={productForm.isActive}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          isActive: e.target.checked,
                        })
                      }
                    />
                    Ürün aktif
                  </label>

                  <button
                    type="button"
                    onClick={saveProduct}
                    className="w-full rounded-2xl bg-stone-950 py-4 font-black text-white"
                  >
                    {editingId ? "Ürünü Güncelle" : "Ürün Ekle"}
                  </button>

                  {editingId ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setProductForm(EMPTY_PRODUCT);
                      }}
                      className="w-full rounded-2xl bg-stone-100 py-4 font-black"
                    >
                      Vazgeç
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="rounded-[2rem] bg-stone-950 p-6 text-white shadow-xl">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-amber-300">
                  Profesyonel Toplu Yükleme
                </p>

                <h2 className="mt-2 text-3xl font-black">Toplu Ürün Ekle</h2>

                <p className="mt-2 text-sm text-stone-300">
                  Her satıra ürün adı ve fiyat yaz. Sistem kategori ve fotoğraf
                  yolunu otomatik oluşturur.
                </p>

                <div className="mt-4 rounded-2xl bg-white/10 p-4 text-sm text-stone-200">
                  <p className="font-black text-amber-300">Format:</p>
                  <p>Çiğ çekirdek:150</p>
                  <p>Soslu mısır:200</p>
                  <p>Patlak mısır:50</p>
                </div>

                <textarea
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  className="mt-5 min-h-[360px] w-full rounded-2xl bg-white p-5 font-mono text-sm text-black outline-none"
                  placeholder={`Çiğ çekirdek:150
Tuzlu çekirdek:180
Soslu mısır:200`}
                />

                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  <button
                    type="button"
                    onClick={importBulkProductsFromText}
                    className="rounded-2xl bg-amber-400 px-6 py-4 font-black text-stone-950"
                  >
                    Ürünleri Yükle
                  </button>

                  <button
                    type="button"
                    onClick={() => setBulkText("")}
                    className="rounded-2xl bg-white/10 px-6 py-4 font-black text-white ring-1 ring-white/20"
                  >
                    Temizle
                  </button>

                  <button
                    type="button"
                    onClick={deleteAllProducts}
                    className="rounded-2xl bg-red-600 px-6 py-4 font-black text-white"
                  >
                    Tüm Ürünleri Sil
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-black">Ürün Listesi</h2>

              <div className="mt-6 space-y-4">
                {products.length === 0 ? (
                  <p className="text-stone-500">Henüz ürün yok.</p>
                ) : (
                  products.map((product) => (
                    <div key={product.id} className="rounded-2xl bg-stone-50 p-4">
                      <div className="flex gap-4">
                        <img
                          src={
                            product.image ||
                            "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=80"
                          }
                          alt={product.name}
                          className="h-20 w-20 rounded-2xl object-cover"
                        />

                        <div>
                          <p className="font-black">{product.name}</p>
                          <p className="text-sm font-bold text-stone-500">
                            {product.category}
                          </p>
                          <p>{formatPrice(product.price)}</p>
                          <p
                            className={
                              product.isActive
                                ? "text-sm font-bold text-green-600"
                                : "text-sm font-bold text-red-600"
                            }
                          >
                            {product.isActive ? "Aktif" : "Pasif"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => editProduct(product)}
                          className="rounded-xl bg-amber-400 px-4 py-2 font-black"
                        >
                          Düzenle
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleProduct(product)}
                          className="rounded-xl bg-stone-950 px-4 py-2 font-black text-white"
                        >
                          {product.isActive ? "Pasif Yap" : "Aktif Yap"}
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteProduct(product.id)}
                          className="rounded-xl bg-red-600 px-4 py-2 font-black text-white"
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        ) : null}

        {tab === "orders" && !loading ? (
          <section className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-black">Siparişler</h2>

            <div className="mt-6 space-y-5">
              {orders.length === 0 ? (
                <p className="text-stone-500">Henüz sipariş yok.</p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id || order.orderNo}
                    className="rounded-3xl bg-stone-50 p-5"
                  >
                    <div className="grid gap-4 md:grid-cols-5">
                      <div>
                        <p className="text-sm text-stone-500">Sipariş No</p>
                        <b>{order.orderNo}</b>
                      </div>

                      <div>
                        <p className="text-sm text-stone-500">Müşteri</p>
                        <b>{order.customerName}</b>
                        <p className="text-xs text-stone-500">{order.email}</p>
                      </div>

                      <div>
                        <p className="text-sm text-stone-500">Telefon</p>
                        <b>{order.phone}</b>
                      </div>

                      <div>
                        <p className="text-sm text-stone-500">Toplam</p>
                        <b>{formatPrice(order.total)}</b>
                      </div>

                      <div>
                        <p className="text-sm text-stone-500">Durum</p>

                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.orderNo, e.target.value)
                          }
                          className="mt-1 rounded-xl border p-2 font-bold"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mt-4 rounded-2xl bg-white p-4">
                      <p className="font-black">Ürünler</p>

                      <div className="mt-2 space-y-2">
                        {order.items?.map((item) => (
                          <div
                            key={item.id}
                            className="flex justify-between rounded-xl bg-stone-50 p-3 text-sm"
                          >
                            <span>
                              {item.name} x {item.quantity || item.qty || 1}
                            </span>

                            <b>
                              {formatPrice(
                                Number(item.price || 0) *
                                  Number(item.quantity || item.qty || 1)
                              )}
                            </b>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 rounded-2xl bg-white p-4">
                      <p className="font-black">Adres</p>
                      <p className="mt-1 text-sm text-stone-600">
                        {order.city} / {order.district}
                      </p>
                      <p className="mt-1 text-sm text-stone-600">
                        {order.address}
                      </p>
                      <p className="mt-2 text-sm font-bold">
                        Ödeme: {order.paymentMethod}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "rounded-2xl bg-stone-950 px-5 py-3 font-black text-white"
          : "rounded-2xl bg-white px-5 py-3 font-black"
      }
    >
      {children}
    </button>
  );
}

function Card({ title, value }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm">
      <p className="text-sm font-bold text-stone-500">{title}</p>
      <h2 className="mt-3 text-3xl font-black">{value}</h2>
    </div>
  );
}