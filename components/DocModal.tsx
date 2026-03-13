"use client";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import {
  Dokumen,
  DocStatus,
  DocKategori,
  BIDANG_LIST,
  ASAL_LIST,
  addDokumen,
  updateDokumen,
} from "@/lib/firestore";

interface Props {
  open: boolean;
  onClose: () => void;
  initial?: Dokumen | null;
  defaultKategori?: DocKategori;
}

const EMPTY: Omit<Dokumen, "id" | "createdAt" | "updatedAt"> = {
  judul: "",
  bidang: BIDANG_LIST[0],
  pic: "",
  kategori: "kepkadis",
  asal: "Internal",
  status: "draft",
  kronologis: "",
  posisi: "",
  tanggalMulai: new Date().toISOString().split("T")[0],
};

export default function DocModal({ open, onClose, initial, defaultKategori }: Props) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      if (initial) {
        const { id, createdAt, updatedAt, ...rest } = initial;
        setForm(rest);
      } else {
        setForm({ ...EMPTY, kategori: defaultKategori ?? "kepkadis" });
      }
      setError("");
    }
  }, [open, initial, defaultKategori]);

  function set(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSave() {
    if (!form.judul.trim()) { setError("Judul wajib diisi."); return; }
    if (!form.pic.trim()) { setError("PIC wajib diisi."); return; }
    setSaving(true);
    try {
      if (initial?.id) {
        await updateDokumen(initial.id, form);
      } else {
        await addDokumen(form);
      }
      onClose();
    } catch (e) {
      setError("Gagal menyimpan. Cek koneksi dan Firestore rules.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 z-[200] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-[560px] max-w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E5E3DC]">
          <h2 className="text-[16px] font-bold">
            {initial ? "Edit Dokumen" : "Tambah Dokumen Baru"}
          </h2>
          <button onClick={onClose} className="text-[#9CA3AF] hover:text-[#374151]">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <Field label="Judul Rancangan Keputusan">
            <input
              type="text"
              value={form.judul}
              onChange={(e) => set("judul", e.target.value)}
              placeholder="Contoh: SK Pengangkatan Tim Pengelola..."
              className={INPUT}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Bidang / Seksi">
              <select value={form.bidang} onChange={(e) => set("bidang", e.target.value)} className={INPUT}>
                {BIDANG_LIST.map((b) => <option key={b}>{b}</option>)}
              </select>
            </Field>
            <Field label="PIC">
              <input
                type="text"
                value={form.pic}
                onChange={(e) => set("pic", e.target.value)}
                placeholder="Nama penanggung jawab"
                className={INPUT}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Kategori Sheet">
              <select value={form.kategori} onChange={(e) => set("kategori", e.target.value as DocKategori)} className={INPUT}>
                <option value="kepkadis">SK Kepala Dinas</option>
                <option value="kepgub">SK Gubernur & Ingub</option>
                <option value="perjanjian">Perjanjian Kerja Sama</option>
                <option value="peraturan">Peraturan</option>
              </select>
            </Field>
            <Field label="Asal Berkas">
              <select value={form.asal} onChange={(e) => set("asal", e.target.value)} className={INPUT}>
                {ASAL_LIST.map((a) => <option key={a}>{a}</option>)}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Status">
              <select value={form.status} onChange={(e) => set("status", e.target.value as DocStatus)} className={INPUT}>
                <option value="draft">Draft</option>
                <option value="review">Dalam Review</option>
                <option value="revisi">Perlu Revisi</option>
                <option value="selesai">Selesai</option>
                <option value="batal">Dibatalkan</option>
              </select>
            </Field>
            <Field label="Tanggal Mulai">
              <input
                type="date"
                value={form.tanggalMulai}
                onChange={(e) => set("tanggalMulai", e.target.value)}
                className={INPUT}
              />
            </Field>
          </div>

          <Field label="Posisi Terakhir">
            <input
              type="text"
              value={form.posisi}
              onChange={(e) => set("posisi", e.target.value)}
              placeholder="Contoh: Meja Kasubag, menunggu tanda tangan"
              className={INPUT}
            />
          </Field>

          <Field label="Kronologis / Catatan">
            <textarea
              value={form.kronologis}
              onChange={(e) => set("kronologis", e.target.value)}
              rows={3}
              placeholder="Tuliskan kronologis atau catatan proses dokumen..."
              className={INPUT + " resize-none"}
            />
          </Field>
        </div>

        {/* Footer */}
        <div className="flex gap-3 justify-end px-6 py-4 border-t border-[#E5E3DC]">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-white border-[1.5px] border-[#E5E3DC] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 bg-brand text-white rounded-lg text-sm font-semibold hover:bg-brand-dark transition-colors disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan Dokumen"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[11px] font-semibold text-[#6B6960] uppercase tracking-wide mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

const INPUT =
  "w-full px-3 py-2 border-[1.5px] border-[#E5E3DC] rounded-lg text-sm font-sans outline-none focus:border-brand transition-colors bg-white";
