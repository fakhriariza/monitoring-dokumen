"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const { loginAdmin, loginGuest } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginAdmin(email, password);
      router.push("/dashboard");
    } catch {
      setError("Email atau password salah. Cek kembali kredensial admin.");
    } finally {
      setLoading(false);
    }
  }

  function handleGuest() {
    loginGuest();
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0F2A1E] via-[#1A4F3A] to-[#0D3D2B]">
      <div className="bg-white rounded-2xl p-12 w-[400px] shadow-2xl">
        <p className="text-[10px] tracking-[2px] text-[#9CA3AF] uppercase mb-2">
          Dinas Pemerintah Daerah
        </p>
        <h1 className="text-2xl font-bold text-[#1A1916] mb-1">
          Monitoring Produk Hukum
        </h1>
        <p className="text-sm text-[#6B6960] mb-8">2026 — Masuk untuk mengelola dokumen</p>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold text-[#6B6960] uppercase tracking-wide mb-1.5">
              Email Admin
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@dinas.go.id"
              required
              className="w-full px-4 py-2.5 border-[1.5px] border-[#E5E3DC] rounded-lg text-sm font-sans outline-none focus:border-brand transition-colors"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#6B6960] uppercase tracking-wide mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-4 py-2.5 border-[1.5px] border-[#E5E3DC] rounded-lg text-sm font-sans outline-none focus:border-brand transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-brand text-white rounded-lg text-sm font-semibold hover:bg-brand-dark transition-colors disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Masuk sebagai Admin"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-[#6B6960]">
          Hanya mau melihat?{" "}
          <button
            onClick={handleGuest}
            className="text-brand underline font-medium hover:text-brand-dark"
          >
            Masuk sebagai Tamu
          </button>
        </div>
      </div>
    </div>
  );
}
