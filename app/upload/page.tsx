"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { useAuth } from "@/lib/auth-context";
import { addDokumen, BIDANG_LIST, ASAL_LIST, DocKategori, DocStatus } from "@/lib/firestore";
import { CheckCircle2 } from "lucide-react";

export default function UploadPage() {
  const { isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAdmin) router.replace("/dashboard");
  }, [isAdmin, router]);

  const [form, setForm] = useState({
    judul: "",
    bidang: BIDANG_LIST[0],
    pic: "",
    kategori: "kepkadis" as DocKategori,
    asal: "Internal",
    status: "draft" as DocStatus,
    kronologis: "",
    posisi: "",
    tanggalMulai: new Date().toISOString().split("T")[0],
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.judul.trim()) { setError("Judul wajib diisi."); return; }
    if (!form.pic.trim()) { setError("PIC wajib diisi."); return; }
    setSaving(true);
    setError("");
    try {
      await addDokumen(form);
      setSuccess(true);
      setForm({
        judul: "",
        bidang: BIDANG_LIST[0],
        pic: "",
        kategori: "kepkadis",
        asal: "Internal",
        status: "draft",
        kronologis: "",
        posisi: "",
        tanggalMulai: new Date().toISOString().split("T")[0],
      });
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError("Gagal menyimpan dokumen. Cek koneksi Firestore.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell title="Upload Dokumen" sub="Tambah dokumen baru ke sistem monitoring">
      <div className="max-w-2xl">
        {success && (
          <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl px-5 py-4 mb-6 text-green-700">
            <CheckCircle2 size={20} />
            <span className="text-sm font-semibold">Dokumen berhasil disimpan!</span>
          </div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 mb-6 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white border border-[#E5E3DC] rounded-xl p-6 space-y-5">
          <Field label="Judul Rancangan Keputusan">
            <input
              type="text"
              value={form.judul}
              onChange={(e) => set("judul", e.target.value)}
              placeholder="Contoh: SK Pengangkatan Tim Pengelola Keuangan BLUD..."
              className={INPUT}
              required
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Bidang / Seksi">
              <select value={form.bidang} onChange={(e) => set("bidang", e.target.value)} className={INPUT}>
                {BIDANG_LIST.map((b) => <option key={b}>{b}</option>)}
              </select>
            </Field>
            <Field label="PIC (Penanggung Jawab)">
              <input
                type="text"
                value={form.pic}
                onChange={(e) => set("pic", e.target.value)}
                placeholder="Nama PIC"
                className={INPUT}
                required
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Kategori Sheet">
              <select value={form.kategori} onChange={(e) => set("kategori", e.target.value)} className={INPUT}>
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
            <Field label="Status Awal">
              <select value={form.status} onChange={(e) => set("status", e.target.value)} className={INPUT}>
                <option value="draft">Draft</option>
                <option value="review">Dalam Review</option>
                <option value="revisi">Perlu Revisi</option>
                <option value="selesai">Selesai</option>
                <option value="batal">Dibatalkan</option>
              </select>
            </Field>
            <Field label="Tanggal Mulai Proses">
              <input
                type="date"
                value={form.tanggalMulai}
                onChange={(e) => set("tanggalMulai", e.target.value)}
                className={INPUT}
              />
            </Field>
          </div>

          <Field label="Posisi Terakhir Dokumen">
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
              rows={4}
              placeholder="Tuliskan kronologis proses dokumen atau catatan penting..."
              className={INPUT + " resize-none"}
            />
          </Field>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-brand text-white rounded-lg text-sm font-semibold hover:bg-brand-dark transition-colors disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : "Simpan Dokumen"}
            </button>
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="px-6 py-2.5 bg-white border border-[#E5E3DC] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </AppShell>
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
