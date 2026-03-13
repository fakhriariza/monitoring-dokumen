"use client";
import AppShell from "@/components/AppShell";
import { useDokumen } from "@/lib/useDokumen";
import { alertLevel, hariProses, BIDANG_LIST, KATEGORI_LABELS, DocKategori } from "@/lib/firestore";
import { StatusBadge } from "@/components/Badges";

export default function DashboardPage() {
  const { docs, loading } = useDokumen();

  const aktif = docs.filter((d) => d.status !== "selesai" && d.status !== "batal");
  const selesai = docs.filter((d) => d.status === "selesai").length;
  const danger = aktif.filter((d) => alertLevel(d) === "danger");
  const warn = aktif.filter((d) => alertLevel(d) === "warn");
  const alerts = [...danger, ...warn].slice(0, 8);

  const kategoriKeys: DocKategori[] = ["kepkadis", "kepgub", "perjanjian", "peraturan"];

  if (loading) {
    return (
      <AppShell title="Dashboard" sub="Monitoring Dokumen Penyusunan Keputusan Kepala Dinas">
        <div className="text-sm text-[#6B6960]">Memuat data...</div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Dashboard" sub="Monitoring Dokumen Penyusunan Keputusan Kepala Dinas">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Dokumen" value={docs.length} accent="border-t-brand" />
        <StatCard label="Sedang Berjalan" value={aktif.length} accent="border-t-blue-500" />
        <StatCard label="Perlu Perhatian" value={danger.length + warn.length} accent="border-t-amber-500" />
        <StatCard label="Selesai" value={selesai} accent="border-t-green-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Alert Box */}
        <div className="bg-white border border-[#E5E3DC] rounded-xl p-5">
          <h2 className="text-[13px] font-bold text-[#1A1916] mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
            Dokumen Perlu Perhatian
          </h2>
          {alerts.length === 0 ? (
            <p className="text-sm text-[#9CA3AF] py-6 text-center">
              🎉 Tidak ada dokumen yang memerlukan perhatian segera
            </p>
          ) : (
            <div className="space-y-2">
              {alerts.map((d) => {
                const lvl = alertLevel(d);
                const hari = hariProses(d.tanggalMulai);
                return (
                  <div
                    key={d.id}
                    className={`flex items-start gap-3 p-3 rounded-lg ${
                      lvl === "danger" ? "bg-red-50" : "bg-amber-50"
                    }`}
                  >
                    <span className="text-base mt-0.5">{lvl === "danger" ? "🔴" : "🟡"}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-[#1A1916] truncate">{d.judul}</p>
                      <p className="text-[11px] text-[#6B6960] mt-0.5">
                        {d.bidang} · {d.pic}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-[11px] font-mono font-semibold px-2 py-0.5 rounded ${
                        lvl === "danger" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {hari}h
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Per Kategori */}
        <div className="bg-white border border-[#E5E3DC] rounded-xl p-5">
          <h2 className="text-[13px] font-bold text-[#1A1916] mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand inline-block" />
            Distribusi per Kategori
          </h2>
          <div className="space-y-3">
            {kategoriKeys.map((k) => {
              const total = docs.filter((d) => d.kategori === k).length;
              const aktifK = docs.filter((d) => d.kategori === k && d.status !== "selesai" && d.status !== "batal").length;
              const pct = docs.length ? Math.round((total / docs.length) * 100) : 0;
              return (
                <div key={k}>
                  <div className="flex justify-between text-[12px] mb-1">
                    <span className="font-medium text-[#374151]">{KATEGORI_LABELS[k]}</span>
                    <span className="text-[#6B6960] font-mono">{total} dok · {aktifK} berjalan</span>
                  </div>
                  <div className="h-1.5 bg-[#F3F4F6] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Per Bidang */}
      <div className="bg-white border border-[#E5E3DC] rounded-xl p-5">
        <h2 className="text-[13px] font-bold text-[#1A1916] mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
          Dokumen per Bidang
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {BIDANG_LIST.map((b) => {
            const total = docs.filter((d) => d.bidang === b).length;
            const aktifB = docs.filter((d) => d.bidang === b && d.status !== "selesai" && d.status !== "batal").length;
            const maxTotal = Math.max(...BIDANG_LIST.map((bb) => docs.filter((d) => d.bidang === bb).length), 1);
            const pct = Math.round((total / maxTotal) * 100);
            return (
              <div key={b} className="border border-[#E5E3DC] rounded-lg p-4">
                <p className="text-[11px] font-bold text-[#6B6960] uppercase tracking-wide mb-2">{b}</p>
                <p className="text-2xl font-bold font-mono text-[#1A1916]">{total}</p>
                <p className="text-[11px] text-[#9CA3AF] mb-2">{aktifB} sedang berjalan</p>
                <div className="h-1.5 bg-[#F3F4F6] rounded-full overflow-hidden">
                  <div className="h-full bg-brand-mid rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className={`bg-white border border-[#E5E3DC] rounded-xl p-5 border-t-[3px] ${accent}`}>
      <p className="text-[11px] font-semibold text-[#6B6960] uppercase tracking-wide mb-2">{label}</p>
      <p className="text-3xl font-bold font-mono text-[#1A1916]">{value}</p>
    </div>
  );
}
