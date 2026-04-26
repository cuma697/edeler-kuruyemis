"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

function SifreYenileContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    const res = await fetch("/api/auth/sifre-yenile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });

    const data = await res.json();
    setMessage(data.message || data.error || "İşlem tamamlandı");
  }

  return (
    <main style={{ maxWidth: 420, margin: "60px auto", padding: 20 }}>
      <h1>Şifre Yenile</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="password"
          placeholder="Yeni şifre"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ width: "100%", padding: 12, marginBottom: 12 }}
        />

        <button type="submit" style={{ width: "100%", padding: 12 }}>
          Şifreyi Güncelle
        </button>
      </form>

      {message && <p>{message}</p>}
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div>Yükleniyor...</div>}>
      <SifreYenileContent />
    </Suspense>
  );
}