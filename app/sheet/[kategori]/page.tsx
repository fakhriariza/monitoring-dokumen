"use client";
import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import AppShell from "@/components/AppShell";
import DocModal from "@/components/DocModal";
import { StatusBadge, DaysBadge } from "@/components/Badges";
import { useDokumen } from "@/lib/useDokumen";
import { useAuth } from "@/lib/auth-context";
import {
  Dokumen,
  DocKategori,
  KATEGORI_LABELS,
  alertLevel,
  hariProses,
  deleteDokumen,
  updateDokumen,
  DocStatus,
  STATUS_LABELS,
} from "@/lib/firestore";
import { Plus, Search, Trash2, Pencil, ChevronDown } from "lucide-react";

const ROW_ALERT_STYLES = {
  ok: "border-l-[3px] border-l-transparent",
  normal: "border-l-[3px] border-l-transparent",
  warn: "border-l-[3px] border-l-amber-400",
  danger: "border-l-[3px] border-l-red-500",
};

export default function SheetPage() {
  const params = useParams();
  const kategori = params.kategori as DocKategori;
  const { docs, loading } = useDokumen();
  const { isAdmin } = useAuth();

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<DocStatus | "">("");
  const [filterBidang, setFilterBidang] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Dokumen | null>(null);
  const [quickStatusId, setQuickStatusId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return docs
      .filter((d) => d.kategori === kategori)
      .filter((d) => !search || d.judul.toLowerCase().includes(search.toLowerCase()) || d.pic.toLowerCase().includes(search.toLowerCase()))
      .filter((d) => !filterStatus || d.status === filterStatus)
      .filter((d) => !filterBidang || d.bidang === filterBidang);
  }, [docs, kategori, search, filterStatus, filterBidang]);

  const bidangOptions = Array.from(new Set(docs.filter((d) => d.kategori === kategori).map((d) => d.bidang)));

  async function handleDelete(id: string) {
    if (!confirm("Hapus dokumen ini? Tindakan tidak bisa dibatalkan.")) return;
    await deleteDokumen(id);
  }

  async function handleQuickStatus(id: string, status: DocStatus) {
    await updateDokumen(id, { status });
    setQuickStatusId(null);
  }

  if (loading) {
    return (
      <AppShell title={KATEGORI_LABELS[kategori] ?? kategori}>
        <p className="text-sm text-[#6B6960]">Memuat data...</p>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={KATEGORI_LABELS[kategori] ?? kategori}
      sub={`${filtered.length} dokumen ditemukan`}
    >
      {/* Legend */}
      <div className="flex items-center gap-4 mb-4 flex-wrap">
        <span className="text-[11px] font-bold text-[#6B6960] uppercase tracking-wide">Alert:</span>
        <LegendItem color="bg-green-400" label="Normal (< 14 hari)" />
        <LegendItem color="bg-amber-400" label="Perhatian (14–29 hari)" />
        <LegendItem color="bg-red-500" label="Kritis (≥ 30 hari)" />
      </div>

      {/* Toolbar */}
      <div className="bg-white border border-[#E5E3DC] rounded-xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E5E3DC] flex-wrap">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              type="text"
              placeholder="Cari judul atau PIC..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 border border-[#E5E3DC] rounded-lg text-sm outline-none focus:border-brand w-52"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as DocStatus | "")}
            className="px-3 py-1.5 border border-[#E5E3DC] rounded-lg text-sm outline-none bg-white focus:border-brand"
          >
            <option value="">Semua Status</option>
            {(Object.keys(STATUS_LABELS) as DocStatus[]).map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
          <select
            value={filterBidang}
            onChange={(e) => setFilterBidang(e.target.value)}
            className="px-3 py-1.5 border border-[#E5E3DC] rounded-lg text-sm outline-none bg-white focus:border-brand"
          >
            <option value="">Semua Bidang</option>
            {bidangOptions.map((b) => <option key={b}>{b}</option>)}
          </select>
          {isAdmin && (
            <button
              onClick={() => { setEditing(null); setModalOpen(true); }}
              className="ml-auto flex items-center gap-1.5 px-4 py-1.5 bg-brand text-white rounded-lg text-sm font-semibold hover:bg-brand-dark transition-colors"
            >
              <Plus size={15} /> Tambah Dokumen
            </button>
          )}
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-[#9CA3AF] text-sm">
            <p className="text-3xl mb-3">📭</p>
            Belum ada dokumen di kategori ini
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#FAFAF8]">
                  <th className="px-4 py-3 text-left text-[11px] font-bold text-[#6B6960] uppercase tracking-wide w-8">No</th>
                  <th className="px-4 py-3 text-left text-[11px] font-bold text-[#6B6960] uppercase tracking-wide">Judul</th>
                  <th className="px-4 py-3 text-left text-[11px] font-bold text-[#6B6960] uppercase tracking-wide">PIC</th>
                  <th className="px-4 py-3 text-left text-[11px] font-bold text-[#6B6960] uppercase tracking-wide">Bidang</th>
                  <th className="px-4 py-3 text-left text-[11px] font-bold text-[#6B6960] uppercase tracking-wide">Posisi Terakhir</th>
                  <th className="px-4 py-3 text-left text-[11px] font-bold text-[#6B6960] uppercase tracking-wide">Asal</th>
                  <th className="px-4 py-3 text-left text-[11px] font-bold text-[#6B6960] uppercase tracking-wide">Durasi</th>
                  <th className="px-4 py-3 text-left text-[11px] font-bold text-[#6B6960] uppercase tracking-wide">Status</th>
                  {isAdmin && <th className="px-4 py-3 w-20" />}
                </tr>
              </thead>
              <tbody>
                {filtered.map((d, i) => {
                  const lvl = alertLevel(d);
                  const hari = hariProses(d.tanggalMulai);
                  return (
                    <tr
                      key={d.id}
                      className={`border-b border-[#E5E3DC] last:border-0 hover:bg-[#FAFAF8] transition-colors ${ROW_ALERT_STYLES[lvl]}`}
                    >
                      <td className="px-4 py-3 text-[12px] text-[#9CA3AF] font-mono">{i + 1}</td>
                      <td className="px-4 py-3">
                        <p className="text-[13px] font-semibold text-[#1A1916] max-w-[260px] leading-snug">{d.judul}</p>
                        {d.kronologis && (
                          <p className="text-[11px] text-[#9CA3AF] mt-0.5 max-w-[260px] truncate">{d.kronologis}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[13px] text-[#374151] whitespace-nowrap">{d.pic}</td>
                      <td className="px-4 py-3 text-[12px] text-[#6B6960] whitespace-nowrap">{d.bidang}</td>
                      <td className="px-4 py-3 text-[12px] text-[#6B6960] max-w-[160px]">{d.posisi || "—"}</td>
                      <td className="px-4 py-3">
                        <span className="text-[11px] px-2 py-0.5 bg-[#F3F4F6] text-[#6B6960] rounded-full">{d.asal}</span>
                      </td>
                      <td className="px-4 py-3">
                        <DaysBadge days={hari} level={lvl} />
                      </td>
                      <td className="px-4 py-3 relative">
                        {isAdmin ? (
                          <div className="relative inline-block">
                            <button
                              onClick={() => setQuickStatusId(quickStatusId === d.id ? null : d.id!)}
                              className="flex items-center gap-1"
                            >
                              <StatusBadge status={d.status} />
                              <ChevronDown size={12} className="text-[#9CA3AF]" />
                            </button>
                            {quickStatusId === d.id && (
                              <div className="absolute top-full left-0 mt-1 bg-white border border-[#E5E3DC] rounded-lg shadow-lg z-10 py-1 w-40">
                                {(Object.keys(STATUS_LABELS) as DocStatus[]).map((s) => (
                                  <button
                                    key={s}
                                    onClick={() => handleQuickStatus(d.id!, s)}
                                    className="w-full text-left px-3 py-1.5 text-[12px] hover:bg-[#F3F4F6] transition-colors"
                                  >
                                    {STATUS_LABELS[s]}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <StatusBadge status={d.status} />
                        )}
                      </td>
                      {isAdmin && (
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <button
                              onClick={() => { setEditing(d); setModalOpen(true); }}
                              className="p-1.5 rounded-lg text-[#6B6960] hover:bg-brand-light hover:text-brand transition-colors"
                              title="Edit"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              onClick={() => handleDelete(d.id!)}
                              className="p-1.5 rounded-lg text-[#6B6960] hover:bg-red-50 hover:text-red-600 transition-colors"
                              title="Hapus"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DocModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        initial={editing}
        defaultKategori={kategori}
      />
    </AppShell>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-[12px] text-[#6B6960]">
      <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
      {label}
    </div>
  );
}
