"use client";
import { useEffect, useState } from "react";
import { Dokumen, subscribeDokumen } from "@/lib/firestore";

export function useDokumen() {
  const [docs, setDocs] = useState<Dokumen[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeDokumen((data) => {
      setDocs(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  return { docs, loading };
}
