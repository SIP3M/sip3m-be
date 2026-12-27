# RECAP — Modul Penelitian (Backend SIP3M)

> **Tipe:** Dokumentasi sistem *as-is* / *to-be* terkini — rekap keseluruhan kondisi backend modul penelitian saat ini.
> **Sumber:** dibaca langsung dari kode BE `sip3m-be`.
> **Basis kode:** branch `feat/research-plotting-parallel-review` (di atas `main` @ `16edd5b`).
> **Versi:** 1.2 · **Tanggal:** 27 Desember 2026 *(v1.0 — 4 Des 2026 · v1.1 — 14 Des 2026)*
> **Terafiliasi:** `docs/prd-swimlane-modul-penelitian.md` (v1.3) — diagram swimlane end-to-end; dokumen ini melengkapinya dari sisi API/data/aturan.
> **Perubahan v1.2 (plotting wajib + `APPROVED` langsung ke Ketua LPPM):**
> - **Plotting wajib pasca-submit & tanpa klaim mandiri:** `POST/DELETE /proposals/:id/admin-verification/claim` dihapus; `admin_claimed_at` tidak dipakai; verifikator tidak dapat di-clear ke `null`; antrean dan aksi verifikasi dikunci ke `admin_verifier_id = userId`.
> - **`review_side = APPROVED` langsung menjadi `REVIEW_DONE`:** proposal langsung dapat diputus `KETUA_LPPM` tanpa menunggu `admin_side = LOLOS`; dosen tetap dapat edit/resubmit revisi administrasi saat `REVIEW_DONE` selama non-terminal (`canDosenEditOrSubmit`); `ACCEPTED`/`REJECTED` menutup antrean verifikasi administrasi.

---

## Daftar Isi

1. [Ringkasan Modul](#1-ringkasan-modul)
2. [Role & Permission Matrix](#2-role--permission-matrix)
3. [Data Model](#3-data-model)
4. [State Machine](#4-state-machine)
5. [Daftar Endpoint Lengkap](#5-daftar-endpoint-lengkap)
6. [Alur End-to-End](#6-alur-end-to-end)
7. [Aturan Bisnis Kunci](#7-aturan-bisnis-kunci)
8. [Integrasi Lintas Modul](#8-integrasi-lintas-modul)
9. [Temuan & Catatan (Known Issues)](#9-temuan--catatan-known-issues)

---

## 1. Ringkasan Modul

Modul penelitian mengelola siklus proposal penelitian di LPPM: **pengajuan oleh dosen → verifikasi administrasi → plotting reviewer → review ilmiah → keputusan akhir Ketua LPPM → pencairan dana oleh Keuangan**. Seluruh akses lewat REST API ber-prefix **`/api`** (mounted di `src/app.ts`), diamankan **JWT + permission dinamis** (tabel `role_permissions`), dan didokumentasikan di **Swagger `GET /docs`** (tag `Proposal`, `Finance`, `Monitoring`, `Dashboard`).

### 1.1 Aktor

| Aktor | Role sistem | Peran dalam modul penelitian |
|---|---|---|
| Dosen pengusul | `DOSEN` | Membuat/mengedit proposal, submit, melihat proposal & review miliknya |
| Reviewer Administrasi | `REVIEWER_ADMINISTRASI` | Verifikasi administrasi pada proposal yang telah di-plot kepadanya: periksa kelengkapan (checklist), putus LOLOS/REVISI/TOLAK |
| Staff LPPM | `STAFF_LPPM` | Plotting reviewer & verifikator (manual/terpadu/bulk), reassign — **tanpa** hak mengubah status umum |
| Reviewer internal | `REVIEWER` | Menilai proposal (skor 5 aspek), keputusan APPROVED/REJECTED/REVISION_* — **buta identitas** (hanya dokumen + RAB; identitas pengusul/anggota/fakultas `null`) |
| Reviewer eksternal | `REVIEWER_EKSTERNAL` | Sama dengan `REVIEWER` (**termasuk buta identitas**) |
| Ketua LPPM | `KETUA_LPPM` | Keputusan akhir (ACCEPTED/REJECTED), override verifikasi (revoke), **ACC = anggaran langsung DISETUJUI** |
| Keuangan | `KEUANGAN` | Melihat rekap & menginput pencairan dana (bukti transfer) — **tanpa langkah approve terpisah** |
| Admin Sistem | `ADMIN_SISTEM` | Superuser permission (selalu lolos cek izin) |

### 1.2 Prinsip desain yang berlaku

- **Satu kali approve:** ACC proposal oleh Ketua LPPM (`ACCEPTED`) langsung menyetujui anggaran (`DISETUJUI`) dalam transaksi yang sama. **Tidak ada endpoint approve keuangan terpisah** — `PATCH /finances/projects/:id/approve` sudah dihapus.
- **Dua sisi keputusan independen (review paralel, v1.1 dokumen):** `admin_side` (`PENDING`/`NEEDS_RESUBMIT`/`LOLOS`) × `review_side` (`PENDING`/`REVISION`/`APPROVED`/`REJECTED`); field `status` = **agregat turunan** `resolveProposalStatus`. Verifikasi administrasi & review ilmiah berjalan **bersamaan** — reviewer boleh menilai sebelum administrasi LOLOS, verifikator boleh memeriksa saat review berjalan (status `REVISION` ikut antrean admin).
- **Sisi final tidak dicek ulang:** `LOLOS`/`APPROVED` bertahan melewati resubmit — hanya sisi yang minta revisi (`NEEDS_RESUBMIT`/`REVISION`) yang kembali `PENDING` saat dosen submit ulang.
- **`TOLAK` = minta perbaikan, bukan penolakan permanen:** menulis `NEEDS_RESUBMIT` (sama seperti `REVISI`); `REJECTED` hanya dari reviewer internal (`R-04`) & Ketua LPPM (`K-02`).
- **Buta identitas:** reviewer internal tidak menerima identitas dosen/mahasiswa/fakultas di endpoint GET (`maskProposalForBlind`); pencarian dibatasi judul/skema.
- **Idempoten & anti-race:** plotting ganda dicek ulang di dalam transaksi; pembuatan proyek saat ACC punya guard idempoten.
- **Jejak audit:** keputusan verifikasi administrasi & revoke tercatat di tabel riwayat + audit log (modul `Penelitian`).

---

## 2. Role & Permission Matrix

### 2.1 Permission terkait modul penelitian

| Kode | Nama (seed) | Grup |
|---|---|---|
| `proposal.lihat` | Lihat Proposal | Penelitian |
| `proposal.lihat-detail` | Lihat Detail Proposal | Penelitian |
| `proposal.saya` | Kelola Proposal Saya | Penelitian |
| `proposal.status` | Ubah Status Proposal | Penelitian |
| `proposal.plotting` | Plotting Reviewer | Penelitian |
| `proposal.plotting-administrasi` | Plotting Verifikator Administrasi | Penelitian |
| `proposal.review` | Review Proposal | Penelitian |
| `proposal.lihat-review` | Lihat Hasil Review | Penelitian |
| `proposal.export` | Export Proposal | Penelitian |
| `proposal.verifikasi-administrasi` | Verifikasi Administrasi | Penelitian |
| `keuangan.lihat` | Lihat Keuangan | Keuangan |
| `keuangan.cairkan` | Input Dana Terealisasi | Keuangan |
| `keuangan.export` | Export Rekap Keuangan | Keuangan |
| `monitoring.proyek.lihat` | Lihat Monitoring Proyek | Monitoring & Dashboard |
| `dashboard.admin` / `dashboard.staff` | Dashboard Admin / Staff | Monitoring & Dashboard |

> **Catatan:** permission `keuangan.setujui` **sudah dihapus** dari katalog (sisa grant & izin basi sudah dibersihkan oleh seed). `ADMIN_SISTEM` = superuser, selalu lolos tanpa perlu grant.

### 2.2 Grant per role (dari `prisma/seed-permissions.ts`)

| Role | Permission penelitian/keuangan yang dimiliki |
|---|---|
| `KETUA_LPPM` | `proposal.lihat`, `lihat-detail`, `status`, `plotting`, `plotting-administrasi`, `lihat-review`, `export`, `verifikasi-administrasi` · `keuangan.lihat`, `keuangan.export` · `monitoring.proyek.lihat`, `dashboard.admin` |
| `STAFF_LPPM` | `proposal.lihat`, `lihat-detail`, `status`, `plotting`, `plotting-administrasi`, `lihat-review` · `keuangan.lihat` · `monitoring.proyek.lihat`, `dashboard.staff` |
| `DOSEN` | `proposal.lihat-detail`, `proposal.saya`, `proposal.lihat-review` · `pengabdian.lihat`, `pengabdian.milestone` |
| `REVIEWER` / `REVIEWER_EKSTERNAL` | `proposal.lihat`, `lihat-detail`, `status`, `review`, `lihat-review` |
| `REVIEWER_ADMINISTRASI` | `proposal.lihat`, `lihat-detail`, `verifikasi-administrasi` |
| `KEUANGAN` | `keuangan.lihat`, `keuangan.cairkan`, `keuangan.export` |
| `ADMIN_SISTEM` | superuser (semua) |

### 2.3 Matriks transisi status via `PATCH /proposals/:id/status` (`ROLE_STATUS_TRANSITIONS`)

| Role | Transisi yang diizinkan |
|---|---|
| `KETUA_LPPM` | `REVIEW_DONE` → `ACCEPTED` / `REJECTED` |
| `STAFF_LPPM` | **KOSONG** — semua perubahan status lewat aksi khusus (submit, verifikasi, plotting, evaluate) |
| `REVIEWER` / `REVIEWER_EKSTERNAL` | **KOSONG** (sejak review paralel) — status agregat turunan dari dua sisi; keputusan reviewer hanya lewat `PUT /:id/evaluate`. *Sebelumnya:* `ADMIN_VERIFIED` → `UNDER_REVIEW`, `UNDER_REVIEW` → `REVISION` — **dihapus** |
| Role lain | `403` — "Role Anda tidak memiliki izin untuk mengubah status proposal." |

Transisi tidak diizinkan → `400`. Validasi Zod (`updateProposalStatusSchema`) menerima semua status kecuali `DRAFT`/`SUBMITTED`, tapi matriks di atas yang menentukan.

---

## 3. Data Model

Sumber: `prisma/schema.prisma`. Kolom utama modul penelitian:

### 3.1 `proposals`

| Kelompok | Kolom |
|---|---|
| Identitas | `id`, `title` (5–255), `lead_researcher_id` → `users`, `faculty`, `instansi` |
| Keuangan | `funding_request_amount` (Int, ≥ 0, maks `2147483647`), `skema` (wajib, kanonis dari MasterReferensi), `sumber_pendanaan` |
| Dokumen | `proposal_file_path`, `rab_file_path` (keduanya **wajib saat submit**) |
| Tim | `dosen_terlibat`/`nidn_dosen_terlibat` (maks **5 dosen**), `nama_anggota`/`nim_anggota` (maks **5 mahasiswa**), `nama_ketua`/`nidn_ketua` |
| Naratif (wajib submit final) | `sumber_data_penelitian`, `detail_sumber_penelitian`, `tujuan_penelitian`, `metode_penelitian`, `abstrak` |
| Status | `status` (`ProposalStatus` — **agregat turunan** dari kedua sisi, lihat §4.1), `submitted_at`, `created_at`, `updated_at` |
| **Sisi keputusan (v1.1)** | `admin_side` (`AdminSide`: `PENDING`/`NEEDS_RESUBMIT`/`LOLOS`, default `PENDING`), `review_side` (`ReviewSide`: `PENDING`/`REVISION`/`APPROVED`/`REJECTED`, default `PENDING`) — **jangan diubah manual**; hanya endpoint sisi yang menulisnya |
| Penugasan verifikator | `admin_verifier_id` → `users?` (wajib diisi lewat tahap plotting; melekat lintas siklus revisi). Kolom `admin_claimed_at` masih ada nullable di schema untuk kompatibilitas mundur, tetapi **tidak dibaca maupun ditulis** kode aktif. |

Relasi: `reviews` (ProposalReviews), `reviewers` (ProposalReviewers), `pengabdianProject` (1:1), `adminVerifications` (riwayat).

> **Backfill (migrasi `20261213000000_review_paralel_blind`, idempoten):** sisi diturunkan dari riwayat keputusan terakhir — `LOLOS` → `admin_side=LOLOS`; `REVISI`/`TOLAK` setelah submit terakhir → `NEEDS_RESUBMIT`; `APPROVED` → `review_side=APPROVED` (bertahan lintas resubmit); `REJECTED` → `REJECTED`; `REVISION_*` basi → `PENDING`. **`status` baris legacy tidak disentuh** (mis. `REJECTED` hasil TOLAK lama tetap terminal).

### 3.2 `ProposalReviewers` (plotting)

`id`, `proposal_id`, `reviewer_id`, `created_at` — **`@@unique([proposal_id, reviewer_id])`**. Satu baris = 1 reviewer terplot; **tidak dihapus** saat keputusan REVISION_* (relasi bertahan sepanjang siklus).

### 3.3 `ProposalReviews` (penilaian)

| Kelompok | Kolom |
|---|---|
| Identitas | `proposal_id`, `reviewer_id`, `status` (ProposalStatus saat baris ditulis), `notes`, `created_at`, `completed_at` |
| Skor (0–100) | `score_perumusan`, `score_tinjauan`, `score_metode`, `score_anggaran`, `score_luaran`, `total_score` (terbobot, 1 desimal) |
| Catatan per point | `catatan_perumusan` … `catatan_luaran` |
| Catatan umum | `kekuatan_proposal`, `kelemahan_proposal`, `rekomendasi_akhir` |
| Keputusan | `decision` (`ReviewDecision?`), `revision_count`, `revision_deadline`, `last_revision_submitted_at` |

> Upsert per `(proposal_id, reviewer_id)` — review ulang **memperbarui** baris lama, bukan menambah.

### 3.4 `ProposalAdminVerifications` (riwayat verifikasi administrasi)

`proposal_id` (cascade), `verifier_id`, `decision` (`LOLOS`/`REVISI`/`TOLAK`/`TARIK_KEMBALI`), `catatan`, **`checklist` Json** — snapshot `[{ kode, label, checked }]` saat keputusan (bukti kelengkapan tetap terbaca walau master checklist berubah), `created_at`. Index: `[proposal_id, created_at DESC]`.

### 3.5 `PengabdianProjects` (proyek = objek pencairan)

Dibuat **otomatis saat proposal `ACCEPTED`**. Kolom terkait penelitian/pencairan:

| Kolom | Keterangan |
|---|---|
| `proposal_id` **unique** | 1 proposal = 1 proyek (guard idempoten) |
| `project_code` unique | Dibuat via `buildProjectCode(proposalId)` |
| `disbursement_status` | `StatusPencairanDana` — default `MENUNGGU_PERSETUJUAN` |
| `disbursement_approved_at/by` | Jejak persetujuan anggaran (diisi otomatis saat ACC) |
| `realized_amount`, `disbursed_at`, `disbursed_by`, `disbursement_note` | Input pencairan oleh `KEUANGAN` |
| `transfer_proof_path/url` | Bukti transfer di Supabase Storage (`lppm_documents/keuangan/pencairan/<projectId>/…`) |
| `status` (`PengabdianStatus`), `overall_progress`, `is_archived` | Status proyek pengabdian |

### 3.6 `PengabdianMilestones` (4 default saat ACC)

| # | Judul | `target_percentage` |
|---|---|---|
| 1 | Tanda Tangan Kontrak | 0 |
| 2 | Laporan Kemajuan 1 | 30 |
| 3 | Laporan Kemajuan 2 | 70 |
| 4 | Laporan Akhir | 100 |

### 3.7 Pendukung

- **`Notifications`** — notifikasi ke dosen (`lead_researcher_id`) di setiap transisi/keputusan/pencairan.
- **`MasterReferensi`** (jenis `CHECKLIST_ADMINISTRASI`) — master item checklist verifikasi administrasi; juga sumber nilai kanonis `skema`/`sumber_pendanaan`.
- **`roles` / `Permission` / `RolePermission`** — RBAC dinamis (68 izin), dibaca `requirePermission()` per request.

---

## 4. State Machine

### 4.1 `ProposalStatus` (10 nilai) — agregat dari dua sisi (v1.1)

`status` **bukan sumber kebenaran** — diturunkan `resolveProposalStatus({ adminSide, reviewSide, hasReviewer })` di setiap aksi sisi. Dua sisi bergerak independen:

```
admin_side :  PENDING ──V-04 REVISI/TOLAK──▶ NEEDS_RESUBMIT ──resubmit──▶ PENDING ──V-04 LOLOS──▶ LOLOS (final)
review_side:  PENDING ──R-04 REVISION_*───▶ REVISION ────────resubmit──▶ PENDING ──R-04 APPROVED──▶ APPROVED (final)
                                                      R-04 REJECTED ──▶ REJECTED (final)
```

Urutan aturan resolve (pertama cocok menang):

```
review_side = REJECTED                       → REJECTED ⛔
review_side = APPROVED                       → REVIEW_DONE   (langsung siap Ketua LPPM)
admin_side  = NEEDS_RESUBMIT                 → ADMIN_REVISION
review_side = REVISION                       → REVISION
admin_side  = LOLOS                          → UNDER_REVIEW (sudah terplot) / ADMIN_VERIFIED (belum)
selainnya                                    → SUBMITTED
```

Matriks lengkap `admin_side × review_side` → status:

| `admin_side` ＼ `review_side` | `PENDING` | `REVISION` | `APPROVED` | `REJECTED` |
|---|---|---|---|---|
| **`PENDING`** | `SUBMITTED` | `REVISION` | **`REVIEW_DONE`** *(langsung siap Ketua)* | **`REJECTED`** ⛔ |
| **`NEEDS_RESUBMIT`** | `ADMIN_REVISION` | `ADMIN_REVISION` | **`REVIEW_DONE`** *(siap Ketua; admin revisi paralel)* | **`REJECTED`** ⛔ |
| **`LOLOS`** | `UNDER_REVIEW` (terplot) / `ADMIN_VERIFIED` (belum) | `REVISION` | **`REVIEW_DONE`** | **`REJECTED`** ⛔ |

Resubmit (`PATCH /:id/submit` dan `PUT /:id` dengan `is_draft=false`) mengkonsumsi **hanya sisi yang menunggu dosen**: `NEEDS_RESUBMIT`→`PENDING`, `REVISION`→`PENDING`; `LOLOS`/`APPROVED` **tidak disentuh** (sisi final tidak dicek ulang). Selama non-terminal, dosen tetap dapat mengedit/submit ulang revisi administrasi meski status agregat sudah `REVIEW_DONE` (`canDosenEditOrSubmit`).

### 4.2 Tabel transisi lengkap

| # | Status awal | Aksi / trigger | Aktor | Status berikutnya |
|---|---|---|---|---|
| 1 | `DRAFT` | `POST /proposals` (`is_draft`) | Dosen | `DRAFT` |
| 2 | `DRAFT`/`REVISION`/`ADMIN_REVISION` | `PATCH /:id/submit` — konsumsi `NEEDS_RESUBMIT`/`REVISION` → `PENDING` | Dosen (pemilik) | hasil resolve — praktis `SUBMITTED` (atau `UNDER_REVIEW` bila admin sudah `LOLOS`) |
| 3 | `SUBMITTED`/`ADMIN_REVISION`/`REVISION` | Verifikasi `LOLOS` (checklist lengkap) → `admin_side=LOLOS` | REVIEWER_ADMINISTRASI | `REVIEW_DONE` (review `APPROVED`) / `UNDER_REVIEW` (terplot) / `ADMIN_VERIFIED` (belum) |
| 4 | `SUBMITTED`/`ADMIN_REVISION`/`REVISION` | Verifikasi `REVISI` (catatan wajib) → `admin_side=NEEDS_RESUBMIT` | REVIEWER_ADMINISTRASI | `ADMIN_REVISION` |
| 5 | `SUBMITTED`/`ADMIN_REVISION`/`REVISION` | Verifikasi `TOLAK` (alasan wajib) → `admin_side=NEEDS_RESUBMIT` — **bukan terminal** | REVIEWER_ADMINISTRASI | `ADMIN_REVISION` |
| 6 | `SUBMITTED`/`ADMIN_REVISION`/`REVISION`/`ADMIN_VERIFIED` | Plot manual/bulk/terpadu (reviewer ditugaskan) | STAFF_LPPM/KETUA_LPPM | hasil resolve — `UNDER_REVIEW` bila admin `LOLOS`, selainnya tetap |
| 7 | non-terminal | `PUT /:id/reviewer` (reassign) — `review_side` direset `PENDING`; **diblokir bila `APPROVED`/`REJECTED`** | STAFF_LPPM/KETUA_LPPM | hasil resolve (bisa berubah) |
| 8 | non-terminal + `admin_side=LOLOS` | `POST /:id/admin-verification/revoke` → `admin_side=PENDING` | **KETUA_LPPM** saja | hasil resolve — praktis `SUBMITTED`/`REVISION` (sisi review tidak disentuh) |
| 9 | non-terminal + `review_side=PENDING` | Review `APPROVED` → `review_side=APPROVED` | REVIEWER* | `REVIEW_DONE` bila admin `LOLOS`; selainnya status menunggu (`SUBMITTED`/`ADMIN_REVISION`) |
| 10 | non-terminal + `review_side=PENDING` | Review `REJECTED` → `review_side=REJECTED` | REVIEWER* | `REJECTED` ⛔ |
| 11 | non-terminal + `review_side=PENDING` | Review `REVISION_MINOR`/`REVISION_MAJOR` → `review_side=REVISION` | REVIEWER* | `REVISION` (atau `ADMIN_REVISION` bila admin `NEEDS_RESUBMIT`) |
| 12 | `REVISION`/`ADMIN_REVISION` | Resubmit (baris #2) | Dosen | sisi yang minta revisi kembali `PENDING` |
| 13 | `REVIEW_DONE` | `PATCH /:id/status` `ACCEPTED` | **KETUA_LPPM** | `ACCEPTED` ✅ + **proyek dibuat + anggaran `DISETUJUI`** |
| 14 | `REVIEW_DONE` | `PATCH /:id/status` `REJECTED` | **KETUA_LPPM** | `REJECTED` ⛔ |
| 15 | `DRAFT` | `DELETE /:id` | Dosen (pemilik) | *(record terhapus)* |
| — | *(semua)* | `PATCH /:id/status` oleh STAFF_LPPM/REVIEWER/REVIEWER_EKSTERNAL | — | **`400`** — daftar transisi kosong |
| — | `REVISION_PENDING` | *(tidak pernah ditulis endpoint mana pun)* | — | **status mati** |

> Guard sisi: evaluate final ditolak bila `review_side` sudah `APPROVED`/`REJECTED`/`REVISION`; verifikasi ditolak bila `admin_side=LOLOS`; reassign ditolak bila review final; revoke hanya bila `admin_side=LOLOS` + non-terminal.

### 4.3 `StatusPencairanDana` (anggaran proyek)

```
MENUNGGU_PERSETUJUAN ──(otomatis saat ACC ACCEPTED, transaksi sama)──▶ DISETUJUI ──(input Keuangan)──▶ TERCAIRKAN
        │                                                                 (edit ulang nominal tetap TERCAIRKAN)
        └── DITOLAK ← tidak pernah ditulis endpoint aktif saat ini (data legacy; tetap diguard di disburse)
```

| Transisi | Pelaku | Kapan |
|---|---|---|
| → `DISETUJUI` | Sistem (aksi Ketua LPPM) | Saat `PATCH /:id/status` → `ACCEPTED`: proyek baru dibuat langsung `DISETUJUI`; proyek lama masih `MENUNGGU_PERSETUJUAN` ikut di-set. **Tidak menimpa `TERCAIRKAN`/`DITOLAK`.** |
| → `TERCAIRKAN` | `KEUANGAN` (`PATCH /finances/projects/:id/disburse`) | Input nominal + (opsional) bukti transfer. Ditolak bila masih `MENUNGGU_PERSETUJUAN`/`DITOLAK` atau `realized > funding` |

**Tidak ada lagi langkah "Setujui Anggaran" terpisah** — endpoint approve lama sudah dihapus.

---

## 5. Daftar Endpoint Lengkap

Semua path di bawah ber-prefix **`/api`**. Kolom Permission = `requirePermission()`; ditambah `authMiddleware` di semua route. Route urut per file.

### 5.1 Verifikasi Administrasi — `src/proposals/proposal.routes.ts`

| # | Method | Endpoint | Permission | Catatan |
|---|---|---|---|---|
| 1 | GET | `/proposals/admin-verification/queue` | `proposal.verifikasi-administrasi` | Antrean proposal terplot ke user login (`admin_verifier_id = userId`); filter `?page&search&skema` |
| 2 | GET | `/proposals/admin-verification/checklist` | idem | Master checklist aktif dari MasterReferensi |
| 3 | GET | `/proposals/admin-verification/stats` | idem | Statistik antrean & keputusan milik user login (`antrean`, `revisi`, `lolos_hari_ini`, `total_lolos`) |
| 4 | GET | `/proposals/admin-verification/history` | idem | Riwayat keputusan; `?hanya_saya=true` |
| 5 | POST | `/proposals/:id/admin-verification` | idem | Keputusan `LOLOS`/`REVISI`/`TOLAK` + checklist + catatan; wajib `admin_verifier_id = userId`; **`TOLAK` → `NEEDS_RESUBMIT` (bukan terminal)**; guard sisi: `admin_side=LOLOS` → `409` |
| 6 | POST | `/proposals/:id/admin-verification/revoke` | idem + **role `KETUA_LPPM`** | Tarik kembali — hanya bila `admin_side=LOLOS` + **non-terminal** (dari `ADMIN_VERIFIED`/`UNDER_REVIEW`/`REVIEW_DONE`); sisi review tidak disentuh |

> **Dihapus (v1.2):** `POST /proposals/:id/admin-verification/claim` dan `DELETE /proposals/:id/admin-verification/claim` (klaim & lepas klaim mandiri dihapus; verifikator wajib ditugaskan melalui tahap plotting).

### 5.2 CRUD & Status — `src/proposals/proposal.routes.ts`

| # | Method | Endpoint | Permission | Catatan |
|---|---|---|---|---|
| 9 | POST | `/proposals` | `proposal.saya` | Multipart: `proposal_file` + `rab_file`; `is_draft` → `DRAFT`, selain itu langsung `SUBMITTED` |
| 10 | GET | `/proposals` | `proposal.lihat` | List **5/halaman** (fixed) + filter `?page&search&skema&tahun&status`; ringkasan review terbaru. **Buta identitas** bagi `REVIEWER*`: field identitas `null`, `?search` hanya judul/skema |
| 11 | GET | `/getAllProposals` | `proposal.lihat` | **Deprecated alias** (kompatibilitas) |
| 12 | GET | `/proposals/me` | `proposal.saya` | Proposal milik dosen |
| 13 | GET | `/proposals/assigned` | `proposal.review` | Antrean reviewer (yang terplot kepadanya). **Default tanpa `?status`** = side-based: `review_side ∈ {PENDING, REVISION}` + non-terminal. Blind untuk `REVIEWER*` |
| 14 | GET | `/proposals/:id` | `proposal.lihat-detail` | Detail + reviews + reviewers — **blind** untuk `REVIEWER*` |
| 15 | PUT | `/proposals/:id` | `proposal.saya` | Edit (upload ulang opsional) + validasi duplikat anggota tim |
| 16 | DELETE | `/proposals/:id` | `proposal.saya` | Hanya pemilik & status `DRAFT` (lain → `400`) |
| 17 | PATCH | `/proposals/:id/submit` | `proposal.saya` | `DRAFT`/`REVISION`/`ADMIN_REVISION` → `SUBMITTED`; wajib file + 4 field naratif |
| 18 | PATCH | `/proposals/:id/status` | `proposal.status` | Matriks per role — lihat §2.3; `ACCEPTED` memicu blok proyek + anggaran |

### 5.3 Plotting Reviewer & Verifikator — `src/proposals/proposal.routes.ts`

| # | Method | Endpoint | Permission | Catatan |
|---|---|---|---|---|
| 19 | POST | `/proposals/bulk-assign-reviewers` | `proposal.plotting` **+** `proposal.plotting-administrasi` | Massal: `reviewerId`/`adminVerifierId` opsional; respons `success[]`/`failed[]` |
| 20 | GET | `/proposals/:id/reviewer-candidates` | `proposal.plotting` | Kandidat reviewer (eligible/COI/bobot beban) + hasil plotting |
| 21 | POST | `/proposals/:id/reviewer` | `proposal.plotting` | Plot manual — **hanya bila belum terplot** (sudah → `409` → arahkan PUT) |
| 20 | POST | `/proposals/:id/plotting` | `proposal.plotting` **+** `proposal.plotting-administrasi` | **Plotting terpadu**: `reviewerId` dan/atau `adminVerifierId` (integer positif; tidak dapat `null`) dalam 1 transaksi |
| 21 | PUT | `/proposals/:id/admin-verifier` | `proposal.plotting-administrasi` | Set/ganti verifikator saja (non-terminal & `admin_side ≠ LOLOS`; tidak dapat `null`) |
| 24 | PUT | `/proposals/:id/reviewer` | `proposal.plotting` | Reassign (sudah terplot); COI tetap diblokir, lintas fakultas diizinkan |
| 25 | PUT | `/proposals/:id/evaluate` | `proposal.review` | Penilaian: draft (`is_draft:true`) atau final + `decision` |
| 26 | GET | `/proposals/:id/reviews` | `proposal.lihat-review` | Hasil review (untuk FE tab catatan reviewer) |

### 5.4 Keuangan — `src/finance/finance.routes.ts`

| # | Method | Endpoint | Permission | Catatan |
|---|---|---|---|---|
| 27 | GET | `/finances/summary` | `keuangan.lihat` | `total_anggaran_hibah`, `dana_terserap`, `sisa_anggaran`, hitung per status |
| 28 | GET | `/finances/export/excel` | `keuangan.export` | Maks 1000 baris (ExcelJS) |
| 29 | GET | `/finances/projects` | `keuangan.lihat` | Filter `?status&skema&tahun&search&page&limit` |
| 30 | GET | `/finances/projects/:id` | `keuangan.lihat` | Detail proyek + proposal + ketua peneliti |
| 31 | PATCH | `/finances/projects/:id/disburse` | `keuangan.cairkan` | Multipart `transfer_proof` (PDF/JPG/PNG, maks 5 MB) + `realized_amount`, `note` |

> **Endpoint yang sudah dihapus:** `PATCH /finances/projects/:id/approve` (satu kali approve — lihat §4.3).

### 5.5 Monitoring, Export & Dashboard (terkait)

| # | Method | Endpoint | Permission | Catatan |
|---|---|---|---|---|
| 32 | GET | `/monitoring/projects` | `monitoring.proyek.lihat` | Dashboard monitoring proyek (progres, milestone, `ON TRACK`/`DELAYED`/`COMPLETED`), 5 proyek/halaman |
| 33 | GET | `/monitoring/projects/:id` | `monitoring.proyek.lihat` | Detail monitoring |
| 34 | GET | `/proposals/export/excel` | `proposal.export` | Export daftar proposal |
| 35 | GET | `/dashboard/admin` | `dashboard.admin` | Agregat proposal (total, per status, per skema, tren) — filter `?tahun` |
| 36 | GET | `/dashboard/staff` | `dashboard.staff` | Fokus proposal: antrean perlu verifikasi, statistik, terbaru |
| 37 | POST | `/pengabdian/proposals/:proposalId/project` | `pengabdian.kelola` | Buat proyek manual (override; otomatisnya jalan di `ACCEPTED`) |
| 38 | GET | `/pengabdian/proposals/:proposalId/project` | `pengabdian.lihat` | Baca proyek per proposal |

**Total: 36 endpoint** — 24 inti proposal, 5 keuangan, 2 monitoring, 1 export, 2 dashboard, 2 proyek-terkait.

---

## 6. Alur End-to-End

Ringkasan satu baris per tahap (detail diagram, swimlane, dan percabangan: **`docs/prd-swimlane-modul-penelitian.md`**):

```
Dosen (P-01…P-04) → Submit
  → Staff/Ketua LPPM (T-01…T-05): plotting wajib (verifikator &/atau reviewer)
  → Paralel:
      • Reviewer Administrasi (V-01/V-04): checklist → LOLOS/REVISI/TOLAK
      • Reviewer (R-01…R-04): skor 5 aspek terbobot → APPROVED (langsung REVIEW_DONE) / REJECTED / REVISION_*
  → Ketua LPPM (K-01/K-02): ACCEPTED (anggaran DISETUJUI + proyek otomatis; terminal) / REJECTED
  → Keuangan (F-01/F-02): input pencairan → TERCAIRKAN → ringkasan + notifikasi dosen (F-03/S-02)
```

Fakta kunci yang berlaku untuk gambar apa pun:

1. **2 panah `REJECTED`** dari `R-04`, `K-02` — semuanya terminal. **`V-04 TOLAK` bukan terminal** (v1.1): menulis `NEEDS_RESUBMIT` → `ADMIN_REVISION`, kembali ke Dosen.
2. **`K-03` bukan node** — hanya rujukan silang ke efek `S-01` (proyek + `DISETUJUI`).
3. **Review paralel:** reviewer boleh menilai sebelum administrasi `LOLOS` (`review_side=PENDING` + non-terminal); `APPROVED` menunggu administrasi → `REVIEW_DONE` otomatis saat `LOLOS`.
4. **Jalur revisi ilmiah:** resubmit dengan admin sudah `LOLOS` → **langsung `UNDER_REVIEW`** tanpa verifikasi ulang (sisi final tidak dicek ulang); bila admin belum final → lewat `V-01`/`V-04` dulu. `V-04 LOLOS` + reviewer terplot tetap mendorong `UNDER_REVIEW` otomatis dalam transaksi yang sama.
5. **Akhir alur bercabang:** `F-02` → `F-03` (L7, ringkasan + notifikasi) **dan** Dosen (penerima dana) — dua-duanya ke simpul "Selesai" netral.

---

## 7. Aturan Bisnis Kunci

### 7.1 Pengajuan & Submit (Dosen)

- `POST /proposals`: non-draft **wajib** kedua file (dicek **sebelum** upload — tidak ada file yatim); draft bebas file. Gagal validasi → file terupload dibersihkan (`withUploadedFileCleanup`).
- `PATCH /:id/submit`: hanya dari `DRAFT`/`REVISION`/`ADMIN_REVISION`; **hanya pemilik** (`lead_researcher_id`); wajib `proposal_file` + `rab_file` + ke-4 field naratif (`detail_sumber_penelitian`, `tujuan_penelitian`, `metode_penelitian`, `abstrak`). **Review paralel:** resubmit mengkonsumsi `admin_side NEEDS_RESUBMIT → PENDING` dan `review_side REVISION → PENDING` — sisi final (`LOLOS`/`APPROVED`) **tidak disentuh**; status diturunkan resolve.
- Validasi tim (Zod `createProposalSchema`/`editProposalSchema`): maks **5 dosen** & **5 mahasiswa**; jumlah NIDN/NIM = jumlah nama; **tanpa duplikat** nama/NIDN/NIM; ketua tidak boleh dobel jadi anggota. Judul 5–255; `funding_request_amount` 0–`2147483647`.
- `skema` & `sumber_pendanaan` = nilai kanonis dari **MasterReferensi** (divalidasi saat tulis; filter list juga di-resolve ke nama kanonis).

### 7.2 Verifikasi Administrasi (REVIEWER_ADMINISTRASI)

- Antrean = **guard sisi + plotting wajib** `adminQueueWhere` (v1.2): `admin_verifier_id = userId`, `admin_side ∈ {PENDING, NEEDS_RESUBMIT}`, + status non-terminal (`∉ {DRAFT, ACCEPTED, REJECTED}`). Proposal yang belum di-plot (`admin_verifier_id = null`) tidak masuk antrean; `admin_side=LOLOS` → `409` "tidak perlu diperiksa ulang".
- **Otorisasi penugasan:** hanya `admin_verifier_id` yang di-plot yang boleh memverifikasi (`null` → `409`, milik orang lain → `403`). Tidak ada klaim mandiri (`POST/DELETE .../claim` dihapus).
- **Keputusan (`POST /:id/admin-verification`):**
  - `LOLOS` → **semua** item checklist wajib centang (ada yang kosong → `400`); `admin_side=LOLOS`; status = resolve → `REVIEW_DONE` (review `APPROVED`) / `UNDER_REVIEW` (terplot) / `ADMIN_VERIFIED` (belum).
  - `REVISI` → `catatan` wajib; `admin_side=NEEDS_RESUBMIT` → status `ADMIN_REVISION` (atau tetap `REVIEW_DONE` bila `review_side=APPROVED`).
  - `TOLAK` → alasan wajib; `admin_side=NEEDS_RESUBMIT` → status `ADMIN_REVISION` (atau tetap `REVIEW_DONE` bila `review_side=APPROVED`) — **bukan terminal**; pesan notifikasi *"Proposal Ditolak (Administrasi)"* menjelaskan proposal dikembalikan untuk diperbaiki.
  - Selalu: snapshot checklist + baris riwayat ditulis, **penugasan verifikator tetap melekat** (yang sama memeriksa ulang), notifikasi ke dosen, audit `VERIFY_ADMIN`.
- **Revoke (Ketua LPPM saja):** hanya bila `admin_side=LOLOS` + **non-terminal** (dari `ADMIN_VERIFIED`/`UNDER_REVIEW`/`REVIEW_DONE`) → `admin_side=PENDING`, status resolve, riwayat `TARIK_KEMBALI`, notifikasi dosen — **sisi review tidak disentuh**.

### 7.3 Plotting (STAFF_LPPM / KETUA_LPPM)

- **Status yang boleh diplot** (`PLOTTING_STATUSES`): `SUBMITTED`, `ADMIN_REVISION`, `REVISION`, `ADMIN_VERIFIED` — **plot lebih awal diizinkan** (penugasan menunggu lolos verifikasi) dan saat revisi ilmiah (`REVISION`). Selain itu → `409` dengan pesan: *"Plotting hanya bisa dilakukan untuk proposal berstatus SUBMITTED, ADMIN_REVISION, REVISION, atau ADMIN_VERIFIED."*
- **Gate berurutan:** status diturunkan `resolveProposalStatus` — `UNDER_REVIEW` **hanya bila `admin_side` sudah `LOLOS`** (bila belum: relasi tersimpan, **status tetap**, notifikasi dosen *"sedang ditinjau"* **belum** dikirim — `V-04 LOLOS` akan mendorongnya otomatis). Plot saat admin `LOLOS` + review `APPROVED` → `REVIEW_DONE` (praktis tidak terjadi — status itu sudah keluar dari `PLOTTING_STATUSES`).
- Urutan cek `POST /:id/reviewer`: **(1) sudah terplot? → `409`** (didahulukan, arahkan ke PUT) → **(2) status di `PLOTTING_STATUSES`? → `409`** → reviewer valid/aktif/role `REVIEWER*`? → `404` → COI ketua? → `409` → COI anggota tim? → `409` → (di transaksi: cek ulang terplot, buat relasi, set status resolve, notifikasi).
- **Plotting terpadu** (`POST /:id/plotting`): `reviewerId` dan/atau `adminVerifierId` (integer positif) dalam **satu transaksi**; minimal satu terisi (`400`); tidak dapat di-set `null`.
- **Bulk** (`POST /bulk-assign-reviewers`): reviewer divalidasi **sekali di awal** (invalid → seluruh request `404`); per proposal: sudah terplot / status ∉ `PLOTTING_STATUSES` → **skip ke `failed[]`**; COI diperiksa per proposal; notifikasi dosen hanya untuk yang statusnya jadi `UNDER_REVIEW`.
- **Reassign** (`PUT /:id/reviewer`): untuk proposal **sudah terplot**; **diblokir bila `review_side ∈ {APPROVED, REJECTED}`** (keputusan final tidak bisa disiasati ganti reviewer); COI tetap diblokir; **lintas fakultas diizinkan**; **`review_side` direset `PENDING`** (reviewer baru menilai ulang) + status diturunkan ulang resolve; tanpa notifikasi.
- **Verifikator** (`PUT /:id/admin-verifier`): role `REVIEWER_ADMINISTRASI`, aktif; COI diblokir; berlaku selama non-terminal dan `admin_side ≠ LOLOS` (tidak dapat di-set `null`).

### 7.4 Review Ilmiah (REVIEWER / REVIEWER_EKSTERNAL)

- Hanya pemilik baris `ProposalReviewers` boleh menilai (bukan → `403`).
- **Buta identitas:** daftar & detail yang diterima reviewer internal ter-masking (`maskProposalForBlind`: identitas ketua/anggota/fakultas/instansi/`lead_researcher_id` + `user.name/email/nidn_nip` → `null`); `?search` hanya judul/skema. `REVIEWER_ADMINISTRASI` tidak terdampak.
- **Antrean default (`GET /assigned` tanpa `?status`):** `review_side ∈ {PENDING, REVISION}` + non-terminal — mencakup proposal yang masih berjalan di sisi administrasi (paralel).
- **Draft** (`is_draft:true`): boleh selama belum final (guard sisi `APPROVED`/`REJECTED`); upsert baris sendiri; `total_score` dihitung bila ke-5 skor terisi.
- **Final** (`is_draft:false`): **hanya saat `review_side = PENDING`** — `APPROVED` → `400` "menunggu keputusan akhir Ketua"; `REJECTED`/status terminal → `400` "keputusan final"; `REVISION` → `400` "menunggu perbaikan dosen — nilai ulang setelah resubmit". Inilah pengganti guard berbasis `UNDER_REVIEW` lama.
- **Skor terbobot 0–100** (1 desimal): perumusan **20%** + tinjauan **20%** + metode **25%** + anggaran **15%** + luaran **20%** — sama dengan form FE.
- **`decision` → `review_side` + status resolve:** `APPROVED` → `review_side=APPROVED` → **`REVIEW_DONE` langsung** (siap diputus Ketua LPPM tanpa menunggu administrasi `LOLOS`) · `REJECTED` → `review_side=REJECTED` → `REJECTED` (final reviewer) · `REVISION_MINOR/MAJOR` → `review_side=REVISION` → `REVISION` (atau `ADMIN_REVISION` bila admin `NEEDS_RESUBMIT`).
- `kekuatan_proposal`/`kelemahan_proposal`/`rekomendasi_akhir` **wajib** saat final; `revision_deadline` opsional (ISO datetime).
- Notifikasi dosen: "Review Selesai — Menunggu Keputusan" / "Proposal Ditolak" / "Proposal Perlu Revisi".

### 7.5 Keputusan Akhir & Pencairan

- **`ACCEPTED` (Ketua LPPM, dari `REVIEW_DONE`) — satu transaksi:**
  1. `approveFunding` = `disbursement_status=DISETUJUI` + `disbursement_approved_at=now` + `disbursement_approved_by=userId`.
  2. Proyek belum ada → **buat `PengabdianProject`** (dengan `approveFunding`) + **4 milestone default**.
  3. Proyek ada tapi masih `MENUNGGU_PERSETUJUAN` → ikut di-set `approveFunding`.
  4. Proyek ada dan sudah `TERCAIRKAN`/`DITOLAK` → **tidak disentuh** (tidak menimpa).
  5. Notifikasi dosen "Proposal Diterima 🎉".
- **Pencairan (`PATCH /finances/projects/:id/disburse`, KEUANGAN):**
  - Ditolak (`400`) bila masih `MENUNGGU_PERSETUJUAN` (*"Anggaran proyek belum disetujui Ketua LPPM…"*) atau `DITOLAK`.
  - `realized_amount` ≤ `funding_request_amount` (selain itu `400`).
  - Selalu → `TERCAIRKAN` (edit nominal ulang = update, bukan transisi baru); **notifikasi dosen hanya saat pencairan pertama**; bukti transfer lama dihapus setelah baru tersimpan (best-effort); gagal transaksi → file baru dibuang.
- **`REJECTED`** → terminal; tidak ada proyek.

### 7.6 Umum

- **Notifikasi** selalu ke `lead_researcher_id` (dosen pemilik) — bukan ke anggota tim.
- **Audit:** middleware `auditMiddleware` menandai semua `/proposals/*` sebagai modul **`Penelitian`**; keputusan verifikasi & revoke juga dicatat eksplisit (`VERIFY_ADMIN`, `REVOKE`).
- **Swagger:** tag `Proposal`, `Finance`, `Monitoring`, `Dashboard` — contoh request/response bisa dicoba langsung di `GET /docs`.

---

## 8. Integrasi Lintas Modul

| Modul | Titik temu dengan penelitian |
|---|---|
| **Pengabdian** | `PengabdianProject` **dibuat otomatis** saat `ACCEPTED` (+ 4 milestone). Endpoint manual: `POST /pengabdian/proposals/:id/project` (override) & `GET` per proyek. Proyek juga bisa dibuat/diubah terpisah oleh `pengabdian.kelola`. |
| **Keuangan** | Membaca proyek + `funding_request_amount` dari proposal; `dana_terserap` = Σ `realized_amount` proyek `TERCAIRKAN`; `total_anggaran_hibah` = Σ dana diajukan proposal yang **punya proyek**. |
| **Monitoring** | `GET /monitoring/projects` — progres milestone proyek hasil ACC (status aktif: `PENDING`/`SEDANG_BERJALAN`). |
| **Dashboard** | `/dashboard/admin` & `/dashboard/staff` mengagregasi data `proposals` (per status/skema/tahun, antrean verifikasi, proposal terbaru). |
| **Export** | `/proposals/export/excel` (daftar proposal) & `/finances/export/excel` (rekap keuangan). |
| **Users/Roles** | Seluruh akses lewat `role_permissions` dinamis; `ADMIN_SISTEM` superuser; CRUD role via API (`role.kelola`). |
| **Master Referensi** | Skema/sumber pendanaan (kanonisasi) + master checklist administrasi (`CHECKLIST_ADMINISTRASI`). |
| **Notifikasi** | Tabel `Notifications` — dipakai semua transisi proposal, keputusan verifikasi, review, ACC, dan pencairan. |

---

## 9. Temuan & Catatan (Known Issues)

| # | Temuan | Dampak | Status |
|---|---|---|---|
| 1 | **Error handler upload 4-arg menelan error lain** — `handleProposalUploadError` (`src/config/storage.ts`) & `handleFinanceUploadError` (`src/finance/finance.upload.ts`) ber-signature `(err, req, res, next)` sehingga Express memakainya sebagai *error handler* di rantai route. **Semua** `HttpError` yang terjadi di route tersebut (termasuk **`403` penolakan permission** dari `requirePermission`) tertangkap dan dijawab **HTTP 400** dengan `message` aslinya. Contoh terverifikasi: `PATCH /finances/projects/:id/disburse` oleh role tanpa `keuangan.cairkan` → **400**, bukan 403. | Klien/FE membaca kode status salah (400 vs 403). Isi pesan tetap benar. | **Anomali lama, bukan regresi** — route GET tanpa upload error handler tetap `403` normal (mis. `GET /proposals/me`). Perlu keputusan: pisahkan error handler upload dari rantai permission. |
| 2 | **`GET /getAllProposals`** masih terdaftar sebagai alias deprecated `GET /proposals`. | Duplikasi dokumentasi Swagger/FE bisa salah pakai path. | Disengaja (kompatibilitas) — dapat dihapus setelah FE tidak memakai. |
| 3 | **`StatusPencairanDana.DITOLAK` tidak pernah ditulis** oleh endpoint mana pun saat ini (tidak ada "tolak anggaran"); hanya dibaca sebagai guard di `disburse`. Data legacy mungkin masih berisi nilai ini. | UI boleh menampilkan status yang tak bisa dicapai lewat alur baru. | Desain saat ini — bila fitur "tolak anggaran" dibutuhkan, harus ditambahkan endpoint/aksi baru. |
| 4 | **`ProposalStatus.REVISION_PENDING`** mati — tidak pernah ditulis. | Tidak ada dampak; jangan digambar di diagram. | Dokumentasikan sebagai status mati. |
| 5 | **`PATCH /:id/status` menerima `REVISION_PENDING` di lapisan Zod** (enum hanya mengecualikan `DRAFT`/`SUBMITTED`) — namun matriks `ROLE_STATUS_TRANSITIONS` memblokirnya di lapisan service. | Tidak bisa disalahkan dari luar (tetap `400`). | Aman; catatan saja bila ingin memperketat Zod. |
| 6 | **Notifikasi hanya ke ketua peneliti** — anggota tim/dosen ko-peneliti tidak menerima notifikasi transisi. | Keterbatasan produk, bukan bug. | Sesuai desain saat ini. |

---

*Dokumen ini dihasilkan dari pembacaan langsung kode pada basis `b4a0839` (branch `feat/review-paralel-blind`, PR #91). Bila kode berubah (branch baru di-merge), perbarui bagian §4, §5, dan §9 terlebih dahulu.*
