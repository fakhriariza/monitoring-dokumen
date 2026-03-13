# Monitoring Produk Hukum 2026

Sistem monitoring dokumen penyusunan keputusan kepala dinas berbasis Next.js + Firebase Firestore.

## Fitur

- **Dashboard** — ringkasan total dokumen, alert perlu perhatian, distribusi per kategori & bidang
- **4 Sheet/Tab** — SK Kepala Dinas, SK Gubernur & Ingub, Perjanjian Kerja Sama, Peraturan
- **Alert otomatis** — baris berubah warna otomatis berdasarkan durasi proses:
  - 🟢 Normal: < 14 hari
  - 🟡 Perhatian: 14–29 hari
  - 🔴 Kritis: ≥ 30 hari
- **Admin** — bisa tambah, edit, hapus dokumen, ubah status langsung dari tabel
- **Tamu** — hanya bisa lihat (view only)
- **Real-time** — data sync otomatis via Firestore `onSnapshot`

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Setup Firebase

1. Buat project di [Firebase Console](https://console.firebase.google.com)
2. Aktifkan **Firestore Database**
3. Aktifkan **Authentication** > tambah provider **Email/Password**
4. Buat akun admin: Authentication > Users > Add user (pakai email yang sama dengan `NEXT_PUBLIC_ADMIN_EMAIL`)
5. Copy config Firebase dari Project Settings > Your apps

### 3. Setup Environment

```bash
cp .env.example .env.local
# Edit .env.local dan isi dengan config Firebase lo
```

### 4. Upload Firestore Rules

Upload file `firestore.rules` ke Firebase Console > Firestore Database > Rules.

Atau pakai Firebase CLI:
```bash
npx firebase deploy --only firestore:rules
```

### 5. Jalankan

```bash
npm run dev
# Buka http://localhost:3000
```

---

## Struktur Kolom Dokumen

| Field | Tipe | Keterangan |
|---|---|---|
| judul | string | Judul rancangan keputusan |
| bidang | string | Bidang/seksi pengaju |
| pic | string | Penanggung jawab |
| kategori | string | kepkadis / kepgub / perjanjian / peraturan |
| asal | string | Internal / Eksternal / Lintas Bidang |
| status | string | draft / review / revisi / selesai / batal |
| kronologis | string | Catatan kronologis proses |
| posisi | string | Posisi terakhir dokumen |
| tanggalMulai | string | Tanggal mulai proses (YYYY-MM-DD) |
| createdAt | Timestamp | Auto — waktu dokumen dibuat |
| updatedAt | Timestamp | Auto — waktu terakhir diupdate |

---

## Alert Level Logic

```
Status selesai/batal  → tidak dihitung (garis abu)
Durasi < 14 hari      → Normal (tidak ada highlight)
Durasi 14–29 hari     → Perhatian (garis kiri kuning)
Durasi ≥ 30 hari      → Kritis (garis kiri merah)
```
