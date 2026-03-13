// lib/firestore.ts
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export type DocStatus = "draft" | "review" | "revisi" | "selesai" | "batal";
export type DocKategori = "kepkadis" | "kepgub" | "perjanjian" | "peraturan";

export interface Dokumen {
  id?: string;
  judul: string;
  bidang: string;
  pic: string;
  kategori: DocKategori;
  asal: string;
  status: DocStatus;
  kronologis: string;
  posisi: string;
  tanggalMulai: string; // ISO date string yyyy-mm-dd
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export const KATEGORI_LABELS: Record<DocKategori, string> = {
  kepkadis: "SK Kepala Dinas",
  kepgub: "SK Gubernur & Ingub",
  perjanjian: "Perjanjian Kerja Sama",
  peraturan: "Peraturan",
};

export const STATUS_LABELS: Record<DocStatus, string> = {
  draft: "Draft",
  review: "Dalam Review",
  revisi: "Perlu Revisi",
  selesai: "Selesai",
  batal: "Dibatalkan",
};

export const BIDANG_LIST = [
  "Sekretariat",
  "Bidang Perencanaan",
  "Bidang Keuangan",
  "Bidang SDM",
  "Bidang Teknis",
  "Bidang Hukum",
];

export const ASAL_LIST = ["Internal", "Eksternal", "Lintas Bidang"];

// Hitung hari sejak tanggal mulai
export function hariProses(tanggalMulai: string): number {
  const start = new Date(tanggalMulai);
  const now = new Date();
  return Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

// Level alert berdasarkan hari proses
// >30 hari = danger (merah), >14 hari = warn (kuning), lainnya = normal
export type AlertLevel = "normal" | "warn" | "danger" | "ok";
export function alertLevel(doc: Dokumen): AlertLevel {
  if (doc.status === "selesai" || doc.status === "batal") return "ok";
  const hari = hariProses(doc.tanggalMulai);
  if (hari >= 30) return "danger";
  if (hari >= 14) return "warn";
  return "normal";
}

// ===== FIRESTORE CRUD =====

export function subscribeDokumen(callback: (docs: Dokumen[]) => void) {
  const q = query(collection(db, "dokumen"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Dokumen));
    callback(data);
  });
}

export async function addDokumen(data: Omit<Dokumen, "id" | "createdAt" | "updatedAt">) {
  return addDoc(collection(db, "dokumen"), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateDokumen(id: string, data: Partial<Omit<Dokumen, "id">>) {
  return updateDoc(doc(db, "dokumen", id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteDokumen(id: string) {
  return deleteDoc(doc(db, "dokumen", id));
}
