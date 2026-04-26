"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";

export default function SifreYenilePage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function resetPassword() {
    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token,
        password,
      }),
    });

    const data = await response.json();
    setMessage(data.message);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-stone-100 p-4">
      <div className="bg-white p-8 rounded-3xl shadow max-w-md w-full">
        <h1 className="text-3xl font-black mb-4">Yeni Şifre Belirle</h1>

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Yeni şifre"
          className="border p-3 rounded-xl w-full mb-4"
        />

        <button
          onClick={resetPassword}
          className="bg-black text-white p-3 rounded-xl w-full font-bold"
        >
          Şifreyi Güncelle
        </button>

        {message ? (
          <p className="mt-4 text-center font-bold">{message}</p>
        ) : null}
      </div>
    </main>
  );
}