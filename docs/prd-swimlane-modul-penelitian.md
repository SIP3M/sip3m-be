# PRD — Flowchart Swimlane Modul Penelitian

> **Tipe:** Kontrak spesifikasi untuk **pembuatan diagram swimlane (flowchart)** — *bukan* dokumen usulan fitur baru.
> **Sumber:** dibaca langsung dari kode BE `sip3m-be` (branch `main`) pada 26 November 2026; **diperbarui 3 Desember 2026** mengikuti alur pencairan satu kali approve (branch `feat/pencairan-satu-approve`); **diperbarui 14 Desember 2026** mengikuti review paralel + buta identitas (branch `feat/review-paralel-blind`, PR SIP3M/sip3m-be#91).
> **Kode sumber utama:** `src/proposals/proposal.service.ts`, `src/proposals/proposal.routes.ts`, `src/finance/finance.service.ts`, `src/finance/finance.routes.ts`, `prisma/schema.prisma`, `prisma/seed-permissions.ts`, `prisma/migrations/20261213000000_review_paralel_blind/migration.sql`.
> **Versi dokumen:** 1.2 · **Tanggal:** 14 Desember 2026 *(v1.0 — 26 November 2026 · v1.1 — 3 Desember 2026)*
> **Perubahan v1.1:** pencairan **disatukan** dengan persetujuan proposal — saat Ketua LPPM meng-ACC (`ACCEPTED`), anggaran otomatis `DISETUJUI` dan proyek langsung dilempar ke lane Keuangan. Tahap "Setujui Anggaran" kedua, endpoint `PATCH /finances/projects/:id/approve`, permission `keuangan.setujui`, serta menu sidebar "Keuangan & Hibah" (Ketua LPPM) **dihapus**.
> **Perubahan v1.2 (review paralel + buta identitas):**
> 1. **Dua sisi keputusan independen** — kolom `proposals.admin_side` (`PENDING`/`NEEDS_RESUBMIT`/`LOLOS`) dan `proposals.review_side` (`PENDING`/`REVISION`/`APPROVED`/`REJECTED`); field `status` kini **agregat turunan** (`resolveProposalStatus`), bukan sumber kebenaran. Verifikasi administrasi & review ilmiah berjalan **paralel**.
> 2. **`TOLAK` administrasi bukan terminal** — sama seperti `REVISI`, TOLAK hanya menyuruh dosen resubmit (`admin_side = NEEDS_RESUBMIT` → `ADMIN_REVISION`). **`REJECTED` hanya dari reviewer internal (`R-04`) & Ketua LPPM (`K-02`)** — panah REJECTED di gambar tinggal **2** (dari 3).
> 3. **Hasil final bertahan lintas resubmit** — sisi yang sudah final (`LOLOS`/`APPROVED`) tidak pernah diminta cek ulang; hanya sisi yang minta revisi yang kembali `PENDING` saat dosen resubmit.
> 4. **Buta identitas** — reviewer internal (`REVIEWER`/`REVIEWER_EKSTERNAL`) tidak melihat identitas dosen/mahasiswa/fakultas di endpoint GET; pencarian dibatasi judul/skema.
> 5. **Reviewer kehilangan transisi status manual** — `ROLE_STATUS_TRANSITIONS` REVIEWER/REVIEWER_EKSTERNAL = `{}`.
> **Untuk:** AI/pembuat diagram yang akan menggambar **Flowchart Swimlane Modul Penelitian**.

---

## Cara Membaca Dokumen Ini (wajib dibaca AI pembuat diagram)

Dokumen ini adalah **satu-satunya sumber kebenaran** untuk diagram. Jangan menambah, mengurangi, atau menebak langkah yang tidak tercantum.

### Konvensi penomoran langkah

| Prefiks | Tahap | Lane pemilik |
|---|---|---|
| `P-xx` | 1 · Pengajuan | Dosen |
| `V-xx` | 2 · Verifikasi Administrasi | Reviewer Administrasi |
| `T-xx` | 3 · Plotting Reviewer | Staff LPPM |
| `R-xx` | 4 · Review Ilmiah | Reviewer |
| `K-xx` | 5 · Keputusan Akhir | Ketua LPPM |
| `F-xx` | 6 · Pencairan Dana | Keuangan *(kecuali `F-03`: Sistem/L7)* |
| `S-xx` | Aksi latar (Sistem) | Sistem |

### Konvensi simpul (node)

- **Oval** = mulai/selesai (start/end).
- **Persegi** = proses/aksi oleh aktor di lane-nya.
   - **Belah ketupat (diamond)** = percabangan/keputusan — **wajib** diberi label `Ya` / `Tidak` (atau nama keputusan) pada setiap panah keluar.
- **Garis panah tebal antar-lane** = **handoff** (perpindahan proses ke aktor lain).
- Setiap panah wajib berlabel. Panah tanpa label hanya diizinkan untuk jalur linear lurus dalam lane yang sama.

### Konvensi warna lane (opsional, bila mendukung warna)

| Lane | Saran warna |
|---|---|
| Dosen | Biru |
| Reviewer Administrasi | Oranye |
| Staff LPPM | Hijau |
| Reviewer | Ungu |
| Ketua LPPM | Merah bata |
| Keuangan | Emas |
| Sistem | Abu-abu |

### Aturan keras (hard rules)

1. **Jumlah lane tepat 7** (lihat bagian 1). Tambahkan lane hanya bila Anda menganggap `Sistem` bukan lane — dalam hal itu gabungkan aksi `S-xx` ke dalam lane `Staff LPPM` dan catat asumsi Anda.
2. **Semua status di bagian 5 wajib muncul** sebagai node status (biasanya di dalam belah ketupat atau sebagai label pada edge).
3. **Semua langkah `V-xx`, `T-xx`, `R-xx` punya minimal satu percabangan.**
4. **Handoff wajib digambar sebagai panah yang menyeberang batas lane.**
5. **Tidak ada panah yang melompati tahap.** Urutan tahap: 1 → 2 → 3 → 4 → 5 → 6. Pengecualian hanya **jalur pengulangan** di bagian 4 (revisi administrasi/ilmiah) dan **jalur menunggu paralel** v1.2 (review `APPROVED` saat administrasi belum `LOLOS` → panah kembali menunggu Tahap 2; `TOLAK`/`REVISI` administrasi → kembali ke Tahap 1).
6. Status **`REVISION_PENDING`** dan **`DITOLAK` (pencairan)** adalah **status mati** — jangan digambar sebagai node yang bisa dicapai (lihat bagian 4.8).

---

## 1. Daftar Aktor (Swimlanes)

### 1.1 Peta lane

| # | Lane | Role (sistem) | Peran utama dalam alur | Permission kunci |
|---|---|---|---|---|
| L1 | **Dosen / Ketua Peneliti** | `DOSEN` | Membuat, melengkapi, mengirim, dan merevisi proposal miliknya; menerima notifikasi; menerima dana | `proposal.saya`, `proposal.lihat-detail`, `proposal.lihat-review` |
| L2 | **Reviewer Administrasi** | `REVIEWER_ADMINISTRASI` | Gerbang administrasi: memeriksa kelengkapan berkas via checklist → Lolos / Revisi / Tolak | `proposal.verifikasi-administrasi`, `proposal.lihat`, `proposal.lihat-detail` |
| L3 | **Staff LPPM** | `STAFF_LPPM` | Menentukan reviewer (plotting otomatis, manual, dan reassign) | `proposal.plotting`, `proposal.status`, `proposal.lihat`, `proposal.lihat-detail`, `proposal.lihat-review`, `keuangan.lihat` |
| L4 | **Reviewer** | `REVIEWER` / `REVIEWER_EKSTERNAL` | Menilai proposal (5 aspek) + memberi rekomendasi | `proposal.review`, `proposal.status`, `proposal.lihat`, `proposal.lihat-detail`, `proposal.lihat-review` |
| L5 | **Ketua LPPM** | `KETUA_LPPM` | Keputusan akhir (Terima/Tolak) — meng-ACC proposal sekaligus **melempar anggaran ke Keuangan** (otomatis `DISETUJUI`), override verifikasi administrasi | `proposal.status`, `proposal.plotting`, `proposal.verifikasi-administrasi`, `keuangan.lihat` |
| L6 | **Keuangan** | `KEUANGAN` | Input pencairan dana + bukti transfer | `keuangan.cairkan`, `keuangan.lihat`, `keuangan.export` |
| L7 | **Sistem** | — (otomatis) | Notifikasi in-app, pembuatan proyek & milestone otomatis, validasi/race-guard | — |

### 1.2 Catatan peran penting

- **`STAFF_LPPM` memegang permission `proposal.status`, tetapi daftar transisinya KOSONG** (`ROLE_STATUS_TRANSITIONS.STAFF_LPPM = {}`). Artinya Staff LPPM **tidak bisa** mengubah status lewat endpoint umum — perubahan status hanya terjadi lewat aksi khusus (submit, verifikasi, plotting, evaluate, keputusan akhir). **Jangan menggambar Staff LPPM sebagai aktor perubahan status.**
- **`REVIEWER`/`REVIEWER_EKSTERNAL` juga kini punya daftar transisi KOSONG** (`ROLE_STATUS_TRANSITIONS.REVIEWER = {}`, idem `REVIEWER_EKSTERNAL`) — sejak v1.2 status adalah agregat turunan dari dua sisi keputusan; menyetel status manual akan melanggar invarian sisi. **Jangan menggambar panah `PATCH /proposals/:id/status` dari lane Reviewer** (baris lama `ADMIN_VERIFIED → UNDER_REVIEW` & `UNDER_REVIEW → REVISION` via reviewer **dihapus** — lihat §5.3).
- **`REVIEWER_ADMINISTRASI` tidak punya `proposal.plotting`** — dia tidak boleh muncul di tahap 3.
- **Tidak ada lagi tahap "Setujui Anggaran" terpisah** — persetujuan anggaran terjadi **otomatis saat Ketua LPPM meng-ACC proposal** (`ACCEPTED`, langkah `K-02` yang memicu `S-01`; `K-03` hanya rujukan, bukan node terpisah). Permission `keuangan.setujui` sudah **dihapus** dari katalog izin; role `KEUANGAN` langsung menerima proyek berstatus `DISETUJUI` (siap dicairkan).
- **`DOSEN` tidak punya `proposal.status`** — Dosen hanya bisa `submit` (endpoint khusus) dan mengedit/hapus draft.
- **Ketua LPPM adalah satu-satunya yang bisa `revoke` (tarik kembali) verifikasi administrasi** — dijaga `requireRole([KETUA_LPPM])`; sejak v1.2 berlaku selama `admin_side = LOLOS` dan proposal non-terminal (lihat §4.4).
- Reviewer internal dan eksternal **memiliki perilaku transisi yang identik** — boleh digambar sebagai **satu lane** dengan dua label role.
- **Buta identitas berlaku untuk lane Reviewer (L4)** — lihat §1.3.

### 1.3 Buta identitas (blind review) ⚠ *wajib dicatat di diagram lane L4*

Reviewer internal **tidak boleh melihat identitas** pengusul maupun anggota tim — hanya **dokumen (proposal/RAB) + RAB/anggaran + skema/judul**. Ini kontrak API (diterapkan di `maskProposalForBlind` + filter pencarian di service), bukan sekadar keputusan UI.

| Aspek | Aturan |
|---|---|
| Role terdampak | `REVIEWER`, `REVIEWER_EKSTERNAL` (`BLIND_IDENTITY_ROLES`) — **hanya reviewer internal**; `REVIEWER_ADMINISTRASI` **tetap melihat identitas** |
| Endpoint terdampak | `GET /proposals`, `GET /proposals/assigned`, `GET /proposals/:id` (role dicek per request via `isBlindRole`) |
| Field disembunyikan (di-set `null`) | `nama_ketua`, `nidn_ketua`, `dosen_terlibat`, `nidn_dosen_terlibat`, `nama_anggota`, `nim_anggota`, `faculty`, `instansi`, `lead_researcher_id` + nested `user.name`, `user.email`, `user.nidn_nip` |
| Pencarian | dibatasi **judul / skema saja** — mencari pada field tersembunyi (nama/NIDN/fakultas) akan membocorkan keberadaan identitas lewat hasil pencarian |
| Untuk diagram | pada lane L4, gambar **tabel "identitas disembunyikan"** pada node buka daftar/detail; jangan tarik panah "lihat identitas peneliti" dari lane L4 |

---

## 2. Alur Proses End-to-End (6 Tahap Besar)

### 2.1 Ikhtisar tahap

> **v1.2 — status kini agregat turunan dari dua sisi** (`resolveProposalStatus({ adminSide, reviewSide, hasReviewer })`), dengan urutan aturan: `REJECTED` (review) → `ADMIN_REVISION` (admin minta resubmit) → `REVISION` (review minta revisi) → `LOLOS + APPROVED = REVIEW_DONE` → `LOLOS → UNDER_REVIEW/ADMIN_VERIFIED` → selebihnya `SUBMITTED`. Urutan inilah yang menentukan "Status keluar" di bawah.

| Tahap | Nama | Lane dominan | Status masuk | Status keluar | Kunci keluar |
|---|---|---|---|---|---|
| **1** | Pengajuan & Submit | L1 Dosen | `DRAFT` | `SUBMITTED` (+ konsumsi `NEEDS_RESUBMIT`→`PENDING`, `REVISION`→`PENDING`) | `PATCH /proposals/:id/submit` |
| **2** | Verifikasi Administrasi | L2 Reviewer Administrasi | antrean **berbasis sisi**: `admin_side ∈ {PENDING, NEEDS_RESUBMIT}` + non-terminal (praktis `SUBMITTED` / `ADMIN_REVISION` / `REVISION`) | `LOLOS` → **`REVIEW_DONE`** (bila review `APPROVED`) / **`UNDER_REVIEW`** (sudah terplot) / **`ADMIN_VERIFIED`** (belum terplot) · `REVISI`/`TOLAK` → **`ADMIN_REVISION`** | `POST /proposals/:id/admin-verification` |
| **3** | Plotting Reviewer | L3 Staff LPPM | `SUBMITTED` / `ADMIN_REVISION` / `REVISION` / `ADMIN_VERIFIED` (`PLOTTING_STATUSES` — boleh plot **lebih awal** & saat revisi ilmiah) | `resolveProposalStatus` — `UNDER_REVIEW`/`REVIEW_DONE` bila administrasi sudah `LOLOS`, selainnya **status tetap** | `POST /proposals/:id/reviewer` atau `POST /proposals/bulk-assign-reviewers` |
| **4** | Review Ilmiah | L4 Reviewer | sisi review `PENDING`/`REVISION` + non-terminal (bisa `SUBMITTED`/`ADMIN_REVISION`/`REVISION`/`ADMIN_VERIFIED`/`UNDER_REVIEW` — **paralel dengan Tahap 2**) | `APPROVED` → **`REVIEW_DONE`** (bila admin `LOLOS`) atau status tetap menunggu administrasi · `REJECTED` → `REJECTED` ⛔ · `REVISION_*` → `REVISION` | `PUT /proposals/:id/evaluate` |
| **5** | Keputusan Akhir | L5 Ketua LPPM | `REVIEW_DONE` (= admin `LOLOS` + review `APPROVED`) | `ACCEPTED` / `REJECTED` | `PATCH /proposals/:id/status` |
| **6** | Pencairan Dana | L6 (handoff otomatis dari L5) | `disbursement: DISETUJUI` *(otomatis saat ACC)* | `TERCAIRKAN` | `PATCH /finances/projects/:id/disburse` |

### 2.2 Diagram tingkat tinggi (referensi untuk AI)

```mermaid
flowchart TB
    subgraph L1["L1 · Dosen"]
        P1["Buat & lengkapi proposal<br/>P-01 → P-03"]
        P2["Submit / Resubmit<br/>P-04"]
        D1["Menerima dana<br/>(cabang akhir)"]
    end
    subgraph L2["L2 · Reviewer Administrasi"]
        V1["Klaim antrean (berbasis sisi)<br/>V-01"]
        V2{"Keputusan administrasi<br/>V-04"}
    end
    subgraph L3["L3 · Staff LPPM"]
        T1{"Plotting reviewer (paralel)<br/>T-01 → T-05"}
    end
    subgraph L4["L4 · Reviewer (buta identitas)"]
        R1{"Penilaian & rekomendasi<br/>R-01 → R-04"}
    end
    subgraph L5["L5 · Ketua LPPM"]
        K1{"Keputusan akhir<br/>K-01 → K-02"}
    end
    subgraph L7["L7 · Sistem (aksi latar)"]
        S1["S-01 Auto-buat proyek<br/>+ anggaran DISETUJUI<br/>(rujukan K-03)"]
        F3["F-03 Ringkasan dana_terserap<br/>+ notifikasi S-02"]
    end
    subgraph L6["L6 · Keuangan"]
        F1{"Input pencairan<br/>F-01 → F-02"}
    end

    P1 --> P2 --> V1 --> V2
    V2 -- "REVISI / TOLAK<br/>(TOLAK bukan terminal)" --> P2
    V2 -- "LOLOS · belum terplot" --> T1
    V2 -- "LOLOS · sudah terplot<br/>+ review APPROVED" --> K1
    V2 -- "LOLOS · sudah terplot<br/>(review belum final)" --> R1
    T1 --> R1
    R1 -- "APPROVED (admin sudah LOLOS)" --> K1
    R1 -- "REJECTED" --> REJ(["REJECTED ⛔"])
    R1 -- "REVISION_*" --> P2
    R1 -- "APPROVED (admin belum LOLOS)<br/>→ menunggu Tahap 2" --> V1
    K1 -- "ACCEPTED" --> S1
    K1 -- "REJECTED" --> REJ
    S1 -- "proyek siap dicairkan" --> F1
    F1 -- "TERCAIRKAN" --> F3
    F1 -- "TERCAIRKAN" --> D1
    F3 --> END1(["Selesai"])
    D1 --> END1
```

> **Catatan untuk AI:** diagram di atas hanyalah kerangka. Diagram final wajib memakai penomoran langkah `P/V/T/R/K/F/S-xx` dari bagian 3 dan seluruh percabangan dari bagian 3–4. **`REJECTED` tinggal 2 sumber** (`R-04`, `K-02`) — `V-04 TOLAK` mengarah kembali ke Dosen (`ADMIN_REVISION`), bukan terminal.

---

## 3. Detail Langkah per Swimlane

Format setiap langkah: **ID · Aktor · Aksi · Prasyarat · Percabangan · Handoff**.

---

### TAHAP 1 — Pengajuan & Submit (Lane L1 · Dosen)

#### `P-01` — Buat proposal draft
- **Aktor:** Dosen
- **Aksi:** `POST /proposals` (multipart: `proposal_file`, `rab_file`) → record dibuat dengan status **`DRAFT`**.
- **Prasyarat:** permission `proposal.saya`.
- **Percabangan:** — (linear).
- **Handoff:** tidak ada — tetap di lane Dosen.

#### `P-02` — Edit draft / unggah berkas
- **Aktor:** Dosen
- **Aksi:** `PUT /proposals/:id` (boleh mengganti `proposal_file` & `rab_file`).
- **Percabangan (decision):**
  - Status saat ini ∈ {`DRAFT`, `REVISION`, `ADMIN_REVISION`} → **Ya**: edit diterima.
  - Selain itu → **Tidak**: `400` *"Hanya proposal berstatus DRAFT, REVISION, atau ADMIN_REVISION yang dapat diedit."*
- **Handoff:** tidak ada.

#### `P-03` — Hapus proposal
- **Aktor:** Dosen (hanya pemilik)
- **Aksi:** `DELETE /proposals/:id`.
- **Percabangan (decision):**
  - `lead_researcher_id` = pemilik? **Tidak** → `403`.
  - Status = `DRAFT`? **Tidak** → `400` *"Hanya proposal dengan status DRAFT yang dapat dihapus."*
  - **Ya** → record terhapus (**terminal — akhir alur**).
- **Handoff:** tidak ada.

#### `P-04` — Submit proposal
- **Aktor:** Dosen
- **Aksi:** `PATCH /proposals/:id/submit` → status menjadi **`SUBMITTED`**, `submitted_at` terisi.
- **Prasyarat (semua wajib, bila gagal `400` dan alur berhenti di lane Dosen):**
  1. `proposal_file_path` terisi.
  2. `rab_file_path` terisi.
  3. Empat isian naratif terisi: **Detail Sumber Data Penelitian**, **Tujuan Penelitian**, **Metode Penelitian**, **Abstrak**.
- **Percabangan (decision):**
  - Prasyarat terpenuhi? **Ya** → status `SUBMITTED`.
  - **Tidak** → `400`, daftar field kurang dilaporkan, **kembali ke `P-02`**.
- **Status awal yang diizinkan:** `DRAFT` | `REVISION` | `ADMIN_REVISION`. Status lain → `400`.
- **Handoff → Lane L2 (Reviewer Administrasi)** ⬆

---

### TAHAP 2 — Verifikasi Administrasi (Lane L2 · Reviewer Administrasi)

**Antrean verifikasi** (`adminQueueWhere`, v1.2 — pengganti `ADMIN_QUEUE_STATUSES`): `admin_side ∈ {PENDING, NEEDS_RESUBMIT}` **dan** status non-terminal (bukan `DRAFT`/`ACCEPTED`/`REJECTED`). Praktis proposal berstatus `SUBMITTED`, `ADMIN_REVISION`, atau `REVISION` ikut masuk — **verifikator bekerja paralel dengan review ilmiah** (proposal berstatus `REVISION` hasil keputusan reviewer tetap bisa diperiksa administrasi). Proposal dengan `admin_side = LOLOS` **tidak diminta cek ulang**.

#### `V-01` — Buka antrean
- **Aktor:** Reviewer Administrasi
- **Aksi:** `GET /proposals/admin-verification/queue`, `GET .../checklist`, `GET .../stats`, `GET .../history`.
- **Percabangan (decision):**
  - Ada proposal dengan **sisi administrasi belum final** (`admin_side ∈ {PENDING, NEEDS_RESUBMIT}`, non-terminal)? **Ya** → lanjut `V-02`. **Tidak** → **terminal (antrean kosong)**.
- **Handoff:** tidak ada.

#### `V-02` — Klaim proposal
- **Aktor:** Reviewer Administrasi
- **Aksi:** `POST /proposals/:id/admin-verification/claim` → `admin_verifier_id` = dirinya, `admin_claimed_at` terisi.
- **Percabangan (decision):**
  - Sudah diklaim verifikator lain? **Ya** → `409` *"Proposal ini sedang diverifikasi oleh verifikator lain."* → **kembali ke `V-01`** (pilih proposal lain).
  - Klaim menang pada guard DB (`admin_verifier_id IS NULL`)? **Ya** → lanjut `V-03`. **Tidak** → `409` *"baru saja diklaim verifikator lain"* → `V-01`.
- **Handoff:** tidak ada.

#### `V-03` — Lepas klaim (opsional)
- **Aktor:** Reviewer Administrasi (pemilik klaim)
- **Aksi:** `DELETE /proposals/:id/admin-verification/claim`.
- **Percabangan (decision):**
  - Klaim milik saya? **Ya** → `admin_verifier_id` dibersihkan → **kembali ke `V-01`**.
  - **Tidak** → `409` → tetap di `V-02`.
- **Handoff:** tidak ada.

#### `V-04` — Keputusan verifikasi administrasi  ⭐ *percabangan utama tahap ini*
- **Aktor:** Reviewer Administrasi
- **Aksi:** `POST /proposals/:id/admin-verification` dengan `keputusan` ∈ {`LOLOS`, `REVISI`, `TOLAK`}, `checklist[]`, `catatan`.
  - Sistem menyimpan snapshot checklist + jejak verifikator ke tabel riwayat, lalu **melepas klaim** (`admin_verifier_id = null`) — **penugasan verifikator melekat** (yang sama memeriksa ulang).
  - Sisi administrasi ditulis: `LOLOS` → `admin_side = LOLOS`; `REVISI`/`TOLAK` → `admin_side = NEEDS_RESUBMIT`. **`TOLAK` tidak pernah menulis `REJECTED`** (v1.2).
- **Prasyarat (guard sisi — v1.2):**
  - `admin_side = LOLOS` → `409` *"Proposal sudah lolos verifikasi administrasi — tidak perlu diperiksa ulang."*
  - Status terminal (`DRAFT`/`ACCEPTED`/`REJECTED`) → `409` *"Proposal tidak berada di antrean verifikasi administrasi (status: …)."*
  - Jika `keputusan = LOLOS`: **seluruh item checklist wajib dicentang** — ada yang belum → `400` (alur berhenti, tetap di lane L2).
  - Jika `keputusan = REVISI`: `catatan` **wajib** → `400` bila kosong.
  - Jika `keputusan = TOLAK`: alasan **wajib** → `400` bila kosong.
- **Percabangan (decision — 3 cabang; status diturunkan `resolveProposalStatus`):**

  | Cabang | `keputusan` | Sisi ditulis | Status berikutnya | Notifikasi ke Dosen | Handoff |
  |---|---|---|---|---|---|
  | **A** | `LOLOS` | `admin_side = LOLOS` | **`REVIEW_DONE`** bila review sudah `APPROVED` · **`UNDER_REVIEW`** bila reviewer sudah terplot (review belum final) · **`ADMIN_VERIFIED`** bila belum terplot — semua dalam transaksi yang sama | "Proposal Lolos Verifikasi Administrasi" | REVIEW_DONE ➡ **Lane L5 (Ketua LPPM)**; UNDER_REVIEW ➡ **langsung Lane L4 (Reviewer)**; ADMIN_VERIFIED ➡ **Lane L3 (Staff LPPM)** |
  | **B** | `REVISI` | `admin_side = NEEDS_RESUBMIT` | **`ADMIN_REVISION`** (atau `REVISION` bila review side `REVISION` lebih dulu — lihat tabel kombinasi §5.1) | "Revisi Administrasi" + catatan | ⬅ **kembali ke Lane L1 (`P-02` → `P-04`)** |
  | **C** | `TOLAK` | `admin_side = NEEDS_RESUBMIT` | **`ADMIN_REVISION`** — **bukan terminal** (v1.2); TOLAK = minta perbaikan lebih tegas, tetap lewat resubmit | "Proposal Ditolak (Administrasi)" + alasan — *"dikembalikan untuk diperbaiki dan submit ulang"* | ⬅ **kembali ke Lane L1 (`P-02` → `P-04`)** |

---

### TAHAP 3 — Plotting Reviewer (Lane L3 · Staff LPPM)

**Prasyarat umum tahap ini:** status ∈ {**`SUBMITTED`**, **`ADMIN_REVISION`**, **`REVISION`**, **`ADMIN_VERIFIED`**} (`PLOTTING_STATUSES`) — boleh plot **lebih awal** (*plotting terpadu*: beriringan dengan Tahap 2) maupun saat dosen mengerjakan revisi ilmiah (`REVISION`). Selain itu → `409`.

**Gate berurutan (wajib digambar):** status diturunkan via `resolveProposalStatus` — **`UNDER_REVIEW` hanya bila saat plot `admin_side` sudah `LOLOS`** (dan review belum final). Bila sisi administrasi masih `PENDING`/`NEEDS_RESUBMIT` (status `SUBMITTED`/`ADMIN_REVISION`/`REVISION`): relasi reviewer **tersimpan dulu**, **status tetap**, notifikasi dosen *"sedang ditinjau"* **belum** dikirim — nanti `V-04 LOLOS` mendorong `UNDER_REVIEW` otomatis karena reviewer sudah terplot (lihat `V-04` cabang A).

#### `T-01` — Lihat kandidat reviewer
- **Aktor:** Staff LPPM
- **Aksi:** `GET /proposals/:id/reviewer-candidates` — menampilkan daftar kandidat **dan hasil plotting bila sudah ada**.
- **Percabangan (decision):** — (linear, asisten pemilihan).
- **Handoff:** tidak ada.

#### `T-02` — Pilih mode plotting

**Percabangan (decision — 3 cabang):**

```mermaid
flowchart LR
    A{"Sudah terplot<br/>reviewer?"} -- "Ya" --> B{"Mode aksi"}
    A -- "Tidak" --> C["Plotting baru<br/>T-03 / T-04"]
    B -- "Ganti reviewer" --> D["Reassign · T-05"]
    B -- "Plot massal" --> E["Bulk · T-04"]
```

##### Cabang `T-03` — Plot manual (proposal **belum** terplot)
- **Aktor:** Staff LPPM
- **Aksi:** `POST /proposals/:id/reviewer` dengan `reviewerId`.
- **Percabangan (decision) — urutan pemeriksaan:**
  1. **Sudah terplot?** **Ya** → `409` *"Proposal sudah terplot reviewer — gunakan ubah penugasan (PUT ...)"* → arahkan ke `T-05`. *(Pemeriksaan ini didahulukan sebelum cek status.)*
  2. Status ∉ {`SUBMITTED`, `ADMIN_REVISION`, `REVISION`, `ADMIN_VERIFIED`}? → `409` *"Plotting hanya bisa dilakukan untuk proposal berstatus SUBMITTED, ADMIN_REVISION, REVISION, atau ADMIN_VERIFIED. Status saat ini: …"*
  3. Reviewer tidak ditemukan / tidak aktif / bukan role `REVIEWER`/`REVIEWER_EKSTERNAL`? → `404`.
  4. Reviewer = ketua peneliti? → `409` konflik kepentingan.
  5. Reviewer tercatat sebagai anggota tim? → `409` konflik kepentingan.
  6. **Semua lolos** → relasi reviewer dibuat (guard ulang di dalam transaksi agar tidak plot ganda), lalu status diturunkan `resolveProposalStatus`:
     - `admin_side = LOLOS` (status `ADMIN_VERIFIED`) → status → **`UNDER_REVIEW`** + **2 notifikasi** (ke reviewer: *"Admin LPPM menugaskan Anda..."*; ke dosen: *"Proposal Anda sedang ditinjau"*).
     - sisi administrasi belum final (`SUBMITTED`/`ADMIN_REVISION`/`REVISION`) → **status tetap** (plot tersimpan menunggu lolos verifikasi) + **1 notifikasi** hanya ke reviewer (notifikasi dosen menyusul saat `V-04 LOLOS` mendorong `UNDER_REVIEW`).
- **Handoff:** status jadi `UNDER_REVIEW` → **Lane L4 (Reviewer)** ⬆; bila status tetap (plot lebih awal) → kembali menunggu **Tahap 2** — `V-04 LOLOS` akan langsung mendorong ke L4.

##### Cabang `T-04` — Plot massal / otomatis
- **Aktor:** Staff LPPM
- **Aksi:** `POST /proposals/bulk-assign-reviewers` — memproses daftar proposal ID, per proposal memakai `reviewerId` tetap **atau** pemilihan otomatis.
- **Logika pemilihan otomatis (bila `reviewerId` tidak dikirim):**
  1. Kumpulkan reviewer aktif role `REVIEWER`/`REVIEWER_EKSTERNAL`, bukan ketua peneliti.
  2. Saring **sebidang** (normalisasi nama fakultas). Tidak ada sebidang → error.
  3. Saring **konflik kepentingan** (nama di `dosen_terlibat`/`nama_anggota`). Semua konflik → error.
  4. **Load balancing:** urutkan menaikkan jumlah beban (`_count.reviewers`), ambil yang paling sedikit.
- **Percabangan (decision) per proposal:**
  - **Sudah terplot** → **SKIP**, dicatat ke daftar `failed` dengan alasan *"sudah terplot"* (lihat bagian 4.5).
  - Status ∉ `PLOTTING_STATUSES` / reviewerId tidak valid / konflik / tidak ada kandidat → **SKIP** ke `failed`.
  - **Sukses** → relasi dibuat; status diturunkan `resolveProposalStatus` → **`UNDER_REVIEW`** + **2 notifikasi** (ke reviewer: *"Sistem menugaskan Anda..."*; ke dosen: *"Proposal Anda sedang ditinjau"*) **hanya bila `admin_side` sudah `LOLOS`** — bila sisi administrasi masih berjalan, **status tetap**, notifikasi hanya ke reviewer.
  - Setelah loop selesai → respons melaporkan `success[]` dan `failed[]`.
- **Handoff → Lane L4 (Reviewer)** ⬆ *(hanya untuk proposal sukses yang statusnya jadi `UNDER_REVIEW`; yang statusnya tetap — plot lebih awal — tetap menunggu **Tahap 2**)*

##### Cabang `T-05` — Reassign (ganti reviewer pada proposal **sudah** terplot)
- **Aktor:** Staff LPPM (juga Ketua LPPM, karena memegang `proposal.plotting`)
- **Aksi:** `PUT /proposals/:id/reviewer` dengan `reviewerId` baru.
- **Percabangan (decision) — urutan pemeriksaan:**
  1. **Belum terplot?** **Ya** → `409` *"Proposal belum terplot reviewer — gunakan assign manual (POST ...)"* → kembali ke `T-03`.
  2. **Sisi review sudah final** (`review_side ∈ {APPROVED, REJECTED}`)? → `409` *"Reviewer sudah memberi keputusan final pada proposal ini — penugasan tidak dapat diubah."* (v1.2 — mencegah menyiasati keputusan final lewat ganti reviewer).
  3. Reviewer baru = reviewer yang sudah ada? → `409` *"Reviewer tersebut sudah menjadi reviewer proposal ini."*
  4. Reviewer tidak valid / bukan role reviewer → `404`.
  5. Konflik kepentingan (ketua peneliti / anggota tim) → `409`.
  6. **Semua lolos** → baris penugasan diperbarui + `created_at` di-reset (waktu penugasan baru).
- **Efek khusus (wajib digambar):**
  - **`review_side` direset ke `PENDING`** — reviewer baru menilai dari awal (v1.2).
  - **Status diturunkan ulang** dari kombinasi sisi (`resolveProposalStatus`) — bisa berubah (mis. `REVISION` → `UNDER_REVIEW` bila administrasi sudah `LOLOS`), bisa tetap.
  - **TIDAK ada notifikasi in-app** (keputusan produk: notifikasi hanya untuk penugasan awal).
- **Handoff:** mengikuti status hasil resolve — bila jadi `UNDER_REVIEW` → **Lane L4**; selainnya proposal tetap menunggu sisi yang belum final.

---

### TAHAP 4 — Review Ilmiah (Lane L4 · Reviewer)

> **Buta identitas (v1.2):** seluruh langkah tahap ini dijalankan reviewer internal yang **tidak melihat identitas** pengusul/anggota/fakultas — lihat §1.3. Pencarian di `R-01` hanya judul/skema.

#### `R-01` — Buka daftar penugasan
- **Aktor:** Reviewer
- **Aksi:** `GET /proposals/assigned` (permission `proposal.review`) + `GET /proposals/:id` untuk detail — keduanya **ter-masking** (identitas `null`) untuk role reviewer internal.
- **Default filter (v1.2):** tanpa `?status` → seluruh penugasan dengan **sisi review menunggu** (`review_side ∈ {PENDING, REVISION}`) dan non-terminal — mencakup proposal yang masih berjalan di sisi administrasi (paralel). Filter `?status` eksplisit tetap dihormati.
- **Percabangan (decision):** ada penugasan? **Ya** → `R-02`. **Tidak** → **terminal (antrean kosong)**.
- **Handoff:** tidak ada.

#### `R-02` — Pastikan sisi review siap dinilai
- **Aktor:** Reviewer
- **Aksi:** pemeriksaan **sisi review** (v1.2 — bukan lagi `status` semata) sebelum menilai.
- **Percabangan (decision):**
  - `review_side = PENDING` → **Ya** → lanjut `R-03` (status apa pun non-terminal: `SUBMITTED`/`ADMIN_REVISION`/`REVISION`/`ADMIN_VERIFIED`/`UNDER_REVIEW` — inilah **review paralel**).
  - `review_side = REVISION` → `400` *"Proposal sedang menunggu perbaikan dari dosen — nilai ulang setelah proposal disubmit kembali."*
  - `review_side = APPROVED` → `400` *"Proposal sudah direview dan menunggu keputusan akhir Ketua LPPM."*
  - `review_side = REJECTED` atau status terminal (`ACCEPTED`/`REJECTED`) → `400` *"Proposal sudah mendapatkan keputusan final dan tidak dapat direview ulang."*
- **Handoff:** tidak ada.

#### `R-03` — Isi penilaian
- **Aktor:** Reviewer
- **Aksi:** menilai **5 aspek** — Perumusan, Tinjauan Pustaka, Metode, Anggaran, Luaran — plus kekuatan/kelemahan proposal, rekomendasi akhir, opsional `revision_deadline`. Sistem menghitung `total_score`.
- **Percabangan (decision):** — (input, linear; **draft** `is_draft:true` boleh disimpan kapan pun selagi belum final).
- **Handoff:** tidak ada.

#### `R-04` — Kirim keputusan review  ⭐ *percabangan utama tahap ini*
- **Aktor:** Reviewer
- **Aksi:** `PUT /proposals/:id/evaluate` — menyimpan/memperbarui baris review (upsert), **menulis `review_side`** (bukan status langsung), status diturunkan `resolveProposalStatus`, membuat notifikasi ke dosen.
- **Prasyarat final (v1.2):** `review_side` harus `PENDING` (yang `REVISION` menunggu resubmit dulu; `APPROVED`/`REJECTED` sudah final) dan proposal non-terminal — selain itu → `400`.
- **Percabangan (decision — 3 cabang):**

  | Cabang | `decision` | Sisi ditulis | Status berikutnya | Notifikasi ke Dosen | Handoff |
  |---|---|---|---|---|---|
  | **A** | `APPROVED` (Layak Didanai) | `review_side = APPROVED` | **`REVIEW_DONE`** bila administrasi sudah `LOLOS` · selainnya **status menunggu** (`SUBMITTED`/`ADMIN_REVISION` — hasil resolve) | `REVIEW_DONE`: "Review Selesai — Menunggu Keputusan"; belum LOLOS: **"Review Selesai — Menunggu Verifikasi Administrasi"** | `REVIEW_DONE` ➡ **Lane L5 (Ketua LPPM)**; menunggu ➡ kembali menunggu **Tahap 2** (`V-04 LOLOS` akan mendorong `REVIEW_DONE` otomatis) |
  | **B** | `REJECTED` (Tidak Layak Didanai) | `review_side = REJECTED` | **`REJECTED`** | "Proposal Ditolak" | ⛔ **terminal** |
  | **C** | `REVISION_MINOR` / `REVISION_MAJOR` | `review_side = REVISION` | **`REVISION`** (atau `ADMIN_REVISION` bila sisi administrasi `NEEDS_RESUBMIT` — lihat tabel kombinasi §5.1) | "Proposal Perlu Revisi" (kecil/besar) + catatan | ⬅ **kembali ke Lane L1 (`P-02` → `P-04`)** — lihat bagian 4.2 |

> **Catatan:** `REJECTED` pada langkah ini adalah **keputusan final reviewer** — tidak melewati Ketua LPPM. **Satu-satunya sumber `REJECTED` selain `K-02`** (sejak v1.2 `V-04 TOLAK` bukan terminal — lihat §4.3).

---

### TAHAP 5 — Keputusan Akhir (Lane L5 · Ketua LPPM)

#### `K-01` — Tinjau rekomendasi reviewer
- **Aktor:** Ketua LPPM
- **Aksi:** `GET /proposals` + `GET /proposals/:id/reviews` (permission `proposal.lihat-review`) untuk membaca skor & rekomendasi.
- **Percabangan (decision):** status = `REVIEW_DONE`? **Ya** → `K-02`. **Tidak** → `400` (transisi hanya `REVIEW_DONE` → `ACCEPTED`/`REJECTED`).
  - *Catatan v1.2:* `REVIEW_DONE` hanya tercapai saat **kedua sisi final** (`admin_side = LOLOS` + `review_side = APPROVED`) — jadi Ketua LPPM selalu menerima proposal yang sudah lolos administrasi **dan** direkomendasi `APPROVED`.
- **Handoff:** tidak ada.

#### `K-02` — Putuskan Terima / Tolak  ⭐
- **Aktor:** Ketua LPPM
- **Aksi:** `PATCH /proposals/:id/status` (permission `proposal.status`).
- **Percabangan (decision — 2 cabang):**

  | Cabang | `status` baru | Efek samping (Sistem `S-01`) | Handoff |
  |---|---|---|---|
  | **A** | **`ACCEPTED`** | Notifikasi ke dosen + **auto-buat `PengabdianProject`** dengan anggaran langsung **`DISETUJUI`** | ➡ **`S-01` (Lane L7) → Lane L6** |
  | **B** | **`REJECTED`** | Notifikasi "Proposal Ditolak" | ⛔ **terminal** |

#### `K-03` — Anggaran disetujui otomatis *(rujukan — jangan digambar sebagai node terpisah)*
- **Bukan langkah/aktor terpisah** — ini **efek otomatis dari `K-02`** yang dieksekusi Sistem di dalam transaksi `PATCH /proposals/:id/status` yang sama. Aksi teknisnya tercatat lengkap di **`S-01` (Lane L7)**.
- **Isi efek:** saat status → `ACCEPTED`, proyek dibuat dengan `disbursement_status = DISETUJUI` + `disbursement_approved_at/by`; bila proyek sudah ada dan masih `MENUNGGU_PERSETUJUAN` (data lama / ACC ulang), ikut di-set `DISETUJUI`.
- **Tidak ada endpoint approve terpisah** — `PATCH /finances/projects/:id/approve` **dihapus**, sehingga tidak ada persetujuan ganda.
- **Untuk diagram:** gambar panah `K-02 --ACCEPTED--> S-01 (L7) --> F-01 (L6)` — **jangan buat simpul `K-03` sendiri** di lane L5.

---

### TAHAP 6 — Pencairan Dana (Lane L6 · Keuangan)

#### `F-01` — Pantau proyek
- **Aktor:** Keuangan
- **Aksi:** `GET /finances/summary`, `GET /finances/projects`, `GET /finances/projects/:id` (permission `keuangan.lihat`), `GET /finances/export/excel` (`keuangan.export`).
- **Percabangan (decision):** `disbursement_status` = `DISETUJUI`? → **Ya** → lanjut `F-02`. **Tidak** (masih `MENUNGGU_PERSETUJUAN` — hanya mungkin pada data lama sebelum v1.1) → menunggu backfill/ACC ulang.
- **Handoff:** tidak ada.

#### `F-02` — Input pencairan dana  ⭐
- **Aktor:** Keuangan
- **Aksi:** `PATCH /finances/projects/:id/disburse` (permission `keuangan.cairkan`) dengan `realized_amount`, opsional `proof` (upload ke `keuangan/pencairan/<projectId>/...`), opsional `note`.
- **Percabangan (decision) — urutan pemeriksaan:**
  1. `disbursement_status` = `MENUNGGU_PERSETUJUAN`? → `400` *"Anggaran proyek belum disetujui Ketua LPPM. Pencairan belum dapat diinput."* (hanya data lama sebelum v1.1 — data baru selalu `DISETUJUI` sejak `ACCEPTED`)
  2. `disbursement_status` = `DITOLAK`? → `400` *"Anggaran proyek ditolak."*
  3. `realized_amount` > `funding_request_amount`? → `400` *"realized_amount melebihi funding_request_amount."*
  4. **Semua lolos** → status pencairan → **`TERCAIRKAN`**, `realized_amount`, `disbursed_at/by` terisi.
- **Notifikasi (`S-02`):** ke dosen **hanya pada pencairan pertama** — bukan saat edit nominal ulang.
- **Handoff ➡ bercabang (dua arah, keduanya bermuara ke simpul "Selesai" netral di luar lane):**
  - ➡ **`F-03` (Lane L7 — Sistem):** tercatat di ringkasan keuangan + notifikasi `S-02`.
  - ➡ **Lane L1 (Dosen):** menerima dana.

#### `F-03` — Catat ringkasan & notifikasi  ⭐
- **Aktor:** Sistem — **digambar di lane L7 (Sistem)**, bukan L6, meski dikelompokkan dalam Tahap 6.
- **Aksi:** proyek `TERCAIRKAN` tercatat dalam ringkasan keuangan (`dana_terserap` via `GET /finances/summary`); notifikasi `S-02` ke dosen dikirim pada pencairan pertama.
- **Percabangan:** menerima cabang `TERCAIRKAN` dari `F-02`, lalu **→ simpul "Selesai" netral** — akhir alur end-to-end, bersama cabang `F-02 → L1 (Dosen)`.

---

### Aksi Latar (Lane L7 · Sistem)

| ID | Aksi | Pemicu | Efek |
|---|---|---|---|
| `S-01` | Auto-buat proyek + milestone | `PATCH /proposals/:id/status` → `ACCEPTED` | Membuat `PengabdianProject` (`status = PENDING`, `disbursement_status = DISETUJUI` — anggaran langsung disetujui, `disbursement_approved_at/by` terisi, `project_code` dari ID proposal) **+ 4 milestone default**: (1) *Tanda Tangan Kontrak* 0%, (2) *Laporan Kemajuan 1* 30%, (3) *Laporan Kemajuan 2* 70%, (4) *Laporan Akhir* 100%. **Idempotent** — tidak membuat ganda bila proyek sudah ada; bila proyek lama masih `MENUNGGU_PERSETUJUAN`, ikut di-set `DISETUJUI`. |
| `S-02` | Notifikasi in-app | Setiap transisi status / plotting / pencairan pertama | Pesan ringkas ke `user_id` terkait (dosen / reviewer). |
| `S-03` | Audit log | `VERIFY_ADMIN` dan aksi lain | Mencatat pelaku, aksi, objek, status SUCCESS/FAILED. |
| `S-04` | Race-guard klaim & plot | `claim`, `assign` (manual/bulk) | `updateMany` + guard field di dalam transaksi — mencegah klaim ganda & plot ganda. |

---

## 4. Alur Pengulangan & Edge Cases

### 4.1 Siklus Revisi Administrasi (loop kecil)

```mermaid
flowchart LR
    V4["V-04 Keputusan:<br/>REVISI / TOLAK"] --> AR["admin_side = NEEDS_RESUBMIT<br/>→ status ADMIN_REVISION"]
    AR --> P2["P-02 Edit oleh Dosen"]
    P2 --> P4["P-04 Resubmit<br/>(NEEDS_RESUBMIT → PENDING)"]
    P4 --> V1["V-01 Antrean lagi<br/>(adminQueueWhere: sisi admin PENDING)"]
    V1 --> V4
```

- **Trigger:** `keputusan = REVISI` **atau** `TOLAK` pada `V-04` — **keduanya menulis `admin_side = NEEDS_RESUBMIT`** → status `ADMIN_REVISION`. **Sejak v1.2 `TOLAK` bukan terminal** — TOLAK hanya meminta perbaikan lebih tegas (alasan wajib), tetap lewat resubmit.
- **Jalur:** sisi administrasi `PENDING`/`NEEDS_RESUBMIT` → `NEEDS_RESUBMIT` (`ADMIN_REVISION`) → Dosen edit (`P-02`) → resubmit (`P-04`: `NEEDS_RESUBMIT` → `PENDING`) → status resolve → `SUBMITTED` → masuk antrean lagi (`adminQueueWhere`).
- **Hasil review bertahan:** resubmit **tidak menyentuh** `review_side` yang sudah final (`APPROVED`) — bila reviewer sudah `APPROVED`, setelah verifikator `LOLOS` status langsung **`REVIEW_DONE`** tanpa review ulang (simetri: sisi final tidak diminta cek ulang). Bila `review_side = REVISION`, resubmit juga me-resetnya ke `PENDING` (reviewer menilai ulang setelah perbaikan dosen).
- **Batasan:** tidak ada batas jumlah putaran.

### 4.2 Siklus Revisi Ilmiah (loop besar) ⚠ *paling penting untuk diagram*

```mermaid
flowchart LR
    R4["R-04 REVISION_MINOR/MAJOR<br/>review_side = REVISION"] --> REV["Status REVISION<br/>(atau ADMIN_REVISION bila<br/>sisi admin NEEDS_RESUBMIT)"]
    REV --> P2["P-02 → P-04<br/>Edit & Resubmit<br/>(REVISION → PENDING)"]
    P2 --> CHK{"admin_side?"}
    CHK -- "LOLOS (sudah final)" --> UR["UNDER_REVIEW otomatis<br/>— TANPA verifikasi ulang,<br/>tanpa plot ulang"]
    CHK -- "PENDING / NEEDS_RESUBMIT" --> V["V-01 → V-04<br/>Verifikasi Administrasi"]
    V -- "LOLOS" --> UR
    UR --> R2["R-02 → R-04 Review ulang<br/>(upsert baris lama)"]
```

**Fakta yang wajib digambar / dicatat:**

1. Keputusan `REVISION_*` **tidak menghapus** baris penugasan reviewer (`proposalReviewers`). Relasi tetap ada sepanjang siklus — **tanpa plot ulang** (`T-03`/`T-04`).
2. **Resubmit mengkonsumsi `review_side REVISION → PENDING`** (dan `admin_side NEEDS_RESUBMIT → PENDING` bila ada); sisi yang sudah final (`LOLOS`/`APPROVED`) tidak disentuh.
3. **Jalur utama v1.2 — administrasi sudah `LOLOS`:** saat `P-04` resubmit, `resolveProposalStatus` menyetel status **otomatis `UNDER_REVIEW`** (relasi reviewer lama dipakai ulang) **tanpa kembali ke antrean verifikasi** — sisi final tidak diminta cek ulang. Reviewer langsung menilai ulang (`R-02` → `R-04`; baris review lama di-**upsert**).
4. **Jalur alternatif — administrasi belum final:** resubmit → `SUBMITTED`/`ADMIN_REVISION` → masuk antrean (`adminQueueWhere`) → `V-04 LOLOS` mendorong `UNDER_REVIEW` otomatis (relasi reviewer sudah ada).
5. **`review_side = REVISION` memblokir evaluate final** → `400` *"menunggu perbaikan dari dosen"* — nilai ulang baru setelah resubmit. Draft (`is_draft:true`) tetap boleh.
6. **Reassign (`T-05`) tetap bisa** selama belum `APPROVED`/`REJECTED` — malah me-reset `review_side` ke `PENDING` (reviewer baru menilai dari awal).
7. **Rekomendasi untuk diagram:** gambar loop ini sebagai satu blok pengulangan bernama **"Siklus Revisi Ilmiah"** dengan percabangan `admin_side` (LOLOS → langsung `UNDER_REVIEW` tanpa verifikasi ulang; belum → lewat `V-01`/`V-04`), dan beri catatan tepi *"relasi reviewer bertahan; sisi final tidak dicek ulang"*.

### 4.3 Penolakan (terminal)

Sejak **v1.2 ada 2 jalur (panah) menuju `REJECTED`** — keluar dari **2 titik keputusan** (`R-04`, `K-02`) — dan semuanya berakhir (tidak ada transisi keluar):

| # | Sumber (panah) | Aktor | Status sebelumnya |
|---|---|---|---|
| 1 | `R-04` Review `REJECTED` | Reviewer | status apa pun non-terminal dengan `review_side = PENDING` (praktis `SUBMITTED`/`ADMIN_REVISION`/`REVISION`/`ADMIN_VERIFIED`/`UNDER_REVIEW`) — menulis `review_side = REJECTED` |
| 2 | `K-02` Keputusan akhir `REJECTED` | Ketua LPPM | `REVIEW_DONE` |

> **`V-04 TOLAK` TIDAK lagi menghasilkan `REJECTED`** (v1.2) — TOLAK menulis `admin_side = NEEDS_RESUBMIT` → status `ADMIN_REVISION`, lalu kembali ke Dosen (`P-02` → `P-04`). **Hapus panah `V-04 --TOLAK--> REJECTED` dari diagram lama.** Pesan notifikasinya tetap *"Proposal Ditolak (Administrasi)"* — tetapi isi pesannya menjelaskan proposal **dikembalikan untuk diperbaiki dan submit ulang**.

> `REJECTED` bersifat **terminal** — tidak ada endpoint yang mengeluarkannya. Bila diagram Anda menampilkan "kirim ulang setelah ditolak", itu **salah**.

### 4.4 Tarik Kembali Verifikasi (override Ketua LPPM)

- **Endpoint:** `POST /proposals/:id/admin-verification/revoke`
- **Aktor:** **hanya Ketua LPPM** (`requireRole` + permission `proposal.verifikasi-administrasi`).
- **Prasyarat (v1.2 — berbasis sisi):** `admin_side = LOLOS` **dan** status non-terminal (bukan `ACCEPTED`/`REJECTED`) — berlaku dari `ADMIN_VERIFIED`, `UNDER_REVIEW`, maupun `REVIEW_DONE`; selain itu → `409`.
- **Efek:** `admin_side → PENDING`, status diturunkan `resolveProposalStatus` (praktis `SUBMITTED` atau `REVISION`), `admin_claimed_at` dibersihkan (**penugasan verifikator melekat** — yang sama memeriksa ulang), keputusan tercatat sebagai **`TARIK_KEMBALI`**, `catatan` opsional, notifikasi dosen.
- **Sisi review ilmiah TIDAK disentuh** — hasil keputusan reviewer (`APPROVED`/`REVISION`/…) tetap bertahan; hanya administrasi yang dibuka lagi.
- **Handoff:** kembali ke **Tahap 2 (antrean verifikasi)** — `admin_side = PENDING` lolos guard `adminQueueWhere`.
- **Penting:** penarikan **tidak menghapus** relasi reviewer bila sudah ada (bukti: status `REVIEW_DONE` pun bisa ditarik selama belum `ACCEPTED`).

### 4.5 Reassign vs Plot Baru

| Kondisi | Endpoint yang benar | Efek status | Notifikasi |
|---|---|---|---|
| Belum terplot + `admin_side = LOLOS` (status `ADMIN_VERIFIED`) | `POST /proposals/:id/reviewer` | → `UNDER_REVIEW` (resolve) | ✅ 2 notifikasi |
| Belum terplot + sisi administrasi masih berjalan (status `SUBMITTED`/`ADMIN_REVISION`/`REVISION`) *(plot lebih awal)* | `POST /proposals/:id/reviewer` | **tidak berubah** — plot tersimpan; `V-04 LOLOS` nanti mendorong `UNDER_REVIEW` | ✅ 1 notifikasi (reviewer saja) |
| Sudah terplot + `review_side` belum final | `PUT /proposals/:id/reviewer` | `review_side` → `PENDING`, status **diturunkan ulang** resolve (bisa berubah, bisa tetap) | ❌ tanpa notifikasi |
| Sudah terplot + `review_side ∈ {APPROVED, REJECTED}` | `PUT` → **409** *"keputusan final — penugasan tidak dapat diubah"* | — | — |
| Sudah terplot, kirim POST | `POST` → **409** *"gunakan PUT"* | — | — |
| Belum terplot, kirim PUT | `PUT` → **409** *"gunakan POST"* | — | — |

- **Konflik kepentingan selalu DIBLOKIR** (kedua arah): reviewer = ketua peneliti, atau nama reviewer muncul di `dosen_terlibat`/`nama_anggota`.
- **Lintas fakultas DIIZINKAN** pada reassign.
- **Bulk:** proposal bermasalah (sudah terplot, status ∉ `PLOTTING_STATUSES`, reviewerId invalid, konflik, tidak ada kandidat sebidang, tidak punya fakultas) → **di-skip, tidak menggagalkan batch**, dan **dilaporkan per item di `failed`**.

### 4.6 Klaim Antrean (adu klaim)

- Hanya satu verifikator per proposal. Guard DB: `updateMany ... WHERE admin_verifier_id IS NULL`.
- Kalah klaim → `409`, kembali memilih proposal lain.
- `submitAdminVerification` juga menolak bila klaim dipegang orang lain (`409`).
- Klaim dilepas otomatis setelah keputusan dikirim.

### 4.7 Batas Transisi per Role (endpoint umum `PATCH /proposals/:id/status`)

- Hanya role yang punya permission `proposal.status`: **KETUA_LPPM, STAFF_LPPM, REVIEWER, REVIEWER_EKSTERNAL**.
- `DOSEN` dan `REVIEWER_ADMINISTRASI` **tidak** punya permission ini.
- `STAFF_LPPM` memilikinya tetapi **daftar transisinya kosong** → selalu `400`.
- `REVIEWER` / `REVIEWER_EKSTERNAL` **kini juga daftar transisinya KOSONG** (v1.2 — sebelumnya punya `ADMIN_VERIFIED → UNDER_REVIEW` & `UNDER_REVIEW → REVISION`) → selalu `400`. Status adalah agregat turunan dari dua sisi; reviewer cukup lewat `PUT /proposals/:id/evaluate`.
- `KETUA_LPPM` **hanya** `REVIEW_DONE → ACCEPTED | REJECTED`.

### 4.8 Status Mati / Tidak Terpakai ⚠

| Status | Kenapa mati | Saran gambar |
|---|---|---|
| `REVISION_PENDING` (ProposalStatus) | **Tidak pernah ditulis** oleh kode mana pun — hanya muncul dalam penghitungan dashboard ("Dalam Review"). | **Jangan digambar** sebagai node yang bisa dicapai. Bila wajib muncul, tandai dengan gaya **dashed** + label *"tidak terpakai"*. |
| `DITOLAK` (StatusPencairanDana) | Hanya ada di enum & guard baca (`400` bila ditolak) — **tidak pernah di-set** oleh endpoint mana pun. | **Jangan digambar** sebagai hasil. Bila wajib muncul, tandai *"tersedia di skema, belum ada pemicu"*.* |

\* `finance.validation.ts` memang menerima `DITOLAK` sebagai **filter query**, bukan sebagai target transisi.

### 4.9 Edge Cases Lain

- **Edit/hapus setelah submit:** `PUT` hanya untuk `DRAFT`/`REVISION`/`ADMIN_REVISION`; `DELETE` hanya untuk `DRAFT`.
- **Reviewer menilai dua kali:** baris review di-upsert — skor lama tertimpa, bukan bertambah.
- **Milestone dobel saat ACCEPTED:** dicegah guard idempotent (`findUnique` by `proposal_id`).
- **Pencairan berulang:** `TERCAIRKAN` masih boleh diedit (nominal/bukti) — selama bukan `MENUNGGU_PERSETUJUAN`/`DITOLAK`. Notifikasi hanya pencairan pertama.
- **Persetujuan anggaran ganda:** tidak mungkin terjadi — endpoint approve sudah dihapus (v1.1); anggaran disetujui sekali saja saat `ACCEPTED`.
- **Checklist administrasi kosong:** bila master `CHECKLIST_ADMINISTRASI` belum diatur, `LOLOS` → `400` (tidak ada item untuk dicentang).
- **Buta identitas vs pencarian (v1.2):** query `?search=` pada role reviewer internal hanya mencocokkan **judul/skema** — mencari nama/NIDN/fakultas sengaja tidak menemukan apa pun (mencegah bocoran lewat oracle hasil pencarian). Jangan menggambar node "reviewer mencari peneliti".
- **Data legacy (v1.2):** migrasi backfill menurunkan `admin_side`/`review_side` dari riwayat keputusan **tanpa menyentuh `status` baris lama** — mis. proposal `REJECTED` hasil TOLAK administrasi lama tetap terminal hingga dosen membuat proposal baru. Guard antrean admin mengecek **keduanya** (sisi + status non-terminal), jadi data legacy tidak masuk antrean secara keliru.

---

## 5. Tabel Transisi Status

### 5.1 ProposalStatus — `Status Awal | Aksi/Trigger | Aktor | Status Berikutnya`

> **v1.2:** baris transisi manual reviewer (`PATCH /:id/status`) **dihapus** — `ROLE_STATUS_TRANSITIONS.REVIEWER/REVIEWER_EKSTERNAL = {}`. `status` diturunkan `resolveProposalStatus` di setiap aksi sisi.

| # | Status Awal | Aksi / Trigger | Aktor | Status Berikutnya |
|---|---|---|---|---|
| 1 | `DRAFT` | Buat proposal (`POST /proposals`) | Dosen | `DRAFT` *(awal)* |
| 2 | `DRAFT` / `REVISION` / `ADMIN_REVISION` | Submit / resubmit (`PATCH /:id/submit`) — konsumsi `NEEDS_RESUBMIT`→`PENDING` & `REVISION`→`PENDING` (sisi final `LOLOS`/`APPROVED` **tidak disentuh**) | Dosen | hasil resolve — praktis `SUBMITTED` (atau `UNDER_REVIEW` bila administrasi sudah `LOLOS`) |
| 3 | `SUBMITTED` / `ADMIN_REVISION` / `REVISION` | Verifikasi administrasi `REVISI` (catatan wajib) → `admin_side = NEEDS_RESUBMIT` | Reviewer Administrasi | **`ADMIN_REVISION`** |
| 4 | `SUBMITTED` / `ADMIN_REVISION` / `REVISION` | Verifikasi administrasi `TOLAK` (alasan wajib) → `admin_side = NEEDS_RESUBMIT` — **bukan terminal** | Reviewer Administrasi | **`ADMIN_REVISION`** |
| 5 | `SUBMITTED` / `ADMIN_REVISION` / `REVISION` | Verifikasi administrasi `LOLOS` → `admin_side = LOLOS` (checklist lengkap) | Reviewer Administrasi | **`REVIEW_DONE`** bila `review_side = APPROVED` · **`UNDER_REVIEW`** bila reviewer sudah terplot · **`ADMIN_VERIFIED`** bila belum terplot — lihat tabel kombinasi di bawah |
| 6 | non-terminal + `admin_side = LOLOS` | Tarik kembali (`POST .../revoke`) → `admin_side = PENDING` | **Ketua LPPM** | hasil resolve — praktis `SUBMITTED` atau `REVISION` (sisi review tidak disentuh) |
| 7 | `SUBMITTED` / `ADMIN_REVISION` / `REVISION` / `ADMIN_VERIFIED` | Plot manual/bulk (`POST /:id/reviewer`, `POST /bulk-assign-reviewers`) | Staff LPPM / Ketua LPPM | hasil resolve — `UNDER_REVIEW` bila administrasi sudah `LOLOS`, selainnya **status tetap** |
| 8 | `SUBMITTED` / `ADMIN_REVISION` / `REVISION` / `ADMIN_VERIFIED` | Reassign (`PUT /:id/reviewer`) — `review_side` direset `PENDING` (diblokir bila sudah `APPROVED`/`REJECTED`) | Staff LPPM / Ketua LPPM | hasil resolve — bisa berubah (mis. `REVISION` → `UNDER_REVIEW`) |
| 9 | non-terminal + `review_side = PENDING` | Evaluate `APPROVED` (Layak Didanai) → `review_side = APPROVED` | Reviewer | **`REVIEW_DONE`** bila `admin_side = LOLOS` · selainnya **status menunggu** (`SUBMITTED`/`ADMIN_REVISION`) |
| 10 | non-terminal + `review_side = PENDING` | Evaluate `REJECTED` → `review_side = REJECTED` | Reviewer | **`REJECTED`** ⛔ |
| 11 | non-terminal + `review_side = PENDING` | Evaluate `REVISION_MINOR` / `REVISION_MAJOR` → `review_side = REVISION` | Reviewer | **`REVISION`** (atau `ADMIN_REVISION` bila sisi administrasi `NEEDS_RESUBMIT`) |
| 12 | `REVISION` / `ADMIN_REVISION` | Resubmit setelah revisi (lihat #2) | Dosen | `SUBMITTED` (sisi yang minta revisi kembali `PENDING`) |
| 13 | `REVIEW_DONE` | Keputusan akhir **Terima** (`PATCH /:id/status`) | **Ketua LPPM** | `ACCEPTED` |
| 14 | `REVIEW_DONE` | Keputusan akhir **Tolak** (`PATCH /:id/status`) | **Ketua LPPM** | `REJECTED` |
| 15 | `DRAFT` | Hapus proposal (`DELETE /:id`) | Dosen (pemilik) | *(record terhapus)* |
| — | `ACCEPTED` | — | — | **terminal** (masuk pelaksanaan proyek) |
| — | `REJECTED` | — | — | **terminal** |
| — | `REVISION_PENDING` | *(tidak pernah ditulis)* | — | **status mati** — lihat 4.8 |
| — | *(semua)* | `PATCH /:id/status` oleh **STAFF_LPPM / REVIEWER / REVIEWER_EKSTERNAL** | — | **`400`** — daftar transisi kosong (lihat §4.7 & §5.3) |

> **Catatan:** plot lebih awal (baris #7 saat sisi administrasi belum final) **bukan transisi status** — status tetap hingga `V-04 LOLOS` mendorong hasil resolve. Baris #9–#11 berlaku untuk **review paralel** — reviewer boleh menilai dari status apa pun non-terminal selama `review_side = PENDING` (bukan hanya `UNDER_REVIEW`).

#### 5.1b Tabel kombinasi sisi → status (peta `resolveProposalStatus`) ⚠ *wajib untuk diagram*

`status` = fungsi murni dari `admin_side` × `review_side` × `hasReviewer` (sudah terplot?):

| `admin_side` ＼ `review_side` | `PENDING` | `REVISION` | `APPROVED` | `REJECTED` |
|---|---|---|---|---|
| **`PENDING`** | `SUBMITTED` | `REVISION` | `SUBMITTED` *(review menunggu administrasi)* | **`REJECTED`** ⛔ |
| **`NEEDS_RESUBMIT`** | `ADMIN_REVISION` | `ADMIN_REVISION` | `ADMIN_REVISION` *(APPROVED bertahan — menunggu resubmit)* | **`REJECTED`** ⛔ |
| **`LOLOS`** | `UNDER_REVIEW` (terplot) / `ADMIN_VERIFIED` (belum) | `REVISION` | **`REVIEW_DONE`** *(menunggu Ketua)* | **`REJECTED`** ⛔ |

- **Aturan urutan** (yang pertama cocok menang): `REJECTED` → `ADMIN_REVISION` → `REVISION` → `LOLOS+APPROVED` → `LOLOS` → `SUBMITTED`.
- **Sisi final tidak pernah diminta cek ulang:** `LOLOS`/`APPROVED` bertahan melewati resubmit & revoke sisi lain — karenanya proposal dengan `APPROVED` langsung `REVIEW_DONE` begitu administrasi `LOLOS` (tanpa review ulang).
- Sel (baris `LOLOS`, kolom `APPROVED`) = **gerbang ke `K-02`** — satu-satunya pintu `ACCEPTED`.

### 5.2 StatusPencairanDana (pada `PengabdianProjects`)

| # | Status Awal | Aksi / Trigger | Aktor | Status Berikutnya |
|---|---|---|---|---|
| 1 | — (awal) | Proyek otomatis dibuat saat proposal `ACCEPTED` **+ anggaran langsung disetujui** (`K-02` → `S-01`; `K-03` hanya rujukan) | Sistem *(aksi Ketua LPPM)* | `DISETUJUI` |
| 2 | `MENUNGGU_PERSETUJUAN` *(hanya data lama sebelum v1.1)* | Backfill `prisma/backfill-disbursement-approved.ts` / ACC ulang proposal | Admin | `DISETUJUI` |
| 3 | `DISETUJUI` | Input pencairan (`PATCH /finances/projects/:id/disburse`) | **Keuangan** | `TERCAIRKAN` |
| 4 | `TERCAIRKAN` | Edit pencairan ulang (nominal/bukti) | Keuangan | `TERCAIRKAN` *(idem)* |
| — | `DITOLAK` | *(tidak pernah ditulis oleh kode)* | — | **status mati** — lihat 4.8 |

**Guard pencairan:** `MENUNGGU_PERSETUJUAN` → `400` (belum disetujui — praktis tidak terjadi untuk data baru karena otomatis `DISETUJUI` sejak `ACCEPTED`); `DITOLAK` → `400`; `realized_amount > funding_request_amount` → `400`.

### 5.3 Peta role → transisi yang diizinkan pada `PATCH /proposals/:id/status`

| Role | Status awal | Status tujuan yang diizinkan |
|---|---|---|
| `KETUA_LPPM` | `REVIEW_DONE` | `ACCEPTED`, `REJECTED` |
| `STAFF_LPPM` | *(semua)* | **tidak ada** (daftar kosong → selalu `400`) |
| `REVIEWER` | *(semua)* | **tidak ada** — daftar kosong sejak v1.2 (sebelumnya `ADMIN_VERIFIED → UNDER_REVIEW`, `UNDER_REVIEW → REVISION`) → selalu `400` |
| `REVIEWER_EKSTERNAL` | *(semua)* | **tidak ada** — idem `REVIEWER` |
| Role lain (`DOSEN`, `REVIEWER_ADMINISTRASI`, `KEUANGAN`, `ADMIN_SISTEM`, …) | — | **403** (tidak punya permission `proposal.status`) |

> Transisi lain di luar tabel ini berasal dari **endpoint khusus** (submit, verifikasi administrasi, plotting, evaluate), bukan dari endpoint umum. Keputusan reviewer **hanya** lewat `PUT /proposals/:id/evaluate` — menyetel status manual akan melanggar invarian dua sisi (mis. menyetel `REVIEW_DONE` tanpa keputusan administrasi).

---

## Lampiran A — Endpoint Modul Penelitian (untuk referensi label diagram)

| Endpoint | Permission | Aktor | Fungsi |
|---|---|---|---|
| `POST /proposals` | `proposal.saya` | Dosen | Buat draft |
| `PUT /proposals/:id` | `proposal.saya` | Dosen | Edit (DRAFT/REVISION/ADMIN_REVISION) |
| `DELETE /proposals/:id` | `proposal.saya` | Dosen | Hapus (DRAFT saja) |
| `PATCH /proposals/:id/submit` | `proposal.saya` | Dosen | Submit → `SUBMITTED` |
| `GET /proposals/admin-verification/queue` | `proposal.verifikasi-administrasi` | Reviewer Administrasi | Antrean |
| `GET /proposals/admin-verification/checklist` | `proposal.verifikasi-administrasi` | Reviewer Administrasi | Master checklist |
| `GET /proposals/admin-verification/stats` | `proposal.verifikasi-administrasi` | Reviewer Administrasi | Statistik |
| `GET /proposals/admin-verification/history` | `proposal.verifikasi-administrasi` | Reviewer Administrasi | Riwayat keputusan |
| `POST /proposals/:id/admin-verification/claim` | `proposal.verifikasi-administrasi` | Reviewer Administrasi | Klaim |
| `DELETE /proposals/:id/admin-verification/claim` | `proposal.verifikasi-administrasi` | Reviewer Administrasi | Lepas klaim |
| `POST /proposals/:id/admin-verification` | `proposal.verifikasi-administrasi` | Reviewer Administrasi | LOLOS/REVISI/TOLAK |
| `POST /proposals/:id/admin-verification/revoke` | `proposal.verifikasi-administrasi` + `requireRole(KETUA_LPPM)` | **Ketua LPPM** | Tarik → `SUBMITTED` |
| `GET /proposals` | `proposal.lihat` | multi-role | Daftar proposal |
| `GET /proposals/me` | `proposal.saya` | Dosen | Proposal saya |
| `GET /proposals/assigned` | `proposal.review` | Reviewer | Penugasan saya |
| `GET /proposals/:id` | `proposal.lihat-detail` | multi-role | Detail |
| `PATCH /proposals/:id/status` | `proposal.status` | KETUA/STAFF/REVIEWER/REVIEWER_EKSTERNAL | Transisi umum — saat `ACCEPTED`: auto-buat proyek + anggaran `DISETUJUI` |
| `POST /proposals/bulk-assign-reviewers` | `proposal.plotting` | Staff LPPM / Ketua LPPM | Plot massal |
| `GET /proposals/:id/reviewer-candidates` | `proposal.plotting` | Staff LPPM / Ketua LPPM | Kandidat + hasil plotting |
| `POST /proposals/:id/reviewer` | `proposal.plotting` | Staff LPPM / Ketua LPPM | Plot manual (belum terplot) |
| `PUT /proposals/:id/reviewer` | `proposal.plotting` | Staff LPPM / Ketua LPPM | Reassign (sudah terplot) |
| `PUT /proposals/:id/evaluate` | `proposal.review` | Reviewer | Penilaian 5 aspek |
| `GET /proposals/:id/reviews` | `proposal.lihat-review` | multi-role | Baca hasil review |
| `GET /finances/summary` | `keuangan.lihat` | Keuangan, Staff LPPM, Ketua LPPM | Ringkasan |
| `GET /finances/projects` · `/:id` | `keuangan.lihat` | sama | Daftar / detail proyek |
| `GET /finances/export/excel` | `keuangan.export` | Keuangan, Ketua LPPM | Ekspor |
| `PATCH /finances/projects/:id/disburse` | `keuangan.cairkan` | **Keuangan** | `DISETUJUI → TERCAIRKAN` |

> **Dihapus (v1.1):** `PATCH /finances/projects/:id/approve` (permission `keuangan.setujui`) — pengesahan anggaran kini otomatis di dalam `PATCH /proposals/:id/status` saat `ACCEPTED`.

> **Buta identitas (v1.2):** `GET /proposals`, `GET /proposals/assigned`, dan `GET /proposals/:id` mengembalikan field identitas **`null`** bagi role `REVIEWER`/`REVIEWER_EKSTERNAL` (`maskProposalForBlind`); `?search=` pada role tersebut hanya mencocokkan judul/skema. `GET /proposals/assigned` tanpa `?status` = default side-based (`review_side ∈ {PENDING, REVISION}` + non-terminal). `PATCH /proposals/:id/status` bagi reviewer kini selalu `400`.

---

## Lampiran B — Daftar Periksa untuk AI Pembuat Diagram

Sebelum menganggap diagram selesai, pastikan:

- [ ] Ada **tepat 7 lane** (atau 6 + aksi Sistem digabung, dengan asumsi dicatat).
- [ ] Semua tahap muncul berurutan: **Pengajuan → Verifikasi Administrasi → Plotting → Review → Keputusan Akhir → Pencairan**.
- [ ] Setiap langkah `V-04`, `R-04`, `K-02`, `F-02` punya **semua cabang** (3/3/2/4 cabang) — termasuk **sub-cabang `V-04` A**: `LOLOS` + review `APPROVED` → `REVIEW_DONE` (langsung L5), + sudah terplot → langsung L4, belum terplot → L3; **`V-04` C (`TOLAK`) → kembali ke L1 (`ADMIN_REVISION`), bukan terminal**.
- [ ] **Plot lebih awal** digambar: Tahap 3 boleh berjalan saat Tahap 2 (status `SUBMITTED`/`ADMIN_REVISION`/`REVISION`) — gate berurutan: `UNDER_REVIEW` hanya bila `admin_side = LOLOS`; plot awal = relasi tersimpan + notifikasi reviewer saja. Status `REVISION` juga bisa diplot (ganti reviewer saat revisi ilmiah).
- [ ] Loop **revisi administrasi** (bagian 4.1 — `REVISI` **dan** `TOLAK` → `ADMIN_REVISION`) dan **revisi ilmiah** (bagian 4.2 — bercabang `admin_side`: sudah `LOLOS` → langsung `UNDER_REVIEW` **tanpa verifikasi ulang**) keduanya digambar.
- [ ] **2 panah `REJECTED`** (dari `R-04`, `K-02`) ditampilkan sebagai terminal — **tidak ada panah `REJECTED` dari `V-04`** (TOLAK = minta perbaikan, kembali ke Dosen).
- [ ] **Tabel kombinasi sisi** (§5.1b) dipahami: status agregat `resolveProposalStatus` — `REJECTED` > `ADMIN_REVISION` > `REVISION` > `LOLOS+APPROVED=REVIEW_DONE` > `LOLOS` > `SUBMITTED`.
- [ ] **Buta identitas** (§1.3) digambar pada lane L4: reviewer membuka daftar/detail proposal **tanpa identitas** (ketua/anggota/fakultas `null`), pencarian judul/skema saja.
- [ ] **Reviewer tidak punya panah `PATCH /:id/status`** (§4.7/§5.3) — keputusan reviewer hanya lewat `PUT /:id/evaluate`.
- [ ] **Tarik kembali** (Ketua LPPM, `admin_side LOLOS` + non-terminal → buka kembali `admin_side = PENDING`) digambar — bisa dari `ADMIN_VERIFIED`, `UNDER_REVIEW`, maupun `REVIEW_DONE`.
- [ ] **Reassign** digambar terpisah dari **plot baru**, dengan catatan *"reset `review_side` → `PENDING`, status diturunkan ulang resolve, tanpa notifikasi; diblokir bila `APPROVED`/`REJECTED`"*.
- [ ] **Bulk skip → `failed`** digambar (minimal sebagai label pada jalur bulk).
- [ ] `REVISION_PENDING` **tidak** digambar sebagai node yang bisa dicapai.
- [ ] `DITOLAK` (pencairan) **tidak** digambar sebagai hasil transisi.
- [ ] Tidak ada langkah **"Setujui Anggaran" terpisah** — anggaran disetujui **otomatis** saat ACC (`K-02` memicu `S-01` di L7; `K-03` hanya rujukan, **bukan node**), lalu handoff `S-01` → lane **Keuangan** untuk pencairan.
- [ ] Akhir alur: panah `TERCAIRKAN` dari `F-02` (L6) **bercabang** ke `F-03` (L7) dan **L1 (Dosen)**, keduanya bermuara ke simpul **"Selesai" netral di luar lane**.
- [ ] Keputusan akhir **hanya** Ketua LPPM; reviewer hanya memberi rekomendasi (`REVIEW_DONE` hanya saat kedua sisi final).
- [ ] Semua panah **berlabel**.
