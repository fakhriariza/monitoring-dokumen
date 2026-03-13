"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function Home() {
  const { user, isGuest, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (user || isGuest) router.replace("/dashboard");
    else router.replace("/login");
  }, [user, isGuest, loading, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-[#6B6960] text-sm">Memuat...</div>
    </div>
  );
}
