"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  LayoutDashboard,
  FileText,
  FileCheck,
  Handshake,
  BookOpen,
  Upload,
  LogOut,
} from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/sheet/kepkadis", label: "SK Kepala Dinas", icon: FileText },
  { href: "/sheet/kepgub", label: "SK Gubernur & Ingub", icon: FileCheck },
  { href: "/sheet/perjanjian", label: "Perjanjian Kerja Sama", icon: Handshake },
  { href: "/sheet/peraturan", label: "Peraturan", icon: BookOpen },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isAdmin, isGuest, logout, user } = useAuth();

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <aside className="w-[220px] bg-brand flex flex-col shrink-0 fixed top-0 left-0 h-screen z-50">
      {/* Brand */}
      <div className="px-5 py-6 border-b border-white/10">
        <p className="text-[9px] tracking-[2px] text-white/50 uppercase mb-1">Kepala Dinas</p>
        <p className="text-[13px] font-bold text-white leading-snug">
          Monitoring Produk Hukum 2026
        </p>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2.5 px-5 py-2.5 text-[13px] font-medium border-l-[3px] transition-all ${
                active
                  ? "text-white bg-white/10 border-white/60"
                  : "text-white/60 border-transparent hover:text-white hover:bg-white/8"
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}

        {isAdmin && (
          <Link
            href="/upload"
            className={`flex items-center gap-2.5 px-5 py-2.5 text-[13px] font-medium border-l-[3px] transition-all ${
              pathname === "/upload"
                ? "text-white bg-white/10 border-white/60"
                : "text-white/60 border-transparent hover:text-white hover:bg-white/8"
            }`}
          >
            <Upload size={16} />
            Upload Dokumen
          </Link>
        )}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/10">
        <p className="text-[10px] text-white/40">Masuk sebagai</p>
        <p className="text-[13px] font-semibold text-white mt-0.5">
          {isAdmin ? user?.email ?? "Administrator" : "Tamu (View Only)"}
        </p>
        <span
          className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
            isAdmin ? "bg-brand-light text-brand" : "bg-white/10 text-white/60"
          }`}
        >
          {isAdmin ? "Admin" : "Tamu"}
        </span>
        <button
          onClick={handleLogout}
          className="mt-3 w-full flex items-center justify-center gap-2 py-1.5 bg-white/10 border border-white/20 rounded-lg text-[12px] text-white/70 hover:bg-white/20 transition-colors"
        >
          <LogOut size={13} /> Keluar
        </button>
      </div>
    </aside>
  );
}
