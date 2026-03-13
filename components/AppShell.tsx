"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import Sidebar from "@/components/Sidebar";

export default function AppShell({ children, title, sub }: {
  children: React.ReactNode;
  title: string;
  sub?: string;
}) {
  const { user, isGuest, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user && !isGuest) router.replace("/login");
  }, [user, isGuest, loading, router]);

  if (loading || (!user && !isGuest)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-[#6B6960]">Memuat...</p>
      </div>
    );
  }

  const { isAdmin } = useAuth();

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="ml-[220px] flex-1 flex flex-col min-h-screen">
        {/* Topbar */}
        <div className="sticky top-0 z-40 bg-white border-b border-[#E5E3DC] px-7 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-[16px] font-bold text-[#1A1916]">{title}</h1>
            {sub && <p className="text-[12px] text-[#6B6960] mt-0.5">{sub}</p>}
          </div>
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
              isAdmin ? "bg-brand-light text-brand" : "bg-gray-100 text-gray-500"
            }`}
          >
            {isAdmin ? "Admin" : "Tamu"}
          </span>
        </div>

        {/* Content */}
        <main className="flex-1 p-7">{children}</main>
      </div>
    </div>
  );
}
