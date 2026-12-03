import swaggerJSDoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Sistem Informasi LPPM API",
      version: "1.0.0",
      description:
        "REST API untuk Sistem Informasi LPPM (SIP3M). Dokumentasi ini mencakup autentikasi (register, login, OAuth Google), RBAC (Role-Based Access Control), manajemen user, profil dosen, manajemen proposal penelitian (CRUD, submit, review, status workflow), dan notifikasi.",
    },
    servers: [
      {
        url: "https://sip3m-be.vercel.app/api",
        description: "Production server",
      },
      {
        url: "http://localhost:3000/api",
        description: "Local development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "number", example: 1 },
            name: { type: "string", example: "Dosen A" },
            email: { type: "string", example: "dosen@kampus.ac.id" },
            nidn: { type: ["string", "null"], example: "012345678" },
            fakultas: {
              type: ["object", "null"],
              properties: {
                id: { type: "number", example: 1 },
                nama: { type: "string", example: "Fakultas Teknik" },
              },
              example: { id: 1, nama: "Fakultas Teknik" },
            },
            program_studi: {
              type: ["object", "null"],
              properties: {
                id: { type: "number", example: 4 },
                nama: { type: "string", example: "S1 Teknik Informatika" },
              },
              example: { id: 4, nama: "S1 Teknik Informatika" },
            },
            is_active: { type: "boolean", example: true },
            roles: {
              type: "object",
              properties: {
                id: { type: "number", example: 3 },
                roles: { type: "string", example: "DOSEN" },
              },
            },
          },
        },
        Proposal: {
          type: "object",
          properties: {
            id: { type: "number", example: 1 },
            title: { type: "string", example: "Penelitian AI untuk Pertanian" },
            lead_researcher_id: { type: "number", example: 3 },
            faculty: { type: ["string", "null"], example: "Teknik" },
            skema: {
              type: ["string", "null"],
              example: "Penelitian Pengembangan",
              description: "Nama kanonis dari MasterReferensi (GET /referensi/SKEMA).",
            },
            sumber_data_penelitian: {
              type: ["string", "null"],
              example: "Survei lapangan dan data BPS",
            },
            detail_sumber_penelitian: {
              type: ["string", "null"],
              example:
                "Data dikumpulkan melalui survei lapangan kepada 120 petani serta data sekunder dari BPS Kabupaten Cirebon.",
              description: "Maks 2000 karakter. Wajib diisi saat submit final.",
            },
            tujuan_penelitian: {
              type: ["string", "null"],
              example:
                "Mengembangkan model deteksi hama yang akurat dan mudah diakses petani.",
              description: "Maks 2000 karakter. Wajib diisi saat submit final.",
            },
            metode_penelitian: {
              type: ["string", "null"],
              example:
                "Penelitian kuantitatif dengan pendekatan CNN dan validasi lapangan.",
              description: "Maks 2000 karakter. Wajib diisi saat submit final.",
            },
            abstrak: {
              type: ["string", "null"],
              example:
                "Penelitian ini mengembangkan deteksi hama padi menggunakan deep learning...",
              description: "Maks 2000 karakter. Wajib diisi saat submit final.",
            },
            sumber_pendanaan: {
              type: ["string", "null"],
              example: "Internal Kampus",
              description: "Nama kanonis dari MasterReferensi (GET /referensi/SUMBER_PENDANAAN).",
            },
            instansi: {
              type: ["string", "null"],
              example: "Kementerian Pertanian",
            },
            dosen_terlibat: {
              type: ["string", "null"],
              example: "Dr. Budi, Dr. Sari",
              description: "Daftar dosen terlibat, dipisah koma/semicolon/baris baru. Maks 5 dosen (ketua tidak hitung).",
            },
            nidn_dosen_terlibat: {
              type: ["string", "null"],
              example: "0123456789, 9876543210",
              description: "Daftar NIDN dosen terlibat, urut sesuai nama. Maks 5, jumlah harus sama dengan dosen_terlibat jika keduanya diisi.",
            },
            nama_anggota: {
              type: ["string", "null"],
              example: "Andi, Bunga",
              description: "Daftar nama anggota mahasiswa, dipisah koma/semicolon/baris baru. Maks 5 mahasiswa.",
            },
            nim_anggota: {
              type: ["string", "null"],
              example: "2020123456, 2020123457",
              description: "Daftar NIM anggota mahasiswa, urut sesuai nama. Maks 5, jumlah harus sama dengan nama_anggota jika keduanya diisi.",
            },
            nama_ketua: {
              type: ["string", "null"],
              example: "Dr. Budi Santoso",
              description: "Nama Ketua Peneliti — diambil dari baris Peran = Ketua Peneliti di tabel Tim (Opsi B). Fallback ke user.name jika null (data lama).",
            },
            nidn_ketua: {
              type: ["string", "null"],
              example: "0123456789",
              description: "NIDN Ketua Peneliti.",
            },
            funding_request_amount: {
              type: ["number", "null"],
              example: 15000000,
            },
            status: {
              type: "string",
              enum: [
                "DRAFT",
                "SUBMITTED",
                "ADMIN_VERIFIED",
                "UNDER_REVIEW",
                "REVISION",
                "REVIEW_DONE",
                "ACCEPTED",
                "REJECTED",
              ],
              example: "SUBMITTED",
            },
            proposal_file_path: {
              type: ["string", "null"],
              example:
                "https://storage.example.com/proposals/3_1234567890_proposal.pdf",
            },
            rab_file_path: {
              type: ["string", "null"],
              example: "https://storage.example.com/rabs/3_1234567890_rab.pdf",
            },
            submitted_at: {
              type: ["string", "null"],
              format: "date-time",
              example: "2026-03-07T10:00:00.000Z",
            },
            created_at: {
              type: "string",
              format: "date-time",
              example: "2026-03-07T09:00:00.000Z",
            },
            updated_at: {
              type: "string",
              format: "date-time",
              example: "2026-03-07T10:00:00.000Z",
            },
          },
        },
        Notification: {
          type: "object",
          properties: {
            id: { type: "number", example: 1 },
            user_id: { type: "number", example: 3 },
            title: {
              type: "string",
              example: "Proposal Terverifikasi",
            },
            message: {
              type: "string",
              example:
                'Proposal "Penelitian AI" telah diverifikasi oleh Ketua LPPM.',
            },
            is_read: { type: "boolean", example: false },
            created_at: {
              type: "string",
              format: "date-time",
              example: "2026-03-08T10:00:00.000Z",
            },
          },
        },
        ProposalReview: {
          type: "object",
          properties: {
            id: { type: "number", example: 1 },
            proposal_id: { type: "number", example: 1 },
            reviewer_id: { type: "number", example: 5 },
            status: {
              type: "string",
              enum: [
                "ADMIN_VERIFIED",
                "UNDER_REVIEW",
                "REVISION",
                "REVIEW_DONE",
                "ACCEPTED",
                "REJECTED",
              ],
              example: "REVIEW_DONE",
            },
            notes: {
              type: ["string", "null"],
              example: "Proposal sudah memenuhi semua kriteria.",
            },
            score_perumusan: {
              type: ["number", "null"],
              example: 85,
              description: "Skor aspek perumusan masalah (0-100).",
            },
            score_tinjauan: {
              type: ["number", "null"],
              example: 80,
              description: "Skor aspek tinjauan pustaka (0-100).",
            },
            score_metode: {
              type: ["number", "null"],
              example: 88,
              description: "Skor aspek metode penelitian/pengabdian (0-100).",
            },
            score_anggaran: {
              type: ["number", "null"],
              example: 82,
              description: "Skor aspek anggaran (0-100).",
            },
            score_luaran: {
              type: ["number", "null"],
              example: 90,
              description: "Skor aspek luaran (0-100).",
            },
            total_score: {
              type: ["number", "null"],
              example: 425,
              description:
                "Total skor dari seluruh komponen penilaian (penjumlahan).",
            },
            kekuatan_proposal: {
              type: ["string", "null"],
              example:
                "Topik relevan, rumusan jelas, dan metode cukup kuat untuk menjawab tujuan.",
            },
            kelemahan_proposal: {
              type: ["string", "null"],
              example:
                "Rencana mitigasi risiko masih perlu dirinci lebih operasional.",
            },
            rekomendasi_akhir: {
              type: ["string", "null"],
              maxLength: 50,
              example:
                "Layak didanai dengan revisi minor pada bagian metodologi.",
            },
            created_at: {
              type: "string",
              format: "date-time",
              example: "2026-03-08T11:00:00.000Z",
            },
            reviewer: {
              type: "object",
              properties: {
                id: { type: "number", example: 5 },
                name: { type: "string", example: "Reviewer A" },
                email: {
                  type: "string",
                  example: "reviewer@kampus.ac.id",
                },
              },
            },
          },
        },
        PengabdianProject: {
          type: "object",
          properties: {
            id: { type: "number", example: 1 },
            proposal_id: { type: "number", example: 12 },
            project_code: { type: ["string", "null"], example: "PENG-2026-12" },
            title: {
              type: ["string", "null"],
              example: "Analisis Dampak Lingkungan Limbah Pabrik Gula",
            },
            summary: {
              type: ["string", "null"],
              example:
                "Fokus pada mitigasi pencemaran sungai melalui kajian lapangan dan intervensi komunitas.",
            },
            start_date: {
              type: ["string", "null"],
              format: "date-time",
              example: "2026-04-01T00:00:00.000Z",
            },
            end_date: {
              type: ["string", "null"],
              format: "date-time",
              example: "2026-11-30T00:00:00.000Z",
            },
            overall_progress: { type: "number", example: 75 },
            status: {
              type: "string",
              enum: ["PENDING", "SEDANG_BERJALAN", "SELESAI"],
              example: "SEDANG_BERJALAN",
            },
            is_archived: { type: "boolean", example: false },
            created_at: {
              type: "string",
              format: "date-time",
              example: "2026-03-21T10:20:00.000Z",
            },
            updated_at: {
              type: "string",
              format: "date-time",
              example: "2026-03-22T12:00:00.000Z",
            },
            proposal: {
              type: "object",
              properties: {
                id: { type: "number", example: 12 },
                title: {
                  type: "string",
                  example: "Analisis Dampak Lingkungan Limbah Pabrik Gula",
                },
                status: {
                  type: "string",
                  enum: [
                    "DRAFT",
                    "SUBMITTED",
                    "ADMIN_VERIFIED",
                    "UNDER_REVIEW",
                    "REVISION",
                    "REVIEW_DONE",
                    "ACCEPTED",
                    "REJECTED",
                  ],
                  example: "ACCEPTED",
                },
                lead_researcher_id: { type: "number", example: 3 },
                created_at: {
                  type: ["string", "null"],
                  format: "date-time",
                  example: "2026-03-15T09:00:00.000Z",
                },
                updated_at: {
                  type: ["string", "null"],
                  format: "date-time",
                  example: "2026-03-20T08:30:00.000Z",
                },
              },
            },
          },
        },
        PengabdianDocumentUploader: {
          type: "object",
          properties: {
            id: { type: "number", example: 3 },
            name: { type: "string", example: "Dr. Budi Santoso" },
            email: {
              type: "string",
              format: "email",
              example: "budi@kampus.ac.id",
            },
          },
        },
        PengabdianDocument: {
          type: "object",
          properties: {
            id: { type: "number", example: 10 },
            project_id: { type: "number", example: 1 },
            milestone_id: { type: ["number", "null"], example: null },
            title: {
              type: ["string", "null"],
              example: "Laporan Kemajuan Tahap 1.pdf",
            },
            file_path: {
              type: "string",
              example:
                "pengabdian/1/1711234567890-Laporan_Kemajuan_Tahap_1.pdf",
            },
            public_url: {
              type: ["string", "null"],
              description:
                "URL publik file di Supabase Storage (dipakai tombol 'Lihat').",
              example:
                "https://<supabase>/storage/v1/object/public/lppm_documents/pengabdian/1/1711234567890-Laporan_Kemajuan_Tahap_1.pdf",
            },
            file_size: { type: ["number", "null"], example: 2456780 },
            mime_type: {
              type: ["string", "null"],
              example: "application/pdf",
            },
            document_type: {
              type: "string",
              enum: [
                "DOKUMEN_KONTRAK",
                "LAPORAN_KEMAJUAN_1",
                "LAPORAN_KEMAJUAN_2",
                "LAPORAN_AKHIR",
                "LOGBOOK_KEGIATAN",
                "BUKTI_PENGGUNAAN_ANGGARAN",
                "LAINNYA",
              ],
              example: "LAPORAN_KEMAJUAN_1",
            },
            verification_status: {
              type: "string",
              enum: ["DRAFT", "PENDING", "APPROVED", "REJECTED"],
              example: "PENDING",
            },
            verification_notes: {
              type: ["string", "null"],
              example: "Dokumen sudah sesuai format pelaporan.",
            },
            uploaded_at: {
              type: "string",
              format: "date-time",
              example: "2026-03-23T09:12:00.000Z",
            },
            uploader: {
              $ref: "#/components/schemas/PengabdianDocumentUploader",
            },
          },
        },
        PengabdianMilestone: {
          type: "object",
          properties: {
            id: { type: "number", example: 1 },
            project_id: { type: "number", example: 1 },
            sequence: { type: "number", example: 2 },
            title: { type: "string", example: "Laporan Kemajuan 1" },
            target_percentage: { type: "number", example: 30 },
            status: {
              type: "string",
              enum: ["PENDING", "ONGOING", "COMPLETED"],
              example: "COMPLETED",
              description:
                "PENDING = belum dimulai, ONGOING = dokumen sudah diupload sebagai draft, COMPLETED = dokumen final sudah disubmit.",
            },
          },
        },
        PengabdianProjectWithMilestones: {
          type: "object",
          description:
            "Data proyek pengabdian beserta daftar milestones yang sudah diurutkan dari sequence terendah ke tertinggi (untuk timeline kiri ke kanan).",
          properties: {
            id: { type: "number", example: 1 },
            proposal_id: { type: "number", example: 12 },
            project_code: { type: ["string", "null"], example: "PENG-2026-12" },
            title: {
              type: ["string", "null"],
              example: "Analisis Dampak Lingkungan Limbah Pabrik Gula",
            },
            summary: {
              type: ["string", "null"],
              example: "Fokus pada mitigasi pencemaran sungai.",
            },
            start_date: {
              type: ["string", "null"],
              format: "date-time",
              example: "2026-04-01T00:00:00.000Z",
            },
            end_date: {
              type: ["string", "null"],
              format: "date-time",
              example: "2026-11-30T00:00:00.000Z",
            },
            overall_progress: {
              type: "number",
              example: 30,
              description:
                "Persentase kemajuan proyek. Diperbarui otomatis ke target_percentage milestone yang baru saja diselesaikan.",
            },
            status: {
              type: "string",
              enum: ["PENDING", "SEDANG_BERJALAN", "SELESAI"],
              example: "SEDANG_BERJALAN",
            },
            is_archived: { type: "boolean", example: false },
            realized_amount: { type: ["number", "null"], example: 5000000 },
            created_at: {
              type: "string",
              format: "date-time",
              example: "2026-03-21T10:20:00.000Z",
            },
            updated_at: {
              type: "string",
              format: "date-time",
              example: "2026-03-22T12:00:00.000Z",
            },
            proposal: {
              type: "object",
              properties: {
                id: { type: "number", example: 12 },
                lead_researcher_id: { type: "number", example: 3 },
              },
            },
            milestones: {
              type: "array",
              description:
                "Milestone diurutkan berdasarkan sequence ASC. Frontend merender dari kiri (sequence 1) ke kanan (sequence 4).",
              items: { $ref: "#/components/schemas/PengabdianMilestone" },
              example: [
                {
                  id: 1,
                  sequence: 1,
                  title: "Tanda Tangan Kontrak",
                  target_percentage: 0,
                  status: "COMPLETED",
                },
                {
                  id: 2,
                  sequence: 2,
                  title: "Laporan Kemajuan 1",
                  target_percentage: 30,
                  status: "ONGOING",
                },
                {
                  id: 3,
                  sequence: 3,
                  title: "Laporan Kemajuan 3",
                  target_percentage: 70,
                  status: "PENDING",
                },
                {
                  id: 4,
                  sequence: 4,
                  title: "Laporan Akhir",
                  target_percentage: 100,
                  status: "PENDING",
                },
              ],
            },
          },
        },
        KkmPeserta: {
          type: "object",
          properties: {
            id: { type: "number", example: 1 },
            periode_id: { type: "number", example: 1 },
            user_id: { type: "number", example: 50 },
            nim: { type: "string", example: "210411001" },
            nama: { type: "string", example: "Andi Pratama" },
            prodi: { type: ["string", "null"], example: "S1 Teknik Informatika" },
            fakultas: { type: ["string", "null"], example: "Fakultas Teknik" },
            semester: { type: ["number", "null"], example: 7 },
            status: { type: "string", enum: ["PENDING", "VERIFIED", "REJECTED"], example: "VERIFIED" },
            kelompok: { type: ["object", "null"], example: { id: 7, nama: "Kelompok 07", desa: "Astanajapura" } },
            status_kelompok: { type: "string", enum: ["Belum Ditempatkan", "Sudah Ditempatkan"], example: "Sudah Ditempatkan" },
          },
        },
        KkmKelompok: {
          type: "object",
          properties: {
            id: { type: "number", example: 1 },
            periode_id: { type: "number", example: 1 },
            lokasi_id: { type: "number", example: 5, description: "FK KkmLocation.id @unique (1 desa = 1 kelompok)" },
            nama: { type: "string", example: "Kelompok 01" },
            dpl_id: { type: ["number", "null"], example: 10, description: "FK users.id DOSEN, null = belum ditugaskan" },
            lokasi: { type: "object", example: { desa: "Astanajapura", kecamatan: "Astanajapura", kabupaten: "Cirebon", kuota: 10 } },
          },
        },
        KkmDplQuota: {
          type: "object",
          properties: {
            id: { type: "number", example: 1 },
            periode_id: { type: "number", example: 1 },
            dosen_id: { type: "number", example: 10 },
            maksimal_kelompok: { type: "number", example: 3, description: "Override per-dosen (modal 'Maksimal Kelompok')" },
          },
        },
        KkmLocation: {
          type: "object",
          properties: {
            id: { type: "number", example: 1 },
            periode_id: { type: "number", example: 1, description: "FK ke KkmPeriod.id" },
            kabupaten: { type: "string", example: "Cirebon" },
            kecamatan: { type: "string", example: "Plumbon" },
            desa: { type: "string", example: "Karangmulya", description: "1 Desa = 1 Kelompok KKM" },
            kuota: { type: "number", example: 12, description: "Kuota mahasiswa untuk desa/kelompok ini" },
            terisi: { type: "number", example: 0, description: "Derived 0 sampai modul Kelompok/Peserta ada" },
            status: { type: "string", enum: ["Tersedia", "Penuh"], example: "Tersedia", description: "Derived: Penuh jika terisi >= kuota" },
            created_by: { type: ["number", "null"], example: 1 },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" },
            periode: {
              type: "object",
              properties: {
                id: { type: "number", example: 1 },
                nama_periode: { type: "string", example: "KKM Reguler 2026" },
                tahun_akademik: { type: "string", example: "2025/2026" },
                status: { type: "string", example: "AKTIF" },
              },
            },
          },
        },
        KkmPeriod: {
          type: "object",
          properties: {
            id: { type: "number", example: 1 },
            nama_periode: { type: "string", example: "KKM Reguler 2026" },
            tahun_akademik: { type: "string", example: "2025/2026" },
            tahun: { type: "number", example: 2026 },
            jenis: { type: "string", enum: ["REGULER", "TEMATIK"], example: "REGULER" },
            deskripsi: { type: ["string", "null"], example: "Periode KKM Reguler semester genap." },
            tgl_buka_daftar: { type: ["string", "null"], format: "date", example: "2026-01-05" },
            tgl_tutup_daftar: { type: ["string", "null"], format: "date", example: "2026-01-20" },
            tgl_pembekalan: { type: ["string", "null"], format: "date", example: "2026-01-25" },
            tgl_pelaksanaan: { type: ["string", "null"], format: "date", example: "2026-02-01" },
            tgl_penarikan: { type: ["string", "null"], format: "date", example: "2026-02-28" },
            deadline_laporan: { type: ["string", "null"], format: "date", example: "2026-03-10" },
            target_peserta: { type: "number", example: 1248, description: "Limit validasi aktif — cek di modul Peserta." },
            minimal_semester: { type: ["number", "null"], example: 7 },
            maks_anggota_kelompok: { type: "number", example: 10 },
            boleh_lintas_fakultas: { type: "boolean", example: true },
            wajib_campur_prodi: { type: "boolean", example: true },
            assign_dpl_otomatis: { type: "boolean", example: true },
            maks_kelompok_per_dosen: { type: ["number", "null"], example: 2 },
            status: { type: "string", enum: ["DRAFT", "AKTIF", "DIJADWALKAN", "SELESAI"], example: "AKTIF" },
            created_by: { type: ["number", "null"], example: 1 },
            created_at: { type: "string", format: "date-time", example: "2026-01-01T08:00:00.000Z" },
            updated_at: { type: "string", format: "date-time", example: "2026-01-02T08:00:00.000Z" },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    paths: {
      /** ================= AUTH ================= */
      "/auth/register/dosen": {
        post: {
          tags: ["Auth"],
          summary: "Register Dosen",
          description: `
Endpoint untuk registrasi user dengan role **DOSEN**.

**Role akses:**
- Public (tanpa login)

**Catatan:**
- Setelah registrasi, akun berstatus \`is_active: false\` dan harus diverifikasi oleh Ketua LPPM terlebih dahulu sebelum bisa login.
- Field \`nidn\`, \`username\`, dan \`email\` harus unik.
    `,
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  required: [
                    "name",
                    "tempat_lahir",
                    "tanggal_lahir",
                    "jenis_kelamin",
                    "nomor_hp",
                    "email",
                    "nidn",
                    "fakultas",
                    "program_studi",
                    "username",
                    "password",
                    "konfirmasi_password",
                  ],
                  properties: {
                    name: {
                      type: "string",
                      example: "Budi Santoso",
                      description: "Nama lengkap, min 3 karakter.",
                    },
                    tempat_lahir: { type: "string", example: "Jakarta" },
                    tanggal_lahir: {
                      type: "string",
                      format: "date",
                      example: "1985-06-15",
                      description: "Format YYYY-MM-DD.",
                    },
                    jenis_kelamin: {
                      type: "string",
                      enum: ["Laki-laki", "Perempuan"],
                      example: "Laki-laki",
                    },
                    alamat: {
                      type: "string",
                      example: "Jl. Merdeka No. 1, Jakarta",
                      description: "Opsional, maks 500 karakter.",
                    },
                    nomor_hp: { type: "string", example: "081234567890" },
                    email: {
                      type: "string",
                      format: "email",
                      example: "budi@kampus.ac.id",
                    },
                    nidn: {
                      type: "string",
                      example: "0123456789",
                      description: "NIDN atau NIP dosen.",
                    },
                    fakultas: { type: "string", example: "Teknik" },
                    program_studi: {
                      type: "string",
                      example: "Teknik Informatika",
                    },
                    username: {
                      type: "string",
                      example: "budi_santoso",
                      description:
                        "Min 3 karakter, hanya huruf, angka, dan underscore.",
                    },
                    password: {
                      type: "string",
                      format: "password",
                      example: "password123",
                      description: "Min 8 karakter.",
                    },
                    konfirmasi_password: {
                      type: "string",
                      format: "password",
                      example: "password123",
                      description: "Harus sama dengan password.",
                    },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Registrasi dosen berhasil",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Registrasi Dosen berhasil. Akun Anda sedang menunggu verifikasi oleh Admin.",
                    data: {
                      id: 5,
                      name: "Budi Santoso",
                      email: "budi@kampus.ac.id",
                      username: "budi_santoso",
                      nidn: "0123456789",
                      roles: {
                        id: 3,
                        roles: "DOSEN",
                      },
                      is_active: false,
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi data gagal",
              content: {
                "application/json": {
                  example: {
                    message: "Validasi data gagal.",
                    errors: {
                      email: ["Email format tidak valid."],
                      konfirmasi_password: [
                        "Password dan konfirmasi password harus sama.",
                      ],
                    },
                  },
                },
              },
            },
            409: {
              description: "Username / Email / NIDN sudah digunakan",
              content: {
                "application/json": {
                  examples: {
                    username: {
                      value: { message: "Username sudah digunakan." },
                    },
                    email: { value: { message: "Email sudah digunakan." } },
                    nidn: { value: { message: "NIDN sudah digunakan." } },
                  },
                },
              },
            },
          },
        },
      },

      "/auth/register/reviewer": {
        post: {
          tags: ["Auth"],
          summary: "Register Reviewer Eksternal",
          description: `
Endpoint untuk registrasi user dengan role **REVIEWER_EKSTERNAL**.

**Role akses:**
- Public (tanpa login)

**Catatan:**
- Request menggunakan **multipart/form-data** karena terdapat upload file CV.
- File CV maksimal **5 MB**.
- Format file CV yang diperbolehkan: **PDF, DOC, DOCX**.
- File CV disimpan di bucket **lppm_documents** pada folder **cv/**.
- Setelah registrasi, akun berstatus \`is_active: false\` dan harus diverifikasi oleh Ketua LPPM.
- \`username\` dan \`email\` harus unik.
    `,
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  required: [
                    "name",
                    "email",
                    "nomor_hp",
                    "instansi",
                    "bidang_keahlian",
                    "pengalaman_review",
                    "cv",
                    "username",
                    "password",
                    "konfirmasi_password",
                  ],
                  properties: {
                    name: {
                      type: "string",
                      example: "Dr. Rina Wijaya",
                      description: "Nama lengkap, min 3 karakter.",
                    },
                    email: {
                      type: "string",
                      format: "email",
                      example: "rina@instansi.org",
                    },
                    nomor_hp: { type: "string", example: "082345678901" },
                    instansi: {
                      type: "string",
                      example: "Universitas Indonesia",
                    },
                    bidang_keahlian: {
                      type: "string",
                      example: "Kecerdasan Buatan",
                    },
                    pengalaman_review: {
                      type: "string",
                      example:
                        "Pernah mereview 15 proposal penelitian nasional sejak 2018.",
                      description: "Maks 1000 karakter.",
                    },
                    cv: {
                      type: "string",
                      format: "binary",
                      description:
                        "File CV wajib. Format: PDF/DOC/DOCX, ukuran maksimal 5 MB.",
                    },
                    username: {
                      type: "string",
                      example: "rina_wijaya",
                      description:
                        "Min 3 karakter, hanya huruf, angka, dan underscore.",
                    },
                    password: {
                      type: "string",
                      format: "password",
                      example: "password123",
                      description: "Min 8 karakter.",
                    },
                    konfirmasi_password: {
                      type: "string",
                      format: "password",
                      example: "password123",
                      description: "Harus sama dengan password.",
                    },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Registrasi reviewer eksternal berhasil",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Registrasi Reviewer Eksternal berhasil. Akun Anda sedang menunggu verifikasi oleh Ketua LPPM.",
                    data: {
                      id: 6,
                      name: "Dr. Rina Wijaya",
                      email: "rina@instansi.org",
                      username: "rina_wijaya",
                      roles: {
                        id: 5,
                        roles: "REVIEWER_EKSTERNAL",
                      },
                      is_active: false,
                    },
                  },
                },
              },
            },
            400: {
              description:
                "Validasi data gagal, file CV tidak diunggah, format file tidak valid, atau ukuran file melebihi batas",
              content: {
                "application/json": {
                  examples: {
                    noFile: { value: { message: "File CV wajib diunggah." } },
                    invalidFileFormat: {
                      value: {
                        message:
                          "Format file CV tidak didukung. Hanya PDF, DOC, atau DOCX yang diperbolehkan.",
                      },
                    },
                    fileTooLarge: {
                      value: {
                        message: "Ukuran file CV maksimal 5 MB.",
                      },
                    },
                    validationFail: {
                      value: {
                        message: "Validasi data gagal!",
                        errors: {
                          email: ["Email format tidak valid."],
                          konfirmasi_password: [
                            "Password dan konfirmasi password harus sama.",
                          ],
                        },
                      },
                    },
                  },
                },
              },
            },
            409: {
              description: "Username / Email sudah digunakan",
              content: {
                "application/json": {
                  examples: {
                    username: {
                      value: { message: "Username sudah digunakan." },
                    },
                    email: { value: { message: "Email sudah digunakan." } },
                  },
                },
              },
            },
          },
        },
      },

      "/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Login user",
          description: `
Endpoint untuk autentikasi user.

**Role akses:**
- Public (tanpa login)

**Catatan:**
- \`identifier\` bisa berupa **email** atau **NIDN/NIP**.
- Menghasilkan JWT token untuk akses API lain.
- Jika \`remember_me: true\`, token berlaku selama **7 hari**. Jika tidak, token berlaku **1 hari**.
- Akun yang belum diverifikasi Ketua LPPM tidak dapat login (\`is_active: false\`).
    `,
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  required: ["identifier", "password"],
                  properties: {
                    identifier: {
                      type: "string",
                      example: "budi@kampus.ac.id",
                      description: "Email atau NIDN/NIP.",
                    },
                    password: {
                      type: "string",
                      format: "password",
                      example: "password123",
                    },
                    remember_me: {
                      type: "boolean",
                      example: false,
                      description: "Opsional. Jika true, token berlaku 7 hari.",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Login berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Login berhasil.",
                    data: {
                      token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                      user: {
                        id: 5,
                        name: "Budi Santoso",
                        email: "budi@kampus.ac.id",
                        nidn: "0123456789",
                        fakultas: "Teknik",
                        roles: {
                          id: 3,
                          roles: "DOSEN",
                        },
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Password salah",
              content: {
                "application/json": {
                  example: {
                    message: "Invalid Credentials.",
                  },
                },
              },
            },
            403: {
              description: "Akun belum diverifikasi",
              content: {
                "application/json": {
                  example: {
                    message: "Akun Anda belum diverifikasi oleh Ketua LPPM.",
                  },
                },
              },
            },
            404: {
              description: "User tidak ditemukan",
              content: {
                "application/json": {
                  example: {
                    message:
                      "User tidak ditemukan. Silahkan daftar terlebih dahulu.",
                  },
                },
              },
            },
          },
        },
      },

      "/auth/me": {
        get: {
          tags: ["Auth"],
          summary: "Get current logged-in user",
          description: `
Mengambil data user yang sedang login berdasarkan JWT token.

**Role akses:**
- SEMUA ROLE (HARUS LOGIN)

**Catatan:**
- Field yang ditampilkan bervariasi sesuai role. Dosen memiliki field \`nidn\`, \`fakultas\`, \`program_studi\`. Reviewer Eksternal memiliki field \`instansi\`, \`bidang_keahlian\`, \`pengalaman_review\`.
    `,
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Data user yang sedang login",
              content: {
                "application/json": {
                  examples: {
                    dosen: {
                      summary: "Contoh response untuk role DOSEN",
                      value: {
                        data: {
                          id: 5,
                          name: "Budi Santoso",
                          username: "budi_santoso",
                          email: "budi@kampus.ac.id",
                          nomor_hp: "081234567890",
                          is_active: true,
                          roles: { id: 3, roles: "DOSEN" },
                          nidn: "0123456789",
                          fakultas: "Teknik",
                          program_studi: "Teknik Informatika",
                          instansi: null,
                          bidang_keahlian: null,
                          pengalaman_review: null,
                        },
                      },
                    },
                    reviewer_eksternal: {
                      summary: "Contoh response untuk role REVIEWER_EKSTERNAL",
                      value: {
                        data: {
                          id: 6,
                          name: "Dr. Rina Wijaya",
                          username: "rina_wijaya",
                          email: "rina@instansi.org",
                          nomor_hp: "082345678901",
                          is_active: true,
                          roles: { id: 5, roles: "REVIEWER_EKSTERNAL" },
                          nidn: null,
                          fakultas: null,
                          program_studi: null,
                          instansi: "Universitas Indonesia",
                          bidang_keahlian: "Kecerdasan Buatan",
                          pengalaman_review:
                            "Pernah mereview 15 proposal penelitian nasional sejak 2018.",
                        },
                      },
                    },
                  },
                },
              },
            },
            401: {
              description:
                "Unauthorized - token tidak valid atau tidak dikirim",
              content: {
                "application/json": {
                  example: {
                    message: "Unauthorized.",
                  },
                },
              },
            },
            404: {
              description: "User tidak ditemukan",
              content: {
                "application/json": {
                  example: {
                    message: "User not found.",
                  },
                },
              },
            },
          },
        },
      },

      "/auth/oauth/google": {
        get: {
          tags: ["Auth"],
          summary: "Login dengan Google (OAuth)",
          description: `
Endpoint awal alur **Google OAuth (authorization code flow)**.

**Role akses:**
- Public (tanpa login)

Cara kerja:
1. Browser di-redirect ke halaman login Google.
2. Setelah berhasil, Google mengarahkan ke \`GET /api/auth/google/callback\`.
3. Backend menukar code → mengambil email → **mencocokkan dengan user yang
   sudah terdaftar** (email harus sudah ada di sistem; akun TIDAK dibuat
   otomatis) → menerbitkan JWT + session (sama persis login biasa) →
   redirect ke frontend \`/oauth-callback?token=...\`.

Catatan:
- Kredensial (Client ID/Secret) dibaca dari tabel \`system_config\` dan bisa
  diganti ADMIN_SISTEM lewat halaman Sistem & Konfigurasi (tanpa deploy).
- Query opsional: \`device_id\` (jaga semantik single-session per browser)
  & \`fe\` (origin frontend — divalidasi terhadap allowlist \`FRONTEND_URL\`).
    `,
          security: [],
          parameters: [
            {
              name: "device_id",
              in: "query",
              required: false,
              description: "Device id browser (dari localStorage FE).",
              schema: { type: "string" },
            },
            {
              name: "fe",
              in: "query",
              required: false,
              description:
                "Origin frontend penerima redirect (harus cocok dengan allowlist FRONTEND_URL).",
              schema: { type: "string" },
            },
          ],
          responses: {
            302: {
              description: "Redirect ke halaman login Google",
              headers: {
                Location: {
                  description: "URL login Google (accounts.google.com)",
                  schema: {
                    type: "string",
                    example:
                      "https://accounts.google.com/o/oauth2/v2/auth?client_id=...&response_type=code&scope=openid%20email%20profile",
                  },
                },
              },
            },
          },
        },
      },

      "/auth/google/callback": {
        get: {
          tags: ["Auth"],
          summary: "Callback OAuth Google",
          description: `
Dipanggil Google setelah user selesai login. Menukar \`code\` dengan token,
mengambil email profil Google, lalu mencocokkannya ke user terdaftar.

**Role akses:**
- Public (divalidasi lewat cookie state anti-CSRF)

Respons SELALU berupa redirect ke frontend:
- Sukses → \`/oauth-callback?token=...&user=...\`
- Gagal → \`/login?oauth_error=<kode>\`, kodenya:
  \`not_configured\`, \`invalid_state\`, \`access_denied\`,
  \`email_not_verified\`, \`email_not_registered\`, \`inactive\`,
  \`exchange_failed\`, \`server_error\`
    `,
          security: [],
          responses: {
            302: {
              description: "Redirect ke frontend (sukses atau gagal)",
            },
          },
        },
      },

      "/system-config/google": {
        get: {
          tags: ["Sistem & Konfigurasi"],
          summary: "Ambil konfigurasi OAuth Google",
          description: `
Mengembalikan status & kredensial OAuth Google (Client Secret ter-mask).

**Role akses:**
- Pemegang izin \`sistem.konfigurasi\` (ADMIN_SISTEM = superuser)
    `,
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Konfigurasi berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    message: "Konfigurasi login Google berhasil diambil.",
                    data: {
                      client_id:
                        "702127521930-xxxx.apps.googleusercontent.com",
                      client_secret_masked: "GOCSPX…vlLI6",
                      is_configured: true,
                      updated_at: "2026-11-10T08:00:00.000Z",
                    },
                  },
                },
              },
            },
            403: {
              description: "Forbidden — tidak punya izin sistem.konfigurasi",
            },
          },
        },
        put: {
          tags: ["Sistem & Konfigurasi"],
          summary: "Simpan/ganti kredensial OAuth Google",
          description: `
Menyimpan Client ID & Client Secret Google ke \`system_config\`.
Bisa dilakukan kapan pun oleh ADMIN_SISTEM **tanpa deploy ulang**.

**Role akses:**
- Pemegang izin \`sistem.konfigurasi\` (ADMIN_SISTEM = superuser)

Catatan:
- \`client_secret\` dikirim kosong → nilai lama dipertahankan.
- Perubahan dicatat ke audit log.
    `,
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                example: {
                  client_id:
                    "702127521930-xxxx.apps.googleusercontent.com",
                  client_secret: "GOCSPX-xxxx",
                },
              },
            },
          },
          responses: {
            200: {
              description: "Konfigurasi berhasil disimpan",
            },
            400: {
              description: "Validasi gagal",
            },
            403: {
              description: "Forbidden — tidak punya izin sistem.konfigurasi",
            },
          },
        },
      },

      "/users": {
        post: {
          tags: ["Users"],
          summary: "Create user",
          description: `
Membuat user baru dengan role apapun.

**Role akses:**
- KETUA_LPPM
- ADMIN_SISTEM

**Catatan:**
- Field \`email\`, \`username\`, dan \`nidn_nip\` harus unik.
- Password otomatis di-hash sebelum disimpan.
- \`is_active\` default \`true\` jika tidak dikirim.
    `,
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  required: ["name", "email", "password", "roles"],
                  properties: {
                    name: {
                      type: "string",
                      example: "Budi Santoso",
                      description: "Min 3 karakter.",
                    },
                    email: {
                      type: "string",
                      format: "email",
                      example: "budi@kampus.ac.id",
                    },
                    username: {
                      type: "string",
                      example: "budi_santoso",
                      description: "Opsional, min 3 karakter.",
                    },
                    password: {
                      type: "string",
                      format: "password",
                      example: "password123",
                      description: "Min 6 karakter.",
                    },
                    roles: {
                      type: "string",
                      description: "Nama role (case-insensitive).",
                      enum: [
                        "KETUA_LPPM",
                        "ADMIN_SISTEM",
                        "STAFF_LPPM",
                        "DOSEN",
                        "REVIEWER",
                        "REVIEWER_EKSTERNAL",
                        "MAHASISWA",
                      ],
                      example: "DOSEN",
                    },
                    nidn_nip: {
                      type: "string",
                      example: "0123456789",
                      description: "Opsional.",
                    },
                    fakultas: {
                      type: "string",
                      example: "1",
                      description: "Opsional. ID fakultas (angka dalam bentuk string).",
                    },
                    program_studi: {
                      type: "string",
                      example: "4",
                      description: "Opsional. ID program studi (angka dalam bentuk string).",
                    },
                    tempat_lahir: {
                      type: "string",
                      example: "Jakarta",
                      description: "Opsional.",
                    },
                    tanggal_lahir: {
                      type: "string",
                      format: "date",
                      example: "1985-06-15",
                      description: "Opsional. Format YYYY-MM-DD.",
                    },
                    jenis_kelamin: {
                      type: "string",
                      enum: ["Laki-laki", "Perempuan"],
                      example: "Laki-laki",
                      description: "Opsional.",
                    },
                    alamat: {
                      type: "string",
                      example: "Jl. Merdeka No. 1",
                      description: "Opsional.",
                    },
                    nomor_hp: {
                      type: "string",
                      example: "081234567890",
                      description: "Opsional.",
                    },
                    semester: {
                      type: "integer",
                      example: 7,
                      description: "Opsional. Semester mahasiswa (1-14). Wajib jika role MAHASISWA.",
                    },
                    is_active: {
                      type: "boolean",
                      example: true,
                      description: "Opsional. Default true.",
                    },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "User berhasil dibuat",
              content: {
                "application/json": {
                  example: {
                    message: "User berhasil dibuat.",
                    data: {
                      id: 10,
                      name: "Budi Santoso",
                      email: "budi@kampus.ac.id",
                      username: "budi_santoso",
                      nidn: "0123456789",
                      fakultas: { id: 1, nama: "Fakultas Teknik" },
                      program_studi: { id: 4, nama: "S1 Teknik Informatika" },
                      is_active: true,
                      created_at: "2026-03-02T08:00:00.000Z",
                      roles: { id: 3, roles: "DOSEN" },
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi gagal atau role tidak ditemukan",
              content: {
                "application/json": {
                  examples: {
                    roleNotFound: {
                      summary: "Role tidak ditemukan",
                      value: { message: "Role tidak ditemukan." },
                    },
                  },
                },
              },
            },
            409: {
              description:
                "Conflict — data unik sudah digunakan (hasil pengecekan DB)",
              content: {
                "application/json": {
                  examples: {
                    emailDup: {
                      summary: "Email duplikat",
                      value: {
                        message: "Email sudah digunakan.",
                        error: {
                          code: "UNIQUE_CONSTRAINT",
                          field: "email",
                        },
                      },
                    },
                    usernameDup: {
                      summary: "Username duplikat",
                      value: {
                        message: "Username sudah digunakan.",
                        error: {
                          code: "UNIQUE_CONSTRAINT",
                          field: "username",
                        },
                      },
                    },
                    nidnDup: {
                      summary: "NIDN/NIP duplikat",
                      value: {
                        message: "NIDN/NIP sudah digunakan.",
                        error: {
                          code: "UNIQUE_CONSTRAINT",
                          field: "nidn_nip",
                        },
                      },
                    },
                  },
                },
              },
            },
            401: {
              description:
                "Unauthorized — token tidak valid atau tidak dikirim",
              content: {
                "application/json": { example: { message: "Unauthorized." } },
              },
            },
            403: {
              description: "Forbidden — bukan KETUA_LPPM",
              content: {
                "application/json": { example: { message: "Forbidden." } },
              },
            },
          },
        },
        get: {
          tags: ["Users"],
          summary: "Get all users",
          description: `
      Mengambil daftar seluruh user dalam sistem dengan dukungan filter, pencarian, dan pagination.

**Role akses:**
- KETUA_LPPM

**Catatan:**
- Parameter \`status\` memfilter berdasarkan status verifikasi akun.
      - Parameter \`roles\` dikonversi ke UPPERCASE sebelum query (case-insensitive).
- Parameter \`search\` mencari di field \`name\` dan \`email\` secara case-insensitive.
      - Parameter \`page\` default ke \`1\`.
      - Jumlah data per halaman selalu \`5\`.
- Hasil diurutkan berdasarkan \`created_at\` terbaru (descending).
    `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "status",
              in: "query",
              required: false,
              description:
                "Filter berdasarkan status akun. `pending` = belum diverifikasi, `active` = sudah aktif.",
              schema: {
                type: "string",
                enum: ["pending", "active"],
                example: "pending",
              },
            },
            {
              name: "roles",
              in: "query",
              required: false,
              description:
                "Filter berdasarkan nama role. Contoh: `dosen`, `REVIEWER_EKSTERNAL`.",
              schema: {
                type: "string",
                example: "DOSEN",
              },
            },
            {
              name: "page",
              in: "query",
              required: false,
              description:
                "Nomor halaman. Harus bilangan bulat >= 1. Default: 1.",
              schema: {
                type: "integer",
                minimum: 1,
                example: 1,
              },
            },
            {
              name: "search",
              in: "query",
              required: false,
              description: "Cari user berdasarkan nama atau email.",
              schema: {
                type: "string",
                example: "budi",
              },
            },
          ],
          responses: {
            200: {
              description: "Daftar user berhasil diambil",
              content: {
                "application/json": {
                  examples: {
                    allUsers: {
                      summary: "Semua user tanpa filter",
                      value: {
                        data: [
                          {
                            id: 1,
                            name: "Ketua LPPM",
                            email: "admin@kampus.ac.id",
                            nidn: null,
                            fakultas: null,
                            is_active: true,
                            created_at: "2025-01-01T00:00:00.000Z",
                            roles: { id: 1, roles: "KETUA_LPPM" },
                          },
                          {
                            id: 5,
                            name: "Budi Santoso",
                            email: "budi@kampus.ac.id",
                            nidn: "0123456789",
                            fakultas: { id: 1, nama: "Fakultas Teknik" },
                            program_studi: { id: 4, nama: "S1 Teknik Informatika" },
                            is_active: true,
                            created_at: "2025-06-10T08:00:00.000Z",
                            roles: { id: 3, roles: "DOSEN" },
                          },
                        ],
                        pagination: {
                          page: 1,
                          per_page: 5,
                          total_items: 12,
                          total_pages: 3,
                        },
                      },
                    },
                    filteredByPending: {
                      summary: "Filter status=pending",
                      value: {
                        data: [
                          {
                            id: 5,
                            name: "Budi Santoso",
                            email: "budi@kampus.ac.id",
                            nidn: "0123456789",
                            fakultas: { id: 1, nama: "Fakultas Teknik" },
                            program_studi: { id: 4, nama: "S1 Teknik Informatika" },
                            is_active: false,
                            created_at: "2025-06-10T08:00:00.000Z",
                            roles: { id: 3, roles: "DOSEN" },
                          },
                        ],
                        pagination: {
                          page: 1,
                          per_page: 5,
                          total_items: 1,
                          total_pages: 1,
                        },
                      },
                    },
                    filteredByRole: {
                      summary: "Filter roles=DOSEN",
                      value: {
                        data: [
                          {
                            id: 5,
                            name: "Budi Santoso",
                            email: "budi@kampus.ac.id",
                            nidn: "0123456789",
                            fakultas: { id: 1, nama: "Fakultas Teknik" },
                            program_studi: { id: 4, nama: "S1 Teknik Informatika" },
                            is_active: true,
                            created_at: "2025-06-10T08:00:00.000Z",
                            roles: { id: 3, roles: "DOSEN" },
                          },
                        ],
                        pagination: {
                          page: 1,
                          per_page: 5,
                          total_items: 1,
                          total_pages: 1,
                        },
                      },
                    },
                    searchResult: {
                      summary: "Search berdasarkan nama/email",
                      value: {
                        data: [
                          {
                            id: 5,
                            name: "Budi Santoso",
                            email: "budi@kampus.ac.id",
                            nidn: "0123456789",
                            fakultas: { id: 1, nama: "Fakultas Teknik" },
                            program_studi: { id: 4, nama: "S1 Teknik Informatika" },
                            is_active: true,
                            created_at: "2025-06-10T08:00:00.000Z",
                            roles: { id: 3, roles: "DOSEN" },
                          },
                        ],
                        pagination: {
                          page: 1,
                          per_page: 5,
                          total_items: 1,
                          total_pages: 1,
                        },
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: "Query parameter tidak valid",
              content: {
                "application/json": {
                  example: {
                    message: "Parameter page harus berupa angka bulat >= 1.",
                  },
                },
              },
            },
            401: {
              description:
                "Unauthorized — token tidak valid atau tidak dikirim",
              content: {
                "application/json": {
                  example: { message: "Unauthorized." },
                },
              },
            },
            403: {
              description: "Forbidden — role tidak memiliki akses",
              content: {
                "application/json": {
                  example: { message: "Forbidden." },
                },
              },
            },
          },
        },
      },

      "/users/reviewers": {
        get: {
          tags: ["Users"],
          summary: "Get list reviewer (untuk dropdown)",
          description: `
Mengambil daftar user yang memiliki role **REVIEWER** atau **REVIEWER_EKSTERNAL** dan berstatus aktif.

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM

**Catatan:**
- Endpoint ini digunakan untuk mengisi dropdown pemilihan reviewer di frontend.
- Hanya mengembalikan field \`id\`, \`name\`, dan \`email\` agar payload ringan.
- Diurutkan berdasarkan \`name\` ascending.
          `,
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Daftar reviewer berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    data: [
                      {
                        id: 4,
                        name: "Reviewer A",
                        email: "reviewer@kampus.ac.id",
                      },
                      {
                        id: 6,
                        name: "Reviewer Eksternal B",
                        email: "eksternal@mitra.ac.id",
                      },
                    ],
                  },
                },
              },
            },
            401: {
              description:
                "Unauthorized — token tidak valid atau tidak dikirim",
              content: {
                "application/json": {
                  example: { message: "Unauthorized." },
                },
              },
            },
            403: {
              description: "Forbidden — bukan KETUA_LPPM atau STAFF_LPPM",
              content: {
                "application/json": {
                  example: {
                    message:
                      "You do not have permission to access this resource.",
                  },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan saat mengambil daftar reviewer.",
                  },
                },
              },
            },
          },
        },
      },

      "/users/admin-verifiers": {
        get: {
          tags: ["Users"],
          summary: "Get list verifikator administrasi (untuk plotting terpadu)",
          description: `
Mengambil daftar user yang memiliki role **REVIEWER_ADMINISTRASI** dan berstatus aktif.

**Role akses (permission \`pengguna.lihat-reviewer\`):**
- KETUA_LPPM
- STAFF_LPPM

**Catatan:**
- Dipakai FE pada modal plotting terpadu (kolom Verifikator Administrasi).
- **Terpisah dari \`GET /users\`** karena STAFF_LPPM tidak memiliki permission \`pengguna.lihat\`.
- Hanya mengembalikan field \`id\`, \`name\`, dan \`email\`; diurutkan berdasarkan \`name\` ascending.
          `,
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Daftar verifikator administrasi berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    data: [
                      {
                        id: 943,
                        name: "Reviewer Admin Test",
                        email: "reviewer.admin.test@lppm.local",
                      },
                      {
                        id: 951,
                        name: "Verifikator A",
                        email: "verifikator@kampus.ac.id",
                      },
                    ],
                  },
                },
              },
            },
            401: {
              description: "Unauthorized — token tidak valid atau tidak dikirim",
              content: {
                "application/json": { example: { message: "Unauthorized." } },
              },
            },
            403: {
              description: "Forbidden — tidak memiliki pengguna.lihat-reviewer",
              content: {
                "application/json": {
                  example: {
                    message: "You do not have permission to access this resource.",
                  },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan saat mengambil daftar verifikator administrasi.",
                  },
                },
              },
            },
          },
        },
      },

      "/users/{id}": {
        get: {
          tags: ["Users"],
          summary: "Get user by ID",
          description: `
Mengambil detail user berdasarkan ID.

**Role akses:**
- KETUA_LPPM

**Catatan:**
- \`id\` harus berupa angka valid, jika bukan akan mengembalikan 400.
    `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID user (harus angka).",
              schema: { type: "number", example: 5 },
            },
          ],
          responses: {
            200: {
              description: "Detail user berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    data: {
                      id: 5,
                      name: "Budi Santoso",
                      email: "budi@kampus.ac.id",
                      username: "budi_santoso",
                      nidn: "0123456789",
                      fakultas: { id: 1, nama: "Fakultas Teknik" },
                      program_studi: { id: 4, nama: "S1 Teknik Informatika" },
                      tempat_lahir: "Jakarta",
                      tanggal_lahir: "1985-06-15T00:00:00.000Z",
                      jenis_kelamin: "Laki-laki",
                      alamat: "Jl. Merdeka No. 1",
                      nomor_hp: "081234567890",
                      is_active: true,
                      created_at: "2025-06-10T08:00:00.000Z",
                      updated_at: "2026-01-15T10:30:00.000Z",
                      roles: { id: 3, roles: "DOSEN" },
                    },
                  },
                },
              },
            },
            400: {
              description: "ID tidak valid",
              content: {
                "application/json": {
                  example: { message: "Invalid user id." },
                },
              },
            },
            401: {
              description:
                "Unauthorized — token tidak valid atau tidak dikirim",
              content: {
                "application/json": {
                  example: { message: "Unauthorized." },
                },
              },
            },
            403: {
              description: "Forbidden — role tidak memiliki akses",
              content: {
                "application/json": {
                  example: { message: "Forbidden." },
                },
              },
            },
            404: {
              description: "User tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "User not found." },
                },
              },
            },
          },
        },
        put: {
          tags: ["Users"],
          summary: "Update user",
          description: `
Memperbarui data user berdasarkan ID.

**Role akses:**
- KETUA_LPPM
- ADMIN_SISTEM

**Catatan:**
- Semua field bersifat opsional (partial update).
- \`tanggal_lahir\` bersifat opsional: format YYYY-MM-DD; kirim \`""\` untuk mengosongkan (null); tidak dikirim = tidak berubah.
- Jika \`password\` dikirim, akan otomatis di-hash ulang.
- Jika \`roles\` dikirim, role user akan diganti.
- Field \`email\`, \`username\`, dan \`nidn_nip\` dicek keunikannya terhadap user lain.
    `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID user (harus angka).",
              schema: { type: "number", example: 5 },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  properties: {
                    name: {
                      type: "string",
                      example: "Budi Santoso Updated",
                      description: "Opsional, min 3 karakter.",
                    },
                    email: {
                      type: "string",
                      format: "email",
                      example: "budi.baru@kampus.ac.id",
                      description: "Opsional.",
                    },
                    username: {
                      type: "string",
                      example: "budi_baru",
                      description: "Opsional, min 3 karakter.",
                    },
                    password: {
                      type: "string",
                      format: "password",
                      example: "newpassword123",
                      description: "Opsional. Min 6 karakter.",
                    },
                    roles: {
                      type: "string",
                      enum: [
                        "KETUA_LPPM",
                        "ADMIN_SISTEM",
                        "STAFF_LPPM",
                        "DOSEN",
                        "REVIEWER",
                        "REVIEWER_EKSTERNAL",
                        "MAHASISWA",
                      ],
                      example: "STAFF_LPPM",
                      description: "Opsional. Ganti role user.",
                    },
                    nidn_nip: {
                      type: "string",
                      example: "0123456789",
                      description: "Opsional.",
                    },
                    fakultas: {
                      type: "string",
                      example: "1",
                      description:
                        "Opsional. ID fakultas (angka dalam bentuk string). Kosongkan untuk cabut.",
                    },
                    program_studi: {
                      type: "string",
                      example: "4",
                      description:
                        "Opsional. ID program studi (angka dalam bentuk string). Kosongkan untuk cabut.",
                    },
                    tempat_lahir: {
                      type: "string",
                      example: "Jakarta",
                      description: "Opsional.",
                    },
                    tanggal_lahir: {
                      type: "string",
                      format: "date",
                      example: "1985-06-15",
                      description: "Opsional. Format YYYY-MM-DD.",
                    },
                    jenis_kelamin: {
                      type: "string",
                      enum: ["Laki-laki", "Perempuan"],
                      example: "Laki-laki",
                      description: "Opsional.",
                    },
                    alamat: {
                      type: "string",
                      example: "Jl. Merdeka No. 1",
                      description: "Opsional.",
                    },
                    nomor_hp: {
                      type: "string",
                      example: "081234567890",
                      description: "Opsional.",
                    },
                    semester: {
                      type: "integer",
                      example: 7,
                      description: "Opsional. Semester mahasiswa (1-14).",
                    },
                    is_active: {
                      type: "boolean",
                      example: true,
                      description: "Opsional.",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "User berhasil diperbarui",
              content: {
                "application/json": {
                  example: {
                    message: "User berhasil diperbarui.",
                    data: {
                      id: 5,
                      name: "Budi Santoso Updated",
                      email: "budi.baru@kampus.ac.id",
                      username: "budi_baru",
                      nidn: "0123456789",
                      fakultas: { id: 1, nama: "Fakultas Teknik" },
                      program_studi: { id: 4, nama: "S1 Teknik Informatika" },
                      is_active: true,
                      created_at: "2025-06-10T08:00:00.000Z",
                      updated_at: "2026-03-02T10:00:00.000Z",
                      roles: { id: 3, roles: "DOSEN" },
                    },
                  },
                },
              },
            },
            400: {
              description: "ID tidak valid atau role tidak ditemukan",
              content: {
                "application/json": {
                  examples: {
                    invalidId: {
                      summary: "ID bukan angka",
                      value: { message: "Invalid user id." },
                    },
                    roleNotFound: {
                      summary: "Role tidak ada",
                      value: { message: "Role tidak ditemukan." },
                    },
                  },
                },
              },
            },
            409: {
              description:
                "Conflict — data unik sudah digunakan (hasil pengecekan DB)",
              content: {
                "application/json": {
                  examples: {
                    emailDup: {
                      summary: "Email duplikat",
                      value: {
                        message: "Email sudah digunakan.",
                        error: {
                          code: "UNIQUE_CONSTRAINT",
                          field: "email",
                        },
                      },
                    },
                    usernameDup: {
                      summary: "Username duplikat",
                      value: {
                        message: "Username sudah digunakan.",
                        error: {
                          code: "UNIQUE_CONSTRAINT",
                          field: "username",
                        },
                      },
                    },
                    nidnDup: {
                      summary: "NIDN/NIP duplikat",
                      value: {
                        message: "NIDN/NIP sudah digunakan.",
                        error: {
                          code: "UNIQUE_CONSTRAINT",
                          field: "nidn_nip",
                        },
                      },
                    },
                  },
                },
              },
            },
            401: {
              description:
                "Unauthorized — token tidak valid atau tidak dikirim",
              content: {
                "application/json": { example: { message: "Unauthorized." } },
              },
            },
            403: {
              description: "Forbidden — bukan KETUA_LPPM",
              content: {
                "application/json": { example: { message: "Forbidden." } },
              },
            },
            404: {
              description: "User tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "User tidak ditemukan." },
                },
              },
            },
          },
        },
        delete: {
          tags: ["Users"],
          summary: "Delete user",
          description: `
Menghapus user secara permanen berdasarkan ID.

**Role akses:**
- KETUA_LPPM

**Catatan:**
- Penghapusan bersifat **permanent** (hard delete).
- \`id\` harus berupa angka valid.
    `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID user (harus angka).",
              schema: { type: "number", example: 5 },
            },
          ],
          responses: {
            200: {
              description: "User berhasil dihapus",
              content: {
                "application/json": {
                  example: { message: "User berhasil dihapus." },
                },
              },
            },
            400: {
              description: "ID tidak valid",
              content: {
                "application/json": {
                  example: { message: "Invalid user id." },
                },
              },
            },
            401: {
              description:
                "Unauthorized — token tidak valid atau tidak dikirim",
              content: {
                "application/json": { example: { message: "Unauthorized." } },
              },
            },
            403: {
              description: "Forbidden — bukan KETUA_LPPM",
              content: {
                "application/json": { example: { message: "Forbidden." } },
              },
            },
            404: {
              description: "User tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "User tidak ditemukan." },
                },
              },
            },
          },
        },
      },

      "/users/{id}/role": {
        patch: {
          tags: ["Users"],
          summary: "Update user role",
          description: `
Mengubah role user berdasarkan ID.

**Role akses:**
- KETUA_LPPM

**Catatan:**
- \`id\` harus berupa angka valid.
- Field \`role\` harus sesuai dengan nama role yang ada di database.
- Jika role tidak ditemukan di database, akan mengembalikan 400.
    `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID user (harus angka).",
              schema: { type: "number", example: 5 },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  required: ["role"],
                  properties: {
                    role: {
                      type: "string",
                      description: "Nama role yang ingin di-assign ke user.",
                      enum: [
                        "KETUA_LPPM",
                        "STAFF_LPPM",
                        "DOSEN",
                        "REVIEWER_INTERNAL",
                        "REVIEWER_EKSTERNAL",
                      ],
                      example: "DOSEN",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Role user berhasil diubah",
              content: {
                "application/json": {
                  example: {
                    message: "User role updated successfully.",
                    data: {
                      id: 5,
                      name: "Budi Santoso",
                      email: "budi@kampus.ac.id",
                      nidn: "0123456789",
                      fakultas: { id: 1, nama: "Fakultas Teknik" },
                      roles: { id: 3, roles: "DOSEN" },
                    },
                  },
                },
              },
            },
            400: {
              description: "ID tidak valid atau role tidak ditemukan",
              content: {
                "application/json": {
                  examples: {
                    invalidId: {
                      summary: "ID bukan angka",
                      value: { message: "Invalid user id." },
                    },
                    roleNotFound: {
                      summary: "Role tidak ada di database",
                      value: { message: "Role not found." },
                    },
                  },
                },
              },
            },
            401: {
              description:
                "Unauthorized — token tidak valid atau tidak dikirim",
              content: {
                "application/json": {
                  example: { message: "Unauthorized." },
                },
              },
            },
            403: {
              description: "Forbidden — bukan KETUA_LPPM",
              content: {
                "application/json": {
                  example: { message: "Forbidden." },
                },
              },
            },
            404: {
              description: "User tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "User not found." },
                },
              },
            },
          },
        },
      },

      "/users/{id}/status": {
        patch: {
          tags: ["Users"],
          summary: "Update user active status",
          description: `
Mengaktifkan atau menonaktifkan akun user berdasarkan ID.

**Role akses:**
- KETUA_LPPM

**Catatan:**
- Menggunakan soft-delete via field \`is_active\`.
- \`is_active: true\` → akun aktif (user bisa login).
- \`is_active: false\` → akun dinonaktifkan (user tidak bisa login).
- \`id\` harus berupa angka valid.
    `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID user (harus angka).",
              schema: { type: "number", example: 5 },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  required: ["is_active"],
                  properties: {
                    is_active: {
                      type: "boolean",
                      description:
                        "Status aktif user. true = aktif, false = nonaktif.",
                      example: true,
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Status user berhasil diubah",
              content: {
                "application/json": {
                  examples: {
                    activated: {
                      summary: "Akun diaktifkan",
                      value: {
                        message: "User status updated successfully.",
                        data: {
                          id: 5,
                          name: "Budi Santoso",
                          email: "budi@kampus.ac.id",
                          nidn: "0123456789",
                          fakultas: { id: 1, nama: "Fakultas Teknik" },
                          is_active: true,
                          roles: { id: 3, roles: "DOSEN" },
                        },
                      },
                    },
                    deactivated: {
                      summary: "Akun dinonaktifkan",
                      value: {
                        message: "User status updated successfully.",
                        data: {
                          id: 5,
                          name: "Budi Santoso",
                          email: "budi@kampus.ac.id",
                          nidn: "0123456789",
                          fakultas: { id: 1, nama: "Fakultas Teknik" },
                          is_active: false,
                          roles: { id: 3, roles: "DOSEN" },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: "ID tidak valid",
              content: {
                "application/json": {
                  example: { message: "Invalid user id." },
                },
              },
            },
            401: {
              description:
                "Unauthorized — token tidak valid atau tidak dikirim",
              content: {
                "application/json": {
                  example: { message: "Unauthorized." },
                },
              },
            },
            403: {
              description: "Forbidden — bukan KETUA_LPPM",
              content: {
                "application/json": {
                  example: { message: "Forbidden." },
                },
              },
            },
            404: {
              description: "User tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "User not found." },
                },
              },
            },
          },
        },
      },

      /** ================= PROPOSAL ================= */
      "/proposals": {
        post: {
          tags: ["Proposal"],
          summary: "Buat proposal baru",
          description: `
Endpoint untuk membuat proposal penelitian baru.

**Role akses:**
- DOSEN

**Catatan:**
- Request menggunakan **multipart/form-data** karena terdapat upload file proposal dan RAB.
- Jika \`is_draft: true\`, file tidak wajib diunggah. Data disimpan sebagai draf.
- Jika \`is_draft: false\` (submit), file **proposal** dan **RAB** wajib diunggah.
- File \`proposal_file\` hanya boleh PDF.
- File \`rab_file\` boleh PDF atau Excel.
- Field \`funding_request_amount\` menerima string atau number, akan dikonversi ke number.
          `,
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  required: ["title", "skema"],
                  properties: {
                    title: {
                      type: "string",
                      example: "Penelitian AI untuk Pertanian",
                      description:
                        "Judul proposal, min 5 karakter, maks 255 karakter.",
                    },
                    faculty: {
                      type: "string",
                      example: "Teknik",
                      description: "Opsional, maks 100 karakter.",
                    },
                    skema: {
                      type: "string",
                      example: "Penelitian Pengembangan",
                      description:
                        "Wajib. Nama skema dari master referensi — ambil dari `GET /referensi/SKEMA` (hanya nilai aktif yang diterima; nilai di luar master → 400).",
                    },
                    sumber_data_penelitian: {
                      type: "string",
                      example: "Survei lapangan dan data BPS",
                      description: "Opsional.",
                    },
                    detail_sumber_penelitian: {
                      type: "string",
                      example:
                        "Data dikumpulkan melalui survei lapangan kepada 120 petani serta data sekunder dari BPS.",
                      description:
                        "Maks 2000 karakter. **Wajib diisi saat submit** (`is_draft=false`); boleh kosong saat simpan draft.",
                    },
                    tujuan_penelitian: {
                      type: "string",
                      example:
                        "Mengembangkan model deteksi hama yang akurat dan mudah diakses petani.",
                      description:
                        "Maks 2000 karakter. **Wajib diisi saat submit** (`is_draft=false`); boleh kosong saat simpan draft.",
                    },
                    metode_penelitian: {
                      type: "string",
                      example:
                        "Penelitian kuantitatif dengan pendekatan CNN dan validasi lapangan.",
                      description:
                        "Maks 2000 karakter. **Wajib diisi saat submit** (`is_draft=false`); boleh kosong saat simpan draft.",
                    },
                    abstrak: {
                      type: "string",
                      example:
                        "Penelitian ini mengembangkan deteksi hama padi menggunakan deep learning...",
                      description:
                        "Maks 2000 karakter. **Wajib diisi saat submit** (`is_draft=false`); boleh kosong saat simpan draft.",
                    },
                    instansi: {
                      type: "string",
                      example: "Kementerian Pertanian",
                      description: "Opsional.",
                    },
                    dosen_terlibat: {
                      type: "string",
                      example: "Dr. Budi, Dr. Sari",
                      description: "Opsional. Daftar dosen terlibat.",
                    },
                    nidn_dosen_terlibat: {
                      type: "string",
                      example: "0123456789, 9876543210",
                      description: "Opsional. Daftar NIDN dosen terlibat.",
                    },
                    nama_anggota: {
                      type: "string",
                      example: "Andi, Bunga",
                      description: "Opsional. Daftar nama anggota mahasiswa.",
                    },
                    nim_anggota: {
                      type: "string",
                      example: "2020123456, 2020123457",
                      description: "Opsional. Daftar NIM anggota mahasiswa.",
                    },
                    funding_request_amount: {
                      type: "number",
                      example: 15000000,
                      description: "Jumlah pendanaan yang diminta. Default 0.",
                    },
                    is_draft: {
                      type: "boolean",
                      example: false,
                      description:
                        "Jika true, disimpan sebagai draf. Default false.",
                    },
                    proposal_file: {
                      type: "string",
                      format: "binary",
                      description:
                        "File proposal (PDF). Wajib jika bukan draf.",
                    },
                    rab_file: {
                      type: "string",
                      format: "binary",
                      description:
                        "File RAB (PDF atau Excel). Wajib jika bukan draf.",
                    },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Proposal berhasil dibuat / Draf berhasil disimpan",
              content: {
                "application/json": {
                  examples: {
                    submitted: {
                      summary: "Proposal berhasil dikirim",
                      value: {
                        message: "Proposal berhasil dikirim.",
                        data: {
                          id: 1,
                          title: "Penelitian AI untuk Pertanian",
                          lead_researcher_id: 3,
                          faculty: "Teknik",
                          skema: "PENELITIAN_PENGEMBANGAN",
                          sumber_data_penelitian:
                            "Survei lapangan dan data BPS",
                          instansi: "Kementerian Pertanian",
                          dosen_terlibat: "Dr. Budi, Dr. Sari",
                          nidn_dosen_terlibat: "0123456789, 9876543210",
                          nama_anggota: "Andi, Bunga",
                          nim_anggota: "2020123456, 2020123457",
                          funding_request_amount: 15000000,
                          status: "SUBMITTED",
                          proposal_file_path:
                            "https://storage.example.com/proposals/3_1234567890_proposal.pdf",
                          rab_file_path:
                            "https://storage.example.com/rabs/3_1234567890_rab.pdf",
                          submitted_at: "2026-03-07T10:00:00.000Z",
                          created_at: "2026-03-07T09:00:00.000Z",
                          updated_at: "2026-03-07T10:00:00.000Z",
                        },
                      },
                    },
                    draft: {
                      summary: "Draf berhasil disimpan",
                      value: {
                        message: "Draf berhasil disimpan.",
                        data: {
                          id: 2,
                          title: "Penelitian AI untuk Pertanian",
                          lead_researcher_id: 3,
                          faculty: "Teknik",
                          skema: "PENELITIAN_PENGEMBANGAN",
                          sumber_data_penelitian:
                            "Survei lapangan dan data BPS",
                          instansi: "Kementerian Pertanian",
                          dosen_terlibat: "Dr. Budi, Dr. Sari",
                          nidn_dosen_terlibat: "0123456789, 9876543210",
                          nama_anggota: "Andi, Bunga",
                          nim_anggota: "2020123456, 2020123457",
                          funding_request_amount: 15000000,
                          status: "DRAFT",
                          proposal_file_path: null,
                          rab_file_path: null,
                          submitted_at: null,
                          created_at: "2026-03-07T09:00:00.000Z",
                          updated_at: "2026-03-07T09:00:00.000Z",
                        },
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi gagal atau file wajib tidak diunggah",
              content: {
                "application/json": {
                  examples: {
                    validationFail: {
                      summary: "Validasi data gagal",
                      value: {
                        message: "Validasi data gagal.",
                        errors: {
                          title: ["Judul proposal minimal 5 karakter."],
                        },
                      },
                    },
                    fileMissing: {
                      summary: "File wajib tidak diunggah saat submit",
                      value: {
                        message:
                          "File Proposal dan RAB wajib diunggah untuk melakukan Submit.",
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            403: {
              description: "Forbidden — role tidak memiliki akses",
              content: {
                "application/json": {
                  example: { message: "Forbidden: insufficient role" },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat menyimpan proposal.",
                  },
                },
              },
            },
          },
        },
        get: {
          tags: ["Proposal"],
          summary: "Ambil daftar proposal (pagination)",
          description: `
Endpoint untuk mengambil daftar proposal dengan pagination.

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM
- REVIEWER
- REVIEWER_EKSTERNAL
- DOSEN (hanya proposal miliknya)
- REVIEWER_EKSTERNAL

**Catatan:**
- Jumlah data per halaman tetap **5 data**.
- Gunakan query \`page\` untuk berpindah halaman.
- Gunakan query \`search\` untuk mencari berdasarkan judul, skema, fakultas, nama dosen, atau NIDN/NIP.
- Gunakan query \`status\` untuk filter status proposal (misalnya \`ADMIN_VERIFIED\` saat proses assign reviewer).
- Setiap proposal menyertakan \`assigned_reviewer\` — nama reviewer hasil plotting (auto atau manual); \`null\` bila belum terplot.
- Membutuhkan autentikasi JWT.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "page",
              in: "query",
              required: false,
              schema: {
                type: "integer",
                minimum: 1,
                default: 1,
              },
              description: "Nomor halaman (default 1).",
            },
            {
              name: "search",
              in: "query",
              required: false,
              schema: {
                type: "string",
                example: "dosen a",
              },
              description:
                "Kata kunci pencarian untuk judul, skema, fakultas, nama dosen, atau NIDN/NIP.",
            },
            {
              name: "status",
              in: "query",
              required: false,
              schema: {
                type: "string",
                enum: [
                  "DRAFT",
                  "SUBMITTED",
                  "ADMIN_VERIFIED",
                  "UNDER_REVIEW",
                  "REVISION",
                  "REVIEW_DONE",
                  "ACCEPTED",
                  "REJECTED",
                ],
                example: "ADMIN_VERIFIED",
              },
              description: "Filter berdasarkan status proposal.",
            },
          ],
          responses: {
            200: {
              description: "Berhasil mengambil daftar proposal",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil daftar proposal.",
                    data: [
                      {
                        id: 1,
                        title: "Penelitian AI untuk Pertanian",
                        lead_researcher_id: 3,
                        user: {
                          name: "Dosen A",
                          nidn_nip: "0123456789",
                        },
                        faculty: "Teknik",
                        skema: "PENELITIAN_PENGEMBANGAN",
                        funding_request_amount: 15000000,
                        status: "SUBMITTED",
                        proposal_file_path:
                          "https://storage.example.com/proposals/3_1234567890_proposal.pdf",
                        rab_file_path:
                          "https://storage.example.com/rabs/3_1234567890_rab.pdf",
                        submitted_at: "2026-03-07T10:00:00.000Z",
                        created_at: "2026-03-07T09:00:00.000Z",
                        updated_at: "2026-03-07T10:00:00.000Z",
                        assigned_reviewer: {
                          name: "Dr. Budi Santoso",
                          assigned_at: "2026-03-08T02:15:00.000Z",
                        },
                      },
                    ],
                    meta: {
                      totalData: 12,
                      totalPages: 3,
                      currentPage: 1,
                      limit: 5,
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi query gagal",
              content: {
                "application/json": {
                  example: {
                    message: "Validasi query gagal.",
                    errors: {
                      page: ["page minimal 1."],
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            403: {
              description: "Forbidden — role tidak memiliki akses",
              content: {
                "application/json": {
                  example: { message: "Forbidden: insufficient role" },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengambil data proposal.",
                  },
                },
              },
            },
          },
        },
      },

      "/getAllProposals": {
        get: {
          deprecated: true,
          tags: ["Proposal"],
          summary:
            "[Deprecated] Ambil daftar proposal (gunakan GET /proposals)",
          description: `
Endpoint untuk mengambil daftar proposal dengan pagination.

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM
- REVIEWER
- REVIEWER_EKSTERNAL

**Catatan:**
- Jumlah data per halaman tetap **5 data**.
- Gunakan query \`page\` untuk berpindah halaman.
- Gunakan query \`search\` untuk mencari berdasarkan judul, skema, fakultas, nama dosen, atau NIDN/NIP.
- Gunakan query \`status\` untuk filter status proposal (misalnya \`ADMIN_VERIFIED\` saat proses assign reviewer).
- Membutuhkan autentikasi JWT.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "page",
              in: "query",
              required: false,
              schema: {
                type: "integer",
                minimum: 1,
                default: 1,
              },
              description: "Nomor halaman (default 1).",
            },
            {
              name: "search",
              in: "query",
              required: false,
              schema: {
                type: "string",
                example: "dosen a",
              },
              description:
                "Kata kunci pencarian untuk judul, skema, fakultas, nama dosen, atau NIDN/NIP.",
            },
            {
              name: "status",
              in: "query",
              required: false,
              schema: {
                type: "string",
                enum: [
                  "DRAFT",
                  "SUBMITTED",
                  "ADMIN_VERIFIED",
                  "UNDER_REVIEW",
                  "REVISION",
                  "REVIEW_DONE",
                  "ACCEPTED",
                  "REJECTED",
                ],
                example: "ADMIN_VERIFIED",
              },
              description: "Filter berdasarkan status proposal.",
            },
          ],
          responses: {
            200: {
              description: "Berhasil mengambil daftar proposal",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil daftar proposal.",
                    data: [
                      {
                        id: 1,
                        title: "Penelitian AI untuk Pertanian",
                        lead_researcher_id: 3,
                        user: {
                          name: "Dosen A",
                          nidn_nip: "0123456789",
                        },
                        faculty: "Teknik",
                        skema: "PENELITIAN_PENGEMBANGAN",
                        funding_request_amount: 15000000,
                        status: "SUBMITTED",
                        proposal_file_path:
                          "https://storage.example.com/proposals/3_1234567890_proposal.pdf",
                        rab_file_path:
                          "https://storage.example.com/rabs/3_1234567890_rab.pdf",
                        submitted_at: "2026-03-07T10:00:00.000Z",
                        created_at: "2026-03-07T09:00:00.000Z",
                        updated_at: "2026-03-07T10:00:00.000Z",
                      },
                      {
                        id: 2,
                        title: "Pengembangan IoT untuk Smart Campus",
                        lead_researcher_id: 4,
                        user: {
                          name: "Dosen B",
                          nidn_nip: "9876543210",
                        },
                        faculty: "MIPA",
                        skema: "Penelitian Terapan",
                        funding_request_amount: 20000000,
                        status: "DRAFT",
                        proposal_file_path: null,
                        rab_file_path: null,
                        submitted_at: null,
                        created_at: "2026-03-06T08:00:00.000Z",
                        updated_at: "2026-03-06T08:00:00.000Z",
                      },
                    ],
                    meta: {
                      totalData: 12,
                      totalPages: 3,
                      currentPage: 1,
                      limit: 5,
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi query gagal",
              content: {
                "application/json": {
                  example: {
                    message: "Validasi query gagal.",
                    errors: {
                      page: ["page minimal 1."],
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            403: {
              description: "Forbidden — role tidak memiliki akses",
              content: {
                "application/json": {
                  example: { message: "Forbidden: insufficient role" },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengambil data proposal.",
                  },
                },
              },
            },
          },
        },
      },

      "/proposals/me": {
        get: {
          tags: ["Proposal"],
          summary: "Ambil daftar proposal milik dosen yang login",
          description: `
Endpoint untuk mengambil daftar proposal milik user yang sedang login (role DOSEN).

**Role akses:**
- DOSEN

**Catatan:**
- Jumlah data per halaman tetap **5 data**.
- Gunakan query \`page\` untuk pagination.
- Gunakan query \`search\` untuk pencarian berdasarkan judul, skema, atau fakultas.
- Gunakan query \`status\` untuk filter status proposal milik dosen.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "page",
              in: "query",
              required: false,
              schema: {
                type: "integer",
                minimum: 1,
                default: 1,
              },
              description: "Nomor halaman (default 1).",
            },
            {
              name: "search",
              in: "query",
              required: false,
              schema: {
                type: "string",
                example: "ai",
              },
              description: "Pencarian untuk judul, skema, atau fakultas.",
            },
            {
              name: "status",
              in: "query",
              required: false,
              schema: {
                type: "string",
                enum: [
                  "DRAFT",
                  "SUBMITTED",
                  "ADMIN_VERIFIED",
                  "UNDER_REVIEW",
                  "REVISION",
                  "REVIEW_DONE",
                  "ACCEPTED",
                  "REJECTED",
                ],
                example: "DRAFT",
              },
              description: "Filter berdasarkan status proposal.",
            },
          ],
          responses: {
            200: {
              description: "Berhasil mengambil daftar proposal saya",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil daftar proposal saya.",
                    data: [
                      {
                        id: 1,
                        title: "Penelitian AI untuk Pertanian",
                        lead_researcher_id: 3,
                        user: {
                          name: "Dosen A",
                          nidn_nip: "0123456789",
                        },
                        faculty: "Teknik",
                        skema: "PENELITIAN_PENGEMBANGAN",
                        sumber_data_penelitian: "Survei lapangan dan data BPS",
                        instansi: "Kementerian Pertanian",
                        funding_request_amount: 15000000,
                        status: "DRAFT",
                        proposal_file_path: null,
                        rab_file_path: null,
                        submitted_at: null,
                        created_at: "2026-03-07T09:00:00.000Z",
                        updated_at: "2026-03-07T09:00:00.000Z",
                      },
                    ],
                    meta: {
                      totalData: 4,
                      totalPages: 1,
                      currentPage: 1,
                      limit: 5,
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi query gagal",
              content: {
                "application/json": {
                  example: {
                    message: "Validasi query gagal.",
                    errors: {
                      page: ["page minimal 1."],
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            403: {
              description: "Forbidden — role tidak memiliki akses",
              content: {
                "application/json": {
                  example: { message: "Forbidden: insufficient role" },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengambil data proposal saya.",
                  },
                },
              },
            },
          },
        },
      },

      "/proposals/assigned": {
        get: {
          tags: ["Proposal"],
          summary: "Ambil daftar tugas proposal reviewer yang login",
          description: `
Endpoint untuk mengambil daftar proposal yang **ditugaskan** ke reviewer yang sedang login.

**Role akses:**
- REVIEWER
- REVIEWER_EKSTERNAL

**Catatan:**
- Jumlah data per halaman tetap **5 data**.
- Secara default hanya menampilkan proposal dengan status \`UNDER_REVIEW\`.
- Query \`status\` bisa dipakai jika perlu melihat assignment pada status lain.
- Data cocok untuk kebutuhan tabel FE reviewer (judul penelitian/proposal, file proposal, file RAB, peneliti).
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "page",
              in: "query",
              required: false,
              schema: {
                type: "integer",
                minimum: 1,
                default: 1,
              },
              description: "Nomor halaman (default 1).",
            },
            {
              name: "search",
              in: "query",
              required: false,
              schema: {
                type: "string",
                example: "ai",
              },
              description:
                "Pencarian untuk judul, skema, fakultas, nama dosen, atau NIDN/NIP.",
            },
            {
              name: "status",
              in: "query",
              required: false,
              schema: {
                type: "string",
                enum: [
                  "DRAFT",
                  "SUBMITTED",
                  "ADMIN_VERIFIED",
                  "UNDER_REVIEW",
                  "REVISION",
                  "REVIEW_DONE",
                  "ACCEPTED",
                  "REJECTED",
                ],
                example: "UNDER_REVIEW",
              },
              description:
                "Filter status proposal. Jika tidak dikirim, default `UNDER_REVIEW`.",
            },
          ],
          responses: {
            200: {
              description: "Berhasil mengambil daftar tugas proposal reviewer",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Berhasil mengambil daftar proposal tugas reviewer.",
                    data: [
                      {
                        id: 21,
                        title: "Penelitian AI untuk Pertanian",
                        lead_researcher_id: 3,
                        user: {
                          name: "Dosen A",
                          nidn_nip: "0123456789",
                        },
                        faculty: "Teknik",
                        skema: "PENELITIAN_PENGEMBANGAN",
                        funding_request_amount: 15000000,
                        status: "UNDER_REVIEW",
                        proposal_file_path:
                          "https://storage.example.com/proposals/3_1234567890_proposal.pdf",
                        rab_file_path:
                          "https://storage.example.com/rabs/3_1234567890_rab.pdf",
                        submitted_at: "2026-03-07T10:00:00.000Z",
                        assigned_at: "2026-03-08T09:30:00.000Z",
                        created_at: "2026-03-07T09:00:00.000Z",
                        updated_at: "2026-03-08T09:35:00.000Z",
                      },
                    ],
                    meta: {
                      totalData: 4,
                      totalPages: 1,
                      currentPage: 1,
                      limit: 5,
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi query gagal",
              content: {
                "application/json": {
                  example: {
                    message: "Validasi query gagal.",
                    errors: {
                      page: ["page minimal 1."],
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            403: {
              description: "Forbidden — role tidak memiliki akses",
              content: {
                "application/json": {
                  example: { message: "Forbidden: insufficient role" },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengambil data tugas proposal reviewer.",
                  },
                },
              },
            },
          },
        },
      },

      "/proposals/{id}": {
        get: {
          tags: ["Proposal"],
          summary: "Ambil proposal berdasarkan ID",
          description: `
Endpoint untuk mengambil detail satu proposal berdasarkan ID.

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM
- DOSEN (hanya pemilik proposal)
- REVIEWER
- REVIEWER_EKSTERNAL

**Catatan:**
- Parameter \`id\` harus berupa angka valid.
- Jika proposal tidak ditemukan, mengembalikan 404.
- Role DOSEN hanya dapat melihat proposal miliknya sendiri.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID proposal",
              schema: {
                type: "integer",
                example: 1,
              },
            },
          ],
          responses: {
            200: {
              description: "Berhasil mengambil proposal",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil proposal.",
                    data: {
                      id: 1,
                      title: "Penelitian AI untuk Pertanian",
                      lead_researcher_id: 3,
                      user: {
                        id: 3,
                        name: "Dosen A",
                        email: "dosen@kampus.ac.id",
                        nidn_nip: "0123456789",
                      },
                      faculty: "Teknik",
                      skema: "PENELITIAN_PENGEMBANGAN",
                      sumber_data_penelitian: "Survei lapangan dan data BPS",
                      instansi: "Kementerian Pertanian",
                      dosen_terlibat: "Dr. Budi, Dr. Sari",
                      nidn_dosen_terlibat: "0123456789, 9876543210",
                      nama_anggota: "Andi, Bunga",
                      nim_anggota: "2020123456, 2020123457",
                      funding_request_amount: 15000000,
                      status: "SUBMITTED",
                      proposal_file_path:
                        "https://storage.example.com/proposals/3_1234567890_proposal.pdf",
                      rab_file_path:
                        "https://storage.example.com/rabs/3_1234567890_rab.pdf",
                      submitted_at: "2026-03-07T10:00:00.000Z",
                      created_at: "2026-03-07T09:00:00.000Z",
                      updated_at: "2026-03-07T10:00:00.000Z",
                    },
                  },
                },
              },
            },
            400: {
              description: "ID proposal tidak valid",
              content: {
                "application/json": {
                  example: { message: "ID proposal tidak valid." },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            403: {
              description:
                "Forbidden — role tidak memiliki akses atau bukan pemilik proposal",
              content: {
                "application/json": {
                  examples: {
                    insufficientRole: {
                      value: { message: "Forbidden: insufficient role" },
                    },
                    notOwner: {
                      value: {
                        message:
                          "Anda tidak memiliki izin untuk melihat proposal ini.",
                      },
                    },
                  },
                },
              },
            },
            404: {
              description: "Proposal tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "Proposal tidak ditemukan." },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengambil data proposal.",
                  },
                },
              },
            },
          },
        },
        put: {
          tags: ["Proposal"],
          summary: "Edit proposal",
          description: `
Endpoint untuk mengedit proposal yang sudah ada.

**Role akses:**
- DOSEN

**Catatan:**
- Hanya **lead researcher** (pemilik proposal) yang dapat mengedit.
- Hanya proposal dengan status **DRAFT** yang dapat diedit.
- Request menggunakan **multipart/form-data** karena terdapat upload file.
- Semua field bersifat opsional (partial update).
- Jika \`is_draft: false\`, file proposal dan RAB wajib tersedia (bisa file lama atau baru).
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID proposal",
              schema: { type: "integer", example: 1 },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  properties: {
                    title: {
                      type: "string",
                      example: "Penelitian AI untuk Pertanian (Revisi)",
                      description:
                        "Opsional, min 5 karakter, maks 255 karakter.",
                    },
                    faculty: {
                      type: "string",
                      example: "Teknik",
                      description: "Opsional, maks 100 karakter.",
                    },
                    skema: {
                      type: "string",
                      example: "Penelitian Pengembangan",
                      description:
                        "Opsional. Nama skema dari `GET /referensi/SKEMA` — hanya nilai aktif yang diterima.",
                    },
                    funding_request_amount: {
                      type: "number",
                      example: 20000000,
                      description: "Opsional. Jumlah pendanaan yang diminta.",
                    },
                    dosen_terlibat: {
                      type: "string",
                      example: "Dr. Budi, Dr. Sari",
                      description: "Opsional. Daftar dosen terlibat.",
                    },
                    nidn_dosen_terlibat: {
                      type: "string",
                      example: "0123456789, 9876543210",
                      description: "Opsional. Daftar NIDN dosen terlibat.",
                    },
                    nama_anggota: {
                      type: "string",
                      example: "Andi, Bunga",
                      description: "Opsional. Daftar nama anggota mahasiswa.",
                    },
                    nim_anggota: {
                      type: "string",
                      example: "2020123456, 2020123457",
                      description: "Opsional. Daftar NIM anggota mahasiswa.",
                    },
                    is_draft: {
                      type: "boolean",
                      example: true,
                      description:
                        "Opsional. Jika false, proposal langsung disubmit.",
                    },
                    proposal_file: {
                      type: "string",
                      format: "binary",
                      description: "File proposal baru (opsional).",
                    },
                    rab_file: {
                      type: "string",
                      format: "binary",
                      description: "File RAB baru (opsional).",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Proposal berhasil diperbarui",
              content: {
                "application/json": {
                  examples: {
                    updated: {
                      summary: "Proposal diperbarui (tetap draft)",
                      value: {
                        message: "Proposal berhasil diperbarui.",
                        data: {
                          id: 1,
                          title: "Penelitian AI untuk Pertanian (Revisi)",
                          lead_researcher_id: 3,
                          faculty: "Teknik",
                          skema: "PENELITIAN_PENGEMBANGAN",
                          dosen_terlibat: "Dr. Budi, Dr. Sari",
                          nidn_dosen_terlibat: "0123456789, 9876543210",
                          nama_anggota: "Andi, Bunga",
                          nim_anggota: "2020123456, 2020123457",
                          funding_request_amount: 20000000,
                          status: "DRAFT",
                          proposal_file_path: null,
                          rab_file_path: null,
                          submitted_at: null,
                          created_at: "2026-03-07T09:00:00.000Z",
                          updated_at: "2026-03-08T10:00:00.000Z",
                          file_info: {
                            proposal_file: {
                              previous_path:
                                "https://storage.example.com/proposals/3_1234567890_proposal_lama.pdf",
                              previous_name: "3_1234567890_proposal_lama.pdf",
                              current_path:
                                "https://storage.example.com/proposals/3_1234567890_proposal_lama.pdf",
                              current_name: "3_1234567890_proposal_lama.pdf",
                              replaced: false,
                            },
                            rab_file: {
                              previous_path:
                                "https://storage.example.com/rabs/3_1234567890_rab_lama.pdf",
                              previous_name: "3_1234567890_rab_lama.pdf",
                              current_path:
                                "https://storage.example.com/rabs/3_1234567890_rab_lama.pdf",
                              current_name: "3_1234567890_rab_lama.pdf",
                              replaced: false,
                            },
                          },
                        },
                      },
                    },
                    updatedAndSubmitted: {
                      summary: "Proposal diperbarui dan disubmit",
                      value: {
                        message: "Proposal berhasil diperbarui dan dikirim.",
                        data: {
                          id: 1,
                          title: "Penelitian AI untuk Pertanian (Revisi)",
                          lead_researcher_id: 3,
                          faculty: "Teknik",
                          skema: "PENELITIAN_PENGEMBANGAN",
                          dosen_terlibat: "Dr. Budi, Dr. Sari",
                          nidn_dosen_terlibat: "0123456789, 9876543210",
                          nama_anggota: "Andi, Bunga",
                          nim_anggota: "2020123456, 2020123457",
                          funding_request_amount: 20000000,
                          status: "SUBMITTED",
                          proposal_file_path:
                            "https://storage.example.com/proposals/3_1234567890_proposal.pdf",
                          rab_file_path:
                            "https://storage.example.com/rabs/3_1234567890_rab.pdf",
                          submitted_at: "2026-03-08T10:00:00.000Z",
                          created_at: "2026-03-07T09:00:00.000Z",
                          updated_at: "2026-03-08T10:00:00.000Z",
                          file_info: {
                            proposal_file: {
                              previous_path:
                                "https://storage.example.com/proposals/3_1234567890_proposal_lama.pdf",
                              previous_name: "3_1234567890_proposal_lama.pdf",
                              current_path:
                                "https://storage.example.com/proposals/3_1234567890_proposal.pdf",
                              current_name: "3_1234567890_proposal.pdf",
                              replaced: true,
                            },
                            rab_file: {
                              previous_path:
                                "https://storage.example.com/rabs/3_1234567890_rab_lama.pdf",
                              previous_name: "3_1234567890_rab_lama.pdf",
                              current_path:
                                "https://storage.example.com/rabs/3_1234567890_rab.pdf",
                              current_name: "3_1234567890_rab.pdf",
                              replaced: true,
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: {
              description:
                "Validasi gagal, status bukan DRAFT, atau file wajib tidak tersedia",
              content: {
                "application/json": {
                  examples: {
                    validationFail: {
                      summary: "Validasi data gagal",
                      value: {
                        message: "Validasi data gagal.",
                        errors: {
                          title: ["Judul proposal minimal 5 karakter."],
                        },
                      },
                    },
                    notDraft: {
                      summary: "Proposal bukan DRAFT",
                      value: {
                        message:
                          "Hanya proposal dengan status DRAFT yang dapat diedit.",
                      },
                    },
                    fileMissing: {
                      summary: "File wajib tidak tersedia saat submit",
                      value: {
                        message:
                          "File Proposal dan RAB wajib diunggah untuk melakukan Submit.",
                      },
                    },
                    invalidId: {
                      summary: "ID tidak valid",
                      value: { message: "ID proposal tidak valid." },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            403: {
              description:
                "Forbidden — bukan pemilik proposal atau role tidak sesuai",
              content: {
                "application/json": {
                  examples: {
                    notOwner: {
                      summary: "Bukan pemilik proposal",
                      value: {
                        message:
                          "Anda tidak memiliki izin untuk mengedit proposal ini.",
                      },
                    },
                    insufficientRole: {
                      summary: "Role tidak memiliki akses",
                      value: {
                        message: "Forbidden: insufficient role",
                      },
                    },
                  },
                },
              },
            },
            404: {
              description: "Proposal tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "Proposal tidak ditemukan." },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengedit proposal.",
                  },
                },
              },
            },
          },
        },
        delete: {
          tags: ["Proposal"],
          summary: "Hapus proposal",
          description: `
Endpoint untuk menghapus proposal.

**Role akses:**
- DOSEN

**Catatan:**
- Hanya **lead researcher** (pemilik proposal) yang dapat menghapus.
- Hanya proposal dengan status **DRAFT** yang dapat dihapus.
- Penghapusan bersifat **permanent** (hard delete).
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID proposal",
              schema: { type: "integer", example: 1 },
            },
          ],
          responses: {
            200: {
              description: "Proposal berhasil dihapus",
              content: {
                "application/json": {
                  example: { message: "Proposal berhasil dihapus." },
                },
              },
            },
            400: {
              description: "ID tidak valid atau proposal bukan status DRAFT",
              content: {
                "application/json": {
                  examples: {
                    invalidId: {
                      summary: "ID tidak valid",
                      value: { message: "ID proposal tidak valid." },
                    },
                    notDraft: {
                      summary: "Proposal bukan DRAFT",
                      value: {
                        message:
                          "Hanya proposal dengan status DRAFT yang dapat dihapus.",
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            403: {
              description: "Forbidden — bukan pemilik proposal",
              content: {
                "application/json": {
                  examples: {
                    notOwner: {
                      summary: "Bukan pemilik proposal",
                      value: {
                        message:
                          "Anda tidak memiliki izin untuk menghapus proposal ini.",
                      },
                    },
                    insufficientRole: {
                      summary: "Role tidak memiliki akses",
                      value: {
                        message: "Forbidden: insufficient role",
                      },
                    },
                  },
                },
              },
            },
            404: {
              description: "Proposal tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "Proposal tidak ditemukan." },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat menghapus proposal.",
                  },
                },
              },
            },
          },
        },
      },

      "/proposals/{id}/submit": {
        patch: {
          tags: ["Proposal"],
          summary: "Submit proposal",
          description: `
Endpoint untuk mengirim (submit) proposal ke pihak Admin/Reviewer.

**Role akses:**
- DOSEN

**Catatan:**
- Hanya **lead researcher** (pemilik proposal) yang dapat mengirim.
- Hanya proposal dengan status **DRAFT** atau **REVISION** yang dapat disubmit.
- File **proposal** dan **RAB** harus sudah diunggah sebelum submit.
- Status akan berubah menjadi \`SUBMITTED\`.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID proposal",
              schema: { type: "integer", example: 1 },
            },
          ],
          responses: {
            200: {
              description: "Proposal berhasil disubmit",
              content: {
                "application/json": {
                  example: {
                    message: "Proposal berhasil disubmit.",
                    data: {
                      id: 1,
                      title: "Penelitian AI untuk Pertanian",
                      lead_researcher_id: 3,
                      faculty: "Teknik",
                      skema: "PENELITIAN_PENGEMBANGAN",
                      funding_request_amount: 15000000,
                      status: "SUBMITTED",
                      proposal_file_path:
                        "https://storage.example.com/proposals/3_1234567890_proposal.pdf",
                      rab_file_path:
                        "https://storage.example.com/rabs/3_1234567890_rab.pdf",
                      submitted_at: "2026-03-08T10:00:00.000Z",
                      created_at: "2026-03-07T09:00:00.000Z",
                      updated_at: "2026-03-08T10:00:00.000Z",
                    },
                  },
                },
              },
            },
            400: {
              description:
                "ID tidak valid, status tidak sesuai, atau file belum diunggah",
              content: {
                "application/json": {
                  examples: {
                    invalidId: {
                      summary: "ID tidak valid",
                      value: { message: "ID proposal tidak valid." },
                    },
                    wrongStatus: {
                      summary: "Status tidak memungkinkan submit",
                      value: {
                        message:
                          "Hanya proposal dengan status DRAFT atau REVISION yang dapat disubmit.",
                      },
                    },
                    fileMissing: {
                      summary: "File belum diunggah",
                      value: {
                        message:
                          "File Proposal dan RAB wajib diunggah sebelum melakukan Submit.",
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            403: {
              description: "Forbidden — bukan pemilik proposal",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Anda tidak memiliki izin untuk mengirim proposal ini.",
                  },
                },
              },
            },
            404: {
              description: "Proposal tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "Proposal tidak ditemukan." },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengirim proposal.",
                  },
                },
              },
            },
          },
        },
      },

      "/proposals/{id}/status": {
        patch: {
          tags: ["Proposal"],
          summary: "Update status proposal",
          description: `
Endpoint untuk mengubah status proposal oleh Admin atau Reviewer.

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM
- REVIEWER
- REVIEWER_EKSTERNAL

**Transisi status yang diperbolehkan:**

| Role | Dari Status | Ke Status |
|------|-------------|------------|
| KETUA_LPPM | SUBMITTED | ADMIN_VERIFIED, REJECTED |
| KETUA_LPPM | REVIEW_DONE | ACCEPTED, REJECTED |
| STAFF_LPPM | SUBMITTED | ADMIN_VERIFIED, REJECTED |
| REVIEWER / REVIEWER_EKSTERNAL | ADMIN_VERIFIED | UNDER_REVIEW |
| REVIEWER / REVIEWER_EKSTERNAL | UNDER_REVIEW | REVISION |

**Alur keputusan:**
- Reviewer hanya memberikan **rekomendasi** melalui endpoint evaluate: \`APPROVED\` → status \`REVIEW_DONE\` (menunggu keputusan akhir), \`REJECTED\` → \`REJECTED\` (final), revisi → \`REVISION\`.
- **Keputusan akhir (ACCEPTED/REJECTED) hanya oleh KETUA_LPPM** dari status \`REVIEW_DONE\`.

**Catatan:**
- Keputusan admin (KETUA_LPPM/STAFF_LPPM) **tidak** mencatat riwayat review di tabel \`ProposalReviews\` — riwayat review hanya berisi catatan reviewer asli.
- Notifikasi otomatis akan dikirim ke lead researcher.
- **Otomatisasi ACCEPTED:** Jika status diubah menjadi \`ACCEPTED\`, sistem akan otomatis membuat record di tabel \`PengabdianProjects\` (status: \`PENDING\`, disbursement: \`DISETUJUI\` — anggaran langsung disetujui dan dilempar ke Keuangan untuk pencairan, tanpa tahap persetujuan kedua) dan membuat 4 tahapan milestone default (\`Penandatanganan Kontrak\`, \`Laporan Kemajuan 1 & 2\`, \`Laporan Akhir\`).
- Field \`notes\` bersifat opsional, maks 500 karakter.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID proposal",
              schema: { type: "integer", example: 1 },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  required: ["status"],
                  properties: {
                    status: {
                      type: "string",
                      enum: [
                        "ADMIN_VERIFIED",
                        "UNDER_REVIEW",
                        "REVISION",
                        "REVIEW_DONE",
                        "ACCEPTED",
                        "REJECTED",
                      ],
                      example: "ADMIN_VERIFIED",
                      description:
                        "Status baru. Harus sesuai transisi yang diperbolehkan berdasarkan role.",
                    },
                    notes: {
                      type: "string",
                      example:
                        "Proposal sudah memenuhi persyaratan administratif.",
                      description:
                        "Opsional. Catatan reviewer, maks 500 karakter.",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Status proposal berhasil diubah",
              content: {
                "application/json": {
                  examples: {
                    adminVerified: {
                      summary: "Admin verifikasi proposal",
                      value: {
                        message:
                          "Status proposal berhasil diubah dari SUBMITTED ke ADMIN_VERIFIED.",
                        data: {
                          id: 1,
                          title: "Penelitian AI untuk Pertanian",
                          lead_researcher_id: 3,
                          faculty: "Teknik",
                          skema: "PENELITIAN_PENGEMBANGAN",
                          funding_request_amount: 15000000,
                          status: "ADMIN_VERIFIED",
                          proposal_file_path:
                            "https://storage.example.com/proposals/3_1234567890_proposal.pdf",
                          rab_file_path:
                            "https://storage.example.com/rabs/3_1234567890_rab.pdf",
                          submitted_at: "2026-03-07T10:00:00.000Z",
                          created_at: "2026-03-07T09:00:00.000Z",
                          updated_at: "2026-03-08T11:00:00.000Z",
                        },
                      },
                    },
                    accepted: {
                      summary: "Reviewer menerima proposal",
                      value: {
                        message:
                          "Status proposal berhasil diubah dari UNDER_REVIEW ke ACCEPTED. Proyek pengabdian dan milestone telah dibuat otomatis.",
                        data: {
                          id: 1,
                          title: "Penelitian AI untuk Pertanian",
                          lead_researcher_id: 3,
                          faculty: "Teknik",
                          skema: "PENELITIAN_PENGEMBANGAN",
                          funding_request_amount: 15000000,
                          status: "ACCEPTED",
                          proposal_file_path:
                            "https://storage.example.com/proposals/3_1234567890_proposal.pdf",
                          rab_file_path:
                            "https://storage.example.com/rabs/3_1234567890_rab.pdf",
                          submitted_at: "2026-03-07T10:00:00.000Z",
                          created_at: "2026-03-07T09:00:00.000Z",
                          updated_at: "2026-03-08T14:00:00.000Z",
                        },
                      },
                    },
                    revision: {
                      summary: "Reviewer meminta revisi",
                      value: {
                        message:
                          "Status proposal berhasil diubah dari UNDER_REVIEW ke REVISION.",
                        data: {
                          id: 1,
                          title: "Penelitian AI untuk Pertanian",
                          lead_researcher_id: 3,
                          status: "REVISION",
                          updated_at: "2026-03-08T14:00:00.000Z",
                        },
                      },
                    },
                  },
                },
              },
            },
            400: {
              description:
                "Validasi gagal atau transisi status tidak diperbolehkan",
              content: {
                "application/json": {
                  examples: {
                    invalidId: {
                      summary: "ID tidak valid",
                      value: { message: "ID proposal tidak valid." },
                    },
                    validationFail: {
                      summary: "Validasi data gagal",
                      value: {
                        message: "Validasi data gagal.",
                        errors: {
                          status: [
                            "Status tidak valid. Status yang diperbolehkan: ADMIN_VERIFIED, UNDER_REVIEW, REVISION, ACCEPTED, REJECTED.",
                          ],
                        },
                      },
                    },
                    invalidTransition: {
                      summary: "Transisi status tidak diperbolehkan",
                      value: {
                        message:
                          "Tidak dapat mengubah status dari SUBMITTED ke ACCEPTED dengan role REVIEWER.",
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            403: {
              description:
                "Forbidden — role tidak memiliki izin mengubah status",
              content: {
                "application/json": {
                  examples: {
                    noPermission: {
                      summary: "Role tidak punya izin",
                      value: {
                        message:
                          "Role Anda tidak memiliki izin untuk mengubah status proposal.",
                      },
                    },
                    insufficientRole: {
                      summary: "Role tidak memiliki akses endpoint",
                      value: {
                        message: "Forbidden: insufficient role",
                      },
                    },
                  },
                },
              },
            },
            404: {
              description: "Proposal tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "Proposal tidak ditemukan." },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengubah status proposal.",
                  },
                },
              },
            },
          },
        },
      },

      "/proposals/{id}/evaluate": {
        put: {
          tags: ["Proposal"],
          summary: "Simpan draft / submit penilaian proposal oleh reviewer",
          description: `
Endpoint untuk reviewer melakukan penilaian proposal.

**Role akses:**
- REVIEWER
- REVIEWER_EKSTERNAL

**Mode penilaian:**
- 'is_draft: true' → simpan draft (boleh parsial, tidak mengubah status proposal).
- 'is_draft: false' → submit final (semua field penilaian wajib, status proposal berubah sesuai keputusan reviewer).

**Keputusan submit yang diperbolehkan (status hasil review):**
- REVIEW_DONE → rekomendasi "Layak Didanai" (\`decision: APPROVED\`). Status proposal menjadi \`REVIEW_DONE\` (menunggu keputusan akhir Ketua LPPM — proyek pengabdian belum dibuat).
- REJECTED → "Tidak Layak Didanai" (\`decision: REJECTED\`). Keputusan final reviewer, proposal langsung \`REJECTED\`.
- REVISION → proposal dikembalikan ke dosen untuk revisi.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID proposal",
              schema: { type: "integer", example: 1 },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  oneOf: [
                    {
                      type: "object",
                      required: ["is_draft"],
                      properties: {
                        is_draft: {
                          type: "boolean",
                          enum: [true],
                          example: true,
                        },
                        status: {
                          type: "string",
                          enum: ["REVIEW_DONE", "REJECTED", "REVISION"],
                          example: "REVISION",
                        },
                        score_perumusan: {
                          type: "number",
                          minimum: 0,
                          maximum: 100,
                          example: 80,
                        },
                        score_tinjauan: {
                          type: "number",
                          minimum: 0,
                          maximum: 100,
                          example: 78,
                        },
                        score_metode: {
                          type: "number",
                          minimum: 0,
                          maximum: 100,
                          example: 82,
                        },
                        score_anggaran: {
                          type: "number",
                          minimum: 0,
                          maximum: 100,
                          example: 76,
                        },
                        score_luaran: {
                          type: "number",
                          minimum: 0,
                          maximum: 100,
                          example: 84,
                        },
                        kekuatan_proposal: {
                          type: "string",
                          example:
                            "Topik relevan dan rancangan kegiatan cukup sistematis.",
                        },
                        kelemahan_proposal: {
                          type: "string",
                          example:
                            "Bagian rencana evaluasi luaran perlu diperjelas.",
                        },
                        rekomendasi_akhir: {
                          type: "string",
                          maxLength: 50,
                          example: "Revisi minor sebelum pendanaan.",
                        },
                        notes: {
                          type: "string",
                          example: "Draft awal penilaian reviewer.",
                        },
                      },
                    },
                    {
                      type: "object",
                      required: [
                        "is_draft",
                        "status",
                        "score_perumusan",
                        "score_tinjauan",
                        "score_metode",
                        "score_anggaran",
                        "score_luaran",
                        "kekuatan_proposal",
                        "kelemahan_proposal",
                        "rekomendasi_akhir",
                      ],
                      properties: {
                        is_draft: {
                          type: "boolean",
                          enum: [false],
                          example: false,
                        },
                        status: {
                          type: "string",
                          enum: ["REVIEW_DONE", "REJECTED", "REVISION"],
                          example: "REVIEW_DONE",
                        },
                        score_perumusan: {
                          type: "number",
                          minimum: 0,
                          maximum: 100,
                          example: 90,
                        },
                        score_tinjauan: {
                          type: "number",
                          minimum: 0,
                          maximum: 100,
                          example: 88,
                        },
                        score_metode: {
                          type: "number",
                          minimum: 0,
                          maximum: 100,
                          example: 92,
                        },
                        score_anggaran: {
                          type: "number",
                          minimum: 0,
                          maximum: 100,
                          example: 85,
                        },
                        score_luaran: {
                          type: "number",
                          minimum: 0,
                          maximum: 100,
                          example: 89,
                        },
                        kekuatan_proposal: {
                          type: "string",
                          example:
                            "Kebaruan topik kuat, metodologi jelas, dan luaran terukur.",
                        },
                        kelemahan_proposal: {
                          type: "string",
                          example:
                            "Timeline implementasi perlu penajaman pada fase akhir.",
                        },
                        rekomendasi_akhir: {
                          type: "string",
                          maxLength: 50,
                          example: "Layak didanai.",
                        },
                        notes: {
                          type: "string",
                          example: "Secara keseluruhan proposal sangat baik.",
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          responses: {
            200: {
              description:
                "Draft berhasil disimpan atau penilaian berhasil disubmit",
              content: {
                "application/json": {
                  examples: {
                    draftSaved: {
                      summary: "Simpan draft penilaian",
                      value: {
                        message: "Draft penilaian berhasil disimpan.",
                        data: {
                          id: 10,
                          proposal_id: 1,
                          reviewer_id: 5,
                          status: "UNDER_REVIEW",
                          notes: "Draft awal penilaian reviewer.",
                          score_perumusan: 80,
                          score_tinjauan: 78,
                          score_metode: 82,
                          score_anggaran: 76,
                          score_luaran: 84,
                          total_score: 400,
                          kekuatan_proposal:
                            "Topik relevan dan rancangan kegiatan cukup sistematis.",
                          kelemahan_proposal:
                            "Bagian rencana evaluasi luaran perlu diperjelas.",
                          rekomendasi_akhir: "Revisi minor sebelum pendanaan.",
                          created_at: "2026-03-10T09:00:00.000Z",
                        },
                      },
                    },
                    submitted: {
                      summary: "Submit penilaian final",
                      value: {
                        message: "Penilaian proposal berhasil disubmit.",
                        data: {
                          review: {
                            id: 10,
                            proposal_id: 1,
                            reviewer_id: 5,
                            status: "ACCEPTED",
                            notes: "Secara keseluruhan proposal sangat baik.",
                            score_perumusan: 90,
                            score_tinjauan: 88,
                            score_metode: 92,
                            score_anggaran: 85,
                            score_luaran: 89,
                            total_score: 444,
                            kekuatan_proposal:
                              "Kebaruan topik kuat, metodologi jelas, dan luaran terukur.",
                            kelemahan_proposal:
                              "Timeline implementasi perlu penajaman pada fase akhir.",
                            rekomendasi_akhir: "Layak didanai.",
                            created_at: "2026-03-10T09:00:00.000Z",
                          },
                          proposal: {
                            id: 1,
                            title: "Penelitian AI untuk Pertanian",
                            lead_researcher_id: 3,
                            faculty: "Teknik",
                            skema: "PENELITIAN_PENGEMBANGAN",
                            funding_request_amount: 15000000,
                            status: "ACCEPTED",
                            proposal_file_path:
                              "https://storage.example.com/proposals/3_1234567890_proposal.pdf",
                            rab_file_path:
                              "https://storage.example.com/rabs/3_1234567890_rab.pdf",
                            submitted_at: "2026-03-07T10:00:00.000Z",
                            created_at: "2026-03-07T09:00:00.000Z",
                            updated_at: "2026-03-10T10:00:00.000Z",
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: {
              description:
                "ID tidak valid, validasi gagal, atau status proposal belum dapat direview",
              content: {
                "application/json": {
                  examples: {
                    invalidId: {
                      summary: "ID proposal tidak valid",
                      value: { message: "ID proposal tidak valid." },
                    },
                    validationFail: {
                      summary: "Validasi body gagal",
                      value: {
                        message: "Validasi data gagal.",
                        errors: {
                          status: [
                            "Status hasil review tidak valid. Pilihan: ACCEPTED, REJECTED, REVISION.",
                          ],
                        },
                      },
                    },
                    proposalStateInvalid: {
                      summary: "Proposal belum bisa submit review",
                      value: {
                        message:
                          "Proposal belum dapat disubmit review. Status saat ini: ADMIN_VERIFIED.",
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            403: {
              description:
                "Forbidden — reviewer tidak ditugaskan atau role tidak memiliki akses",
              content: {
                "application/json": {
                  examples: {
                    notAssigned: {
                      summary: "Reviewer tidak ditugaskan",
                      value: {
                        message:
                          "Anda tidak ditugaskan untuk mereview proposal ini.",
                      },
                    },
                    insufficientRole: {
                      summary: "Role tidak memiliki akses endpoint",
                      value: { message: "Forbidden: insufficient role" },
                    },
                  },
                },
              },
            },
            404: {
              description: "Proposal tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "Proposal tidak ditemukan." },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat menilai proposal.",
                  },
                },
              },
            },
          },
        },
      },

      "/proposals/{id}/reviews": {
        get: {
          tags: ["Proposal"],
          summary: "Ambil riwayat review proposal",
          description: `
Endpoint untuk mengambil riwayat review sebuah proposal.

**Role akses:**
- DOSEN
- KETUA_LPPM
- STAFF_LPPM
- REVIEWER
- REVIEWER_EKSTERNAL

**Catatan:**
- Mengembalikan daftar semua review yang pernah dilakukan terhadap proposal tersebut.
- Diurutkan berdasarkan \`created_at\` ascending (paling lama di atas).
- Menyertakan informasi reviewer (id, name, email).
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID proposal",
              schema: { type: "integer", example: 1 },
            },
          ],
          responses: {
            200: {
              description: "Berhasil mengambil riwayat review",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil riwayat review.",
                    data: [
                      {
                        id: 1,
                        proposal_id: 1,
                        reviewer_id: 2,
                        status: "ADMIN_VERIFIED",
                        notes:
                          "Proposal sudah memenuhi persyaratan administratif.",
                        score_perumusan: null,
                        score_tinjauan: null,
                        score_metode: null,
                        score_anggaran: null,
                        score_luaran: null,
                        total_score: null,
                        kekuatan_proposal: null,
                        kelemahan_proposal: null,
                        rekomendasi_akhir: null,
                        created_at: "2026-03-08T11:00:00.000Z",
                        reviewer: {
                          id: 2,
                          name: "Ketua LPPM",
                          email: "admin@kampus.ac.id",
                        },
                      },
                      {
                        id: 2,
                        proposal_id: 1,
                        reviewer_id: 5,
                        status: "UNDER_REVIEW",
                        notes: "",
                        score_perumusan: 80,
                        score_tinjauan: 78,
                        score_metode: 82,
                        score_anggaran: 76,
                        score_luaran: 84,
                        total_score: 400,
                        kekuatan_proposal:
                          "Topik relevan dan rancangan kegiatan cukup sistematis.",
                        kelemahan_proposal:
                          "Bagian rencana evaluasi luaran perlu diperjelas.",
                        rekomendasi_akhir: "Revisi minor sebelum pendanaan.",
                        created_at: "2026-03-08T14:00:00.000Z",
                        reviewer: {
                          id: 5,
                          name: "Reviewer A",
                          email: "reviewer@kampus.ac.id",
                        },
                      },
                      {
                        id: 3,
                        proposal_id: 1,
                        reviewer_id: 5,
                        status: "ACCEPTED",
                        notes:
                          "Proposal sudah memenuhi semua kriteria penilaian.",
                        score_perumusan: 90,
                        score_tinjauan: 88,
                        score_metode: 92,
                        score_anggaran: 85,
                        score_luaran: 89,
                        total_score: 444,
                        kekuatan_proposal:
                          "Kebaruan topik kuat, metodologi jelas, dan luaran terukur.",
                        kelemahan_proposal:
                          "Timeline implementasi perlu penajaman pada fase akhir.",
                        rekomendasi_akhir: "Layak didanai.",
                        created_at: "2026-03-09T10:00:00.000Z",
                        reviewer: {
                          id: 5,
                          name: "Reviewer A",
                          email: "reviewer@kampus.ac.id",
                        },
                      },
                    ],
                  },
                },
              },
            },
            400: {
              description: "ID proposal tidak valid",
              content: {
                "application/json": {
                  example: { message: "ID proposal tidak valid." },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            403: {
              description: "Forbidden — role tidak memiliki akses",
              content: {
                "application/json": {
                  example: { message: "Forbidden: insufficient role" },
                },
              },
            },
            404: {
              description: "Proposal tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "Proposal tidak ditemukan." },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengambil riwayat review.",
                  },
                },
              },
            },
          },
        },
      },

      /** ================= PLOTTING REVIEWER ================= */
      "/proposals/bulk-assign-reviewers": {
        post: {
          tags: ["Proposal"],
          summary: "Plotting massal — otomatis atau ke reviewer pilihan admin",
          description: `
Endpoint untuk plotting **banyak proposal sekaligus** dalam dua mode:

1. **Otomatis** (tanpa \`reviewerId\`) — sistem memilih reviewer terbaik per proposal.
2. **Manual** (\`reviewerId\` diisi) — SEMUA proposal yang valid ditugaskan ke **satu reviewer pilihan admin** (misal pilih 4 proposal → tentukan reviewer-nya sekaligus).

**Role akses (permission \`proposal.plotting\`):**
- KETUA_LPPM
- STAFF_LPPM

**Aturan umum (per proposal):**
- Proposal harus berstatus \`SUBMITTED\`, \`ADMIN_REVISION\`, atau \`ADMIN_VERIFIED\` dan belum pernah terplot — yang bermasalah **dilewati dan masuk daftar \`failed\`** beserta alasannya (proses proposal lain tetap lanjut).

**Aturan pemilihan reviewer mode otomatis:**
- User aktif dengan role REVIEWER / REVIEWER_EKSTERNAL, fakultasnya sama dengan fakultas proposal (sebidang).
- Bukan ketua peneliti dan tidak tercatat sebagai anggota tim (konflik kepentingan diblokir).
- Dari yang lolos, dipilih yang **beban paling ringan** (jumlah review paling sedikit).

**Aturan mode manual (\`reviewerId\` diisi):**
- Reviewer divalidasi sekali di awal (aktif + role REVIEWER/REVIEWER_EKSTERNAL) — bila tidak valid seluruh request ditolak 404.
- Per proposal: konflik kepentingan (ketua/anggota tim) **diblokir** → masuk \`failed\`; lintas fakultas diizinkan.

**Verifikator administrasi (opsional, \`adminVerifierId\`):**
- Satu verifikator yang sama ditugaskan ke SEMUA proposal yang berhasil (plotting massal seragam).
- Kombinasi beda-beda per proposal dilakukan lewat \`POST /proposals/{id}/plotting\`.
- Divalidasi sekali di awal (aktif + role REVIEWER_ADMINISTRASI); COI diperiksa per proposal.
- Bila proposal sedang dikerjakan verifikator lain → masuk \`failed\`.
- Butuh permission \`proposal.plotting-administrasi\` juga.

**Setelah berhasil (per proposal):**
- Data reviewer disimpan ke tabel \`ProposalReviewers\`.
- Status → \`UNDER_REVIEW\` hanya bila proposal sudah \`ADMIN_VERIFIED\`; selain itu status tetap (gate tetap berurutan — \`LOLOS\` nanti mendorong ke \`UNDER_REVIEW\` karena reviewer sudah terplot).
- Notifikasi dikirim ke reviewer, verifikator administrasi (bila ditugaskan), dan pemilik proposal (bila review langsung dimulai).
- Hasil sukses menyertakan \`reviewerId\`, \`reviewerName\`, dan bila diisi \`adminVerifierId\`/\`adminVerifierName\` — tampilkan ke admin sebagai hasil plotting.

**Catatan: untuk mengganti reviewer yang sudah terplot gunakan \`PUT /proposals/{id}/reviewer\`.**
          `,
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  required: ["proposalIds"],
                  properties: {
                    proposalIds: {
                      type: "array",
                      items: { type: "number" },
                      minItems: 1,
                      description: "Daftar ID proposal berstatus ADMIN_VERIFIED yang akan diplotting.",
                      example: [12, 15, 18],
                    },
                    reviewerId: {
                      type: "number",
                      description:
                        "Opsional — bila diisi, semua proposal yang valid ditugaskan ke reviewer ini (mode manual); tanpa field ini → mode otomatis.",
                      example: 5,
                    },
                    adminVerifierId: {
                      type: "number",
                      description:
                        "Opsional — verifikator administrasi yang sama untuk semua proposal yang berhasil (plotting massal seragam).",
                      example: 943,
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Proses selesai — masing-masing proposal masuk ke daftar sukses atau gagal",
              content: {
                "application/json": {
                  example: {
                    message: "Proses penugasan selesai. 2 berhasil, 1 gagal.",
                    data: {
                      success: [
                        {
                          proposalId: 12,
                          title: "Penelitian AI untuk Pertanian",
                          reviewerId: 5,
                          reviewerName: "Dr. Budi Santoso",
                          adminVerifierId: 943,
                          adminVerifierName: "Reviewer Admin Test",
                        },
                      ],
                      failed: [
                        {
                          proposalId: 15,
                          reason: "Semua reviewer sebidang untuk Proposal ID 15 mengalami konflik kepentingan.",
                        },
                      ],
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi gagal",
              content: {
                "application/json": {
                  example: {
                    message: "Validasi gagal.",
                    errors: { proposalIds: ["Minimal memilih 1 proposal untuk diproses."] },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": { example: { message: "Unauthorized" } },
              },
            },
            403: {
              description: "Forbidden — tidak memiliki permission proposal.plotting",
              content: {
                "application/json": {
                  example: { message: "You do not have permission to access this resource." },
                },
              },
            },
            404: {
              description: "reviewerId tidak valid (mode manual) — reviewer tidak ditemukan / bukan reviewer aktif",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Reviewer tidak ditemukan, tidak aktif, atau bukan reviewer/reviewer eksternal.",
                  },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message: "Terjadi kesalahan pada server saat melakukan auto-assign massal.",
                  },
                },
              },
            },
          },
        },
      },

      "/proposals/{id}/reviewer-candidates": {
        get: {
          tags: ["Proposal"],
          summary: "Daftar kandidat reviewer untuk 1 proposal (plotting manual)",
          description: `
Endpoint untuk mengambil **kandidat reviewer** satu proposal — dipakai FE pada pemilihan reviewer manual dan untuk menampilkan hasil plotting.

**Role akses (permission \`proposal.plotting\`):**
- KETUA_LPPM
- STAFF_LPPM

**Isi data (per kandidat):**
- \`id\`, \`name\`, \`faculty\` — identitas reviewer.
- \`is_sebidang\` — fakultas reviewer sama dengan fakultas proposal (\`true\` tampil lebih dulu).
- \`beban\` — jumlah review yang sedang dipegang (kecil = lebih ringan).
- \`eligible\` — \`false\` bila terkena **konflik kepentingan** (ketua peneliti / tercatat sebagai anggota tim); kandidat tetap ditampilkan tetapi dengan \`alasan\` dan tidak boleh dipilih.
- Lintas fakultas **diizinkan** (\`is_sebidang: false\`) — admin boleh memilih ahli lintas bidang.

**Urutan:** sebidang dulu → beban paling ringan → nama (konsisten dengan plotting otomatis).

**Catatan:** daftar kandidat juga dikembalikan untuk proposal yang **sudah terplot** — dipakai alur ubah penugasan (reassign).
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID proposal",
              schema: { type: "integer", example: 12 },
            },
          ],
          responses: {
            200: {
              description: "Berhasil mengambil kandidat reviewer",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil kandidat reviewer.",
                    data: {
                      proposal: {
                        id: 12,
                        title: "Penelitian AI untuk Pertanian",
                        faculty: "Teknik",
                        status: "SUBMITTED",
                      },
                      candidates: [
                        {
                          id: 5,
                          name: "Dr. Budi Santoso",
                          faculty: "Teknik",
                          is_sebidang: true,
                          beban: 1,
                          eligible: true,
                          alasan: [],
                        },
                        {
                          id: 7,
                          name: "Prof. Siti Aminah",
                          faculty: "Kedokteran",
                          is_sebidang: false,
                          beban: 0,
                          eligible: false,
                          alasan: ["Konflik kepentingan: tercatat sebagai anggota tim."],
                        },
                      ],
                    },
                  },
                },
              },
            },
            400: {
              description: "ID proposal tidak valid",
              content: {
                "application/json": { example: { message: "ID proposal tidak valid." } },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": { example: { message: "Unauthorized" } },
              },
            },
            403: {
              description: "Forbidden — tidak memiliki permission proposal.plotting",
              content: {
                "application/json": {
                  example: { message: "You do not have permission to access this resource." },
                },
              },
            },
            404: {
              description: "Proposal tidak ditemukan",
              content: {
                "application/json": { example: { message: "Proposal tidak ditemukan." } },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message: "Terjadi kesalahan pada server saat mengambil kandidat reviewer.",
                  },
                },
              },
            },
          },
        },
      },

      "/proposals/{id}/reviewer": {
        post: {
          tags: ["Proposal"],
          summary: "Assign reviewer MANUAL untuk 1 proposal",
          description: `
Endpoint untuk plotting **manual**: admin memilih sendiri reviewer yang paling cocok untuk sebuah proposal.

**Role akses (permission \`proposal.plotting\`):**
- KETUA_LPPM
- STAFF_LPPM

**Aturan:**
- Proposal harus berstatus \`SUBMITTED\`, \`ADMIN_REVISION\`, atau \`ADMIN_VERIFIED\` dan **belum pernah terplot**.
- **Bila sudah terplot, gunakan \`PUT /proposals/{id}/reviewer\`** untuk mengganti reviewer — permintaan ini ditolak dengan 409.
- Reviewer harus user aktif dengan role REVIEWER / REVIEWER_EKSTERNAL.
- **Konflik kepentingan DIBLOKIR** (409): ketua peneliti atau nama tercatat sebagai anggota tim.
- Lintas fakultas **diizinkan** — silakan pilih ahli lintas bidang bila memang paling cocok.
- Endpoint ini **hanya untuk reviewer** (backward compat). Untuk menugaskan verifikator administrasi bersamaan gunakan \`POST /proposals/{id}/plotting\`.

**Setelah berhasil:**
- Data reviewer disimpan ke tabel \`ProposalReviewers\`.
- Status → \`UNDER_REVIEW\` hanya bila proposal sudah \`ADMIN_VERIFIED\`; bila masih \`SUBMITTED\`/\`ADMIN_REVISION\` status tetap (reviewer mulai menilai setelah administrasi LOLOS).
- Notifikasi dikirim ke reviewer dan (bila review langsung dimulai) pemilik proposal.
- Respons menyertakan data reviewer (\`id\`, \`name\`, \`faculty\`, \`is_sebidang\`) untuk langsung ditampilkan di FE.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID proposal",
              schema: { type: "integer", example: 12 },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  required: ["reviewerId"],
                  properties: {
                    reviewerId: {
                      type: "number",
                      description: "ID reviewer yang dipilih (hasil dari GET reviewer-candidates).",
                      example: 5,
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Reviewer berhasil ditugaskan, status proposal menjadi UNDER_REVIEW",
              content: {
                "application/json": {
                  example: {
                    message:
                      'Reviewer "Dr. Budi Santoso" ditugaskan ke proposal "Penelitian AI untuk Pertanian". Status proposal menjadi UNDER_REVIEW.',
                    data: {
                      proposalId: 12,
                      status: "UNDER_REVIEW",
                      reviewer: {
                        id: 5,
                        name: "Dr. Budi Santoso",
                        faculty: "Teknik",
                        is_sebidang: true,
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi gagal atau ID proposal tidak valid",
              content: {
                "application/json": {
                  examples: {
                    invalidId: {
                      summary: "ID proposal tidak valid",
                      value: { message: "ID proposal tidak valid." },
                    },
                    validationError: {
                      summary: "reviewerId tidak valid",
                      value: {
                        message: "Validasi gagal.",
                        errors: { reviewerId: ["reviewerId harus berupa angka."] },
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": { example: { message: "Unauthorized" } },
              },
            },
            403: {
              description: "Forbidden — tidak memiliki permission proposal.plotting",
              content: {
                "application/json": {
                  example: { message: "You do not have permission to access this resource." },
                },
              },
            },
            404: {
              description: "Proposal atau reviewer tidak ditemukan",
              content: {
                "application/json": {
                  examples: {
                    proposal: {
                      summary: "Proposal tidak ditemukan",
                      value: { message: "Proposal tidak ditemukan." },
                    },
                    reviewer: {
                      summary: "Reviewer tidak ditemukan / bukan reviewer aktif",
                      value: {
                        message:
                          "Reviewer tidak ditemukan, tidak aktif, atau bukan reviewer/reviewer eksternal.",
                      },
                    },
                  },
                },
              },
            },
            409: {
              description: "Sudah terplot (gunakan PUT), konflik kepentingan, atau status tidak sesuai",
              content: {
                "application/json": {
                  examples: {
                    alreadyPlotted: {
                      summary: "Proposal sudah terplot — gunakan PUT",
                      value: {
                        message:
                          "Proposal sudah terplot reviewer — gunakan ubah penugasan (PUT /proposals/:id/reviewer) untuk mengganti reviewer.",
                      },
                    },
                    conflict: {
                      summary: "Konflik kepentingan — diblokir",
                      value: {
                        message:
                          'Konflik kepentingan: "Dr. Budi Santoso" tercatat sebagai anggota tim pada proposal ini.',
                      },
                    },
                    wrongStatus: {
                      summary: "Status proposal belum ADMIN_VERIFIED",
                      value: {
                        message:
                          "Plotting reviewer hanya bisa dilakukan setelah proposal lolos verifikasi administrasi (status ADMIN_VERIFIED). Status saat ini: REVISION.",
                      },
                    },
                  },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message: "Terjadi kesalahan pada server saat menugaskan reviewer.",
                  },
                },
              },
            },
          },
        },
        put: {
          tags: ["Proposal"],
          summary: "Ubah (reassign) reviewer pada proposal yang sudah terplot",
          description: `
Endpoint untuk **mengganti reviewer** pada proposal yang sudah terplot.

**Role akses (permission \`proposal.plotting\`):**
- KETUA_LPPM
- STAFF_LPPM

**Aturan:**
- Proposal **wajib sudah terplot** — bila belum, ditolak dengan 409 (gunakan POST untuk plotting pertama).
- Reviewer baru harus user aktif dengan role REVIEWER / REVIEWER_EKSTERNAL.
- **Konflik kepentingan DIBLOKIR** (409): ketua peneliti atau nama tercatat sebagai anggota tim.
- Lintas fakultas **diizinkan**.
- Status proposal tidak diubah; **tanpa notifikasi in-app** (notifikasi hanya untuk penugasan awal).
- Bila reviewer sama dengan reviewer saat ini, ditolak dengan 409.

**Setelah berhasil:**
- Baris \`ProposalReviewers\` diperbarui: \`reviewer_id\` baru + waktu penugasan (\`created_at\`) di-reset ke waktu sekarang.
- Respons menyertakan data reviewer (\`id\`, \`name\`, \`faculty\`, \`is_sebidang\`) untuk langsung ditampilkan di FE.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID proposal",
              schema: { type: "integer", example: 12 },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  required: ["reviewerId"],
                  properties: {
                    reviewerId: {
                      type: "number",
                      description: "ID reviewer pengganti (hasil dari GET reviewer-candidates).",
                      example: 7,
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Penugasan reviewer berhasil diubah",
              content: {
                "application/json": {
                  example: {
                    message:
                      'Penugasan reviewer proposal "Penelitian AI untuk Pertanian" diubah menjadi "Prof. Siti Aminah".',
                    data: {
                      proposalId: 12,
                      status: "UNDER_REVIEW",
                      reviewer: {
                        id: 7,
                        name: "Prof. Siti Aminah",
                        faculty: "Kedokteran",
                        is_sebidang: false,
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi gagal atau ID proposal tidak valid",
              content: {
                "application/json": {
                  examples: {
                    invalidId: {
                      summary: "ID proposal tidak valid",
                      value: { message: "ID proposal tidak valid." },
                    },
                    validationError: {
                      summary: "reviewerId tidak valid",
                      value: {
                        message: "Validasi gagal.",
                        errors: { reviewerId: ["reviewerId harus berupa angka."] },
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": { example: { message: "Unauthorized" } },
              },
            },
            403: {
              description: "Forbidden — tidak memiliki permission proposal.plotting",
              content: {
                "application/json": {
                  example: { message: "You do not have permission to access this resource." },
                },
              },
            },
            404: {
              description: "Proposal atau reviewer tidak ditemukan",
              content: {
                "application/json": {
                  examples: {
                    proposal: {
                      summary: "Proposal tidak ditemukan",
                      value: { message: "Proposal tidak ditemukan." },
                    },
                    reviewer: {
                      summary: "Reviewer tidak ditemukan / bukan reviewer aktif",
                      value: {
                        message:
                          "Reviewer tidak ditemukan, tidak aktif, atau bukan reviewer/reviewer eksternal.",
                      },
                    },
                  },
                },
              },
            },
            409: {
              description: "Belum terplot, reviewer sama, atau konflik kepentingan",
              content: {
                "application/json": {
                  examples: {
                    notPlotted: {
                      summary: "Proposal belum terplot — gunakan POST",
                      value: {
                        message:
                          "Proposal belum terplot reviewer — gunakan assign manual (POST /proposals/:id/reviewer).",
                      },
                    },
                    sameReviewer: {
                      summary: "Reviewer sama dengan yang sekarang",
                      value: {
                        message: "Reviewer tersebut sudah menjadi reviewer proposal ini.",
                      },
                    },
                    conflict: {
                      summary: "Konflik kepentingan — diblokir",
                      value: {
                        message:
                          'Konflik kepentingan: "Dr. Budi Santoso" adalah ketua peneliti pada proposal ini.',
                      },
                    },
                  },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengubah penugasan reviewer.",
                  },
                },
              },
            },
          },
        },
      },

      "/proposals/{id}/plotting": {
        post: {
          tags: ["Proposal"],
          summary: "Plotting terpadu — reviewer ilmiah DAN/ATAU verifikator administrasi",
          description: `
Endpoint **plotting terpadu**: satu transaksi menugaskan reviewer ilmiah dan/atau verifikator administrasi untuk satu proposal — penggabungan "Pilih Reviewer" + penugasan verifikator dalam satu aksi.

**Role akses (permission \`proposal.plotting\` + \`proposal.plotting-administrasi\`):**
- KETUA_LPPM
- STAFF_LPPM

**Aturan:**
- **Minimal satu field terisi** (\`reviewerId\` dan/atau \`adminVerifierId\`) — keduanya kosong → 400.
- Berlaku di status \`SUBMITTED\`, \`ADMIN_REVISION\`, atau \`ADMIN_VERIFIED\` — penugasan bisa dilakukan **sebelum** verifikasi administrasi selesai (gate tetap berurutan).
- \`reviewerId\`: reviewer harus aktif + role REVIEWER/REVIEWER_EKSTERNAL; **sudah terplot → 409** (gunakan \`PUT /proposals/{id}/reviewer\`).
- \`adminVerifierId\` number → tugaskan; \`null\` → bersihkan (kembali ke antrean klaim bebas); tidak dikirim → tidak disentuh.
- Verifikator harus aktif + role REVIEWER_ADMINISTRASI; **konflik kepentingan DIBLOKIR** (bukan ketua/anggota tim).
- Tidak boleh menarik penugasan yang **sedang dikerjakan** verifikator lain → 409.

**Status akhir:**
- Reviewer ditugaskan DAN proposal \`ADMIN_VERIFIED\` → \`UNDER_REVIEW\` (review langsung dimulai).
- Selain itu status **tetap** — misal \`SUBMITTED\` → tetap \`SUBMITTED\`; nanti saat administrasi \`LOLOS\`, \`submitAdminVerification\` mendorong ke \`UNDER_REVIEW\` bila reviewer sudah terplot.
- Tanpa pilihan verifikator (\`adminVerifierId\` tidak dikirim/\`null\`) → proposal tetap di sistem klaim bebas.

**Notifikasi:** verifikator administrasi (bila ditugaskan), reviewer (bila ditugaskan), pemilik proposal (hanya bila review langsung dimulai).

**Catatan:** kombinasi beda-beda per proposal (mis. prop A → reviewer X + adm Y, prop B → reviewer Z + adm Y) dilakukan endpoint ini per proposal; untuk massal seragam pakai \`POST /proposals/bulk-assign-reviewers\`.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID proposal",
              schema: { type: "integer", example: 12 },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  description: "Minimal satu field terisi.",
                  properties: {
                    reviewerId: {
                      type: "number",
                      description: "ID reviewer ilmiah (opsional).",
                      example: 5,
                    },
                    adminVerifierId: {
                      type: "number",
                      nullable: true,
                      description:
                        "ID verifikator administrasi — number = tugaskan, null = bersihkan, tidak dikirim = tidak disentuh.",
                      example: 943,
                    },
                  },
                },
                examples: {
                  keduanya: {
                    summary: "Reviewer + verifikator sekaligus",
                    value: { reviewerId: 5, adminVerifierId: 943 },
                  },
                  hanyaReviewer: {
                    summary: "Hanya reviewer (verifikator tetap klaim bebas)",
                    value: { reviewerId: 5 },
                  },
                  hanyaVerifikator: {
                    summary: "Hanya verifikator — reviewer menyusul",
                    value: { adminVerifierId: 943 },
                  },
                  bersihkan: {
                    summary: "Bersihkan penugasan verifikator",
                    value: { adminVerifierId: null },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Penugasan tersimpan",
              content: {
                "application/json": {
                  example: {
                    message:
                      'Reviewer "Dr. Budi Santoso" dan verifikator administrasi "Reviewer Admin Test" ditugaskan ke proposal "Penelitian AI untuk Pertanian". Status proposal menjadi UNDER_REVIEW.',
                    data: {
                      proposalId: 12,
                      status: "UNDER_REVIEW",
                      reviewer: {
                        id: 5,
                        name: "Dr. Budi Santoso",
                        faculty: "Teknik",
                        is_sebidang: true,
                      },
                      adminVerifier: { id: 943, name: "Reviewer Admin Test" },
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi gagal — kedua field kosong atau ID tidak valid",
              content: {
                "application/json": {
                  example: {
                    message: "Validasi gagal.",
                    errors: {
                      reviewerId: [
                        "Pilih minimal satu penugasan: reviewer atau verifikator administrasi.",
                      ],
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": { example: { message: "Unauthorized" } },
              },
            },
            403: {
              description:
                "Forbidden — tidak memiliki proposal.plotting atau proposal.plotting-administrasi",
              content: {
                "application/json": {
                  example: { message: "You do not have permission to access this resource." },
                },
              },
            },
            404: {
              description: "Proposal / reviewer / verifikator tidak ditemukan",
              content: {
                "application/json": {
                  examples: {
                    proposal: {
                      summary: "Proposal tidak ditemukan",
                      value: { message: "Proposal tidak ditemukan." },
                    },
                    verifier: {
                      summary: "Verifikator tidak valid",
                      value: {
                        message:
                          "Verifikator administrasi tidak ditemukan, tidak aktif, atau bukan reviewer administrasi.",
                      },
                    },
                  },
                },
              },
            },
            409: {
              description:
                "Status tidak mengizinkan plotting / sudah terplot / COI / penugasan sedang dikerjakan",
              content: {
                "application/json": {
                  examples: {
                    wrongStatus: {
                      summary: "Status di luar SUBMITTED/ADMIN_REVISION/ADMIN_VERIFIED",
                      value: {
                        message:
                          "Plotting hanya bisa dilakukan untuk proposal berstatus SUBMITTED, ADMIN_REVISION, atau ADMIN_VERIFIED. Status saat ini: UNDER_REVIEW.",
                      },
                    },
                    alreadyPlotted: {
                      summary: "Sudah terplot reviewer",
                      value: {
                        message:
                          "Proposal sudah terplot reviewer — gunakan ubah penugasan (PUT /proposals/:id/reviewer) untuk mengganti reviewer.",
                      },
                    },
                    conflict: {
                      summary: "Konflik kepentingan verifikator",
                      value: {
                        message:
                          'Konflik kepentingan: "Reviewer Admin Test" tercatat sebagai anggota tim pada proposal ini.',
                      },
                    },
                  },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message: "Terjadi kesalahan pada server saat melakukan plotting.",
                  },
                },
              },
            },
          },
        },
      },

      "/proposals/{id}/admin-verifier": {
        put: {
          tags: ["Proposal"],
          summary: "Set / ganti / bersihkan penugasan verifikator administrasi",
          description: `
Mengubah **hanya** penugasan verifikator administrasi (reviewer tidak disentuh) — dipakai FE untuk mengedit penugasan yang sudah ada.

**Role akses (permission \`proposal.plotting-administrasi\`):**
- KETUA_LPPM
- STAFF_LPPM

**Aturan:**
- Berlaku di status \`SUBMITTED\`, \`ADMIN_REVISION\`, atau \`ADMIN_VERIFIED\` — selain itu 409.
- \`verifierId\` number → tugaskan/menimpa; **sama dengan yang sekarang → 409**.
- \`verifierId\` null → bersihkan (kembali ke antrean klaim bebas); bila memang tidak ada penugasan → 409.
- Verifikator harus aktif + role REVIEWER_ADMINISTRASI; **konflik kepentingan DIBLOKIR**.
- Penugasan lama yang **sedang dikerjakan** (\`admin_claimed_at\` terisi) tidak boleh ditarik → 409.
- Klaim selalu di-reset — verifikator baru harus klik Klaim untuk mulai.

**Catatan:** penugasan **melekat** saat siklus revisi (REVISI / tarik-kembali tidak menghapusnya).
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID proposal",
              schema: { type: "integer", example: 12 },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  required: ["verifierId"],
                  properties: {
                    verifierId: {
                      type: "number",
                      nullable: true,
                      description: "ID verifikator baru, atau null untuk membersihkan.",
                      example: 943,
                    },
                  },
                },
                examples: {
                  tugaskan: { value: { verifierId: 943 } },
                  bersihkan: { value: { verifierId: null } },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Penugasan verifikator diperbarui",
              content: {
                "application/json": {
                  example: {
                    message:
                      'Proposal "Penelitian AI untuk Pertanian" ditugaskan ke verifikator "Reviewer Admin Test".',
                    data: {
                      proposalId: 12,
                      status: "SUBMITTED",
                      adminVerifier: { id: 943, name: "Reviewer Admin Test" },
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi gagal atau ID proposal tidak valid",
              content: {
                "application/json": {
                  example: {
                    message: "Validasi gagal.",
                    errors: { verifierId: ["verifierId harus berupa angka."] },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": { example: { message: "Unauthorized" } },
              },
            },
            403: {
              description: "Forbidden — tidak memiliki proposal.plotting-administrasi",
              content: {
                "application/json": {
                  example: { message: "You do not have permission to access this resource." },
                },
              },
            },
            404: {
              description: "Proposal atau verifikator tidak ditemukan",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Verifikator administrasi tidak ditemukan, tidak aktif, atau bukan reviewer administrasi.",
                  },
                },
              },
            },
            409: {
              description:
                "Status tidak mengizinkan / verifikator sama / sedang dikerjakan / tidak ada penugasan",
              content: {
                "application/json": {
                  examples: {
                    wrongStatus: {
                      summary: "Status di luar yang diizinkan",
                      value: {
                        message:
                          "Penugasan verifikator hanya bisa diubah untuk status SUBMITTED, ADMIN_REVISION, atau ADMIN_VERIFIED. Status saat ini: UNDER_REVIEW.",
                      },
                    },
                    inProgress: {
                      summary: "Sedang dikerjakan verifikator lain",
                      value: {
                        message:
                          "Proposal sedang dikerjakan verifikator lain — tunggu hingga selesai sebelum mengganti penugasan.",
                      },
                    },
                    sameVerifier: {
                      summary: "Verifikator sama",
                      value: {
                        message: "Verifikator tersebut sudah menjadi verifikator proposal ini.",
                      },
                    },
                  },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengubah penugasan verifikator.",
                  },
                },
              },
            },
          },
        },
      },

      /** ================= DOSEN ================= */
      "/dosen/profile": {
        get: {
          tags: ["Dosen"],
          summary: "Get dosen profile",
          description: `
Mengambil profil dosen yang sedang login.

**Role akses:**
- DOSEN

**Catatan:**
- Dosen hanya dapat melihat data miliknya sendiri.
- Data yang dikembalikan: id, name, email, nidn, fakultas, roles, created_at.
          `,
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Profil dosen berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    data: {
                      id: 3,
                      name: "Dosen A",
                      email: "dosen@kampus.ac.id",
                      nidn: "012345678",
                      fakultas: "Teknik",
                      roles: "DOSEN",
                      created_at: "2025-06-10T08:00:00.000Z",
                    },
                  },
                },
              },
            },
            401: {
              description:
                "Unauthorized — token tidak valid atau tidak dikirim",
              content: {
                "application/json": {
                  example: { message: "Unauthorized." },
                },
              },
            },
            403: {
              description: "Forbidden — bukan role DOSEN",
              content: {
                "application/json": {
                  example: { message: "Forbidden: insufficient role" },
                },
              },
            },
            404: {
              description: "User tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "User not found." },
                },
              },
            },
          },
        },
        patch: {
          tags: ["Dosen"],
          summary: "Update dosen profile",
          description: `
Memperbarui profil dosen yang sedang login.

**Role akses:**
- DOSEN

**Catatan:**
- Dosen hanya dapat memperbarui data miliknya sendiri.
- Semua field bersifat opsional (partial update).
- Field yang dapat diubah: \`name\`, \`nidn\`, \`fakultas\`.
          `,
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: false,
            content: {
              "application/json": {
                schema: {
                  properties: {
                    name: {
                      type: "string",
                      example: "Dosen A Updated",
                      description: "Nama lengkap dosen.",
                    },
                    nidn: {
                      type: "string",
                      example: "012345679",
                      description: "NIDN atau NIP dosen.",
                    },
                    fakultas: {
                      type: "string",
                      example: "Teknik Informatika",
                      description: "Nama fakultas.",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Profil berhasil diperbarui",
              content: {
                "application/json": {
                  example: {
                    message: "Profile updated successfully.",
                    data: {
                      id: 3,
                      name: "Dosen A Updated",
                      email: "dosen@kampus.ac.id",
                      nidn: "012345679",
                      fakultas: "Teknik Informatika",
                      roles: "DOSEN",
                    },
                  },
                },
              },
            },
            401: {
              description:
                "Unauthorized — token tidak valid atau tidak dikirim",
              content: {
                "application/json": {
                  example: { message: "Unauthorized." },
                },
              },
            },
            403: {
              description: "Forbidden — bukan role DOSEN",
              content: {
                "application/json": {
                  example: { message: "Forbidden: insufficient role" },
                },
              },
            },
            404: {
              description: "User tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "User not found." },
                },
              },
            },
          },
        },
      },

      /** ================= PENGABDIAN ================= */
      "/pengabdian/proposals/{proposalId}/project": {
        post: {
          tags: ["Pengabdian"],
          summary: "Buat proyek pengabdian dari proposal",
          description: `
Membuat entitas proyek pengabdian dari proposal yang sudah disetujui.

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM

**Catatan:**
- Proposal harus berstatus \`ACCEPTED\`.
- Satu proposal hanya boleh memiliki satu proyek pengabdian.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "proposalId",
              in: "path",
              required: true,
              schema: { type: "integer", minimum: 1, example: 12 },
              description: "ID proposal yang akan dijadikan proyek pengabdian.",
            },
          ],
          responses: {
            201: {
              description: "Proyek pengabdian berhasil dibuat",
              content: {
                "application/json": {
                  example: {
                    message: "Proyek pengabdian berhasil dibuat.",
                    data: {
                      id: 1,
                      proposal_id: 12,
                      project_code: "PENG-2026-12",
                      title: "Analisis Dampak Lingkungan Limbah Pabrik Gula",
                      status: "PENDING",
                      is_archived: false,
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi gagal atau proposal belum ACCEPTED",
              content: {
                "application/json": {
                  examples: {
                    invalidParam: {
                      value: {
                        message: "Validasi parameter gagal.",
                        errors: { proposalId: ["ID harus berupa angka."] },
                      },
                    },
                    invalidStatus: {
                      value: {
                        message:
                          "Proyek pengabdian hanya dapat dibuat untuk proposal berstatus ACCEPTED.",
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": { example: { message: "Unauthorized" } },
              },
            },
            403: {
              description: "Forbidden — role tidak memiliki akses",
            },
            404: {
              description: "Proposal tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "Proposal tidak ditemukan." },
                },
              },
            },
            409: {
              description: "Proyek untuk proposal tersebut sudah ada",
              content: {
                "application/json": {
                  example: {
                    message: "Proyek pengabdian untuk proposal ini sudah ada.",
                  },
                },
              },
            },
          },
        },
        get: {
          tags: ["Pengabdian"],
          summary: "Ambil proyek pengabdian berdasarkan proposal",
          description: `
Mengambil detail proyek pengabdian dari ID proposal tertentu.

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM
- DOSEN
- REVIEWER
- REVIEWER_EKSTERNAL
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "proposalId",
              in: "path",
              required: true,
              schema: { type: "integer", minimum: 1, example: 12 },
            },
          ],
          responses: {
            200: {
              description: "Data proyek berhasil diambil",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string" },
                      data: { $ref: "#/components/schemas/PengabdianProject" },
                    },
                  },
                },
              },
            },
            400: { description: "Validasi parameter gagal" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
            404: {
              description: "Proyek pengabdian belum tersedia",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Proyek pengabdian untuk proposal ini belum tersedia.",
                  },
                },
              },
            },
          },
        },
      },

      "/pengabdian": {
        get: {
          tags: ["Pengabdian"],
          summary: "Ambil daftar proyek pengabdian dashboard (paginated)",
          description: `
Mengambil daftar proyek pengabdian untuk dashboard monitoring admin dengan dukungan pagination dan filter.

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM
- DOSEN
- REVIEWER
- REVIEWER_EKSTERNAL

**Catatan performa & akses data:**
- Response mengembalikan statistik ringkas dan data tabel dashboard.
- Data list hanya mengambil field penting.
- Untuk role DOSEN, data otomatis difilter hanya proyek miliknya (berdasarkan \`proposal.lead_researcher_id\`).
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "page",
              in: "query",
              required: false,
              schema: { type: "integer", minimum: 1, default: 1, example: 1 },
              description: "Nomor halaman.",
            },
            {
              name: "limit",
              in: "query",
              required: false,
              schema: { type: "integer", minimum: 1, default: 5, example: 5 },
              description: "Jumlah data per halaman.",
            },
            {
              name: "search",
              in: "query",
              required: false,
              schema: { type: "string", example: "PENG-2026" },
              description:
                "Pencarian berdasarkan title, project_code, atau nama ketua peneliti.",
            },
            {
              name: "is_archived",
              in: "query",
              required: false,
              schema: { type: "boolean", default: false, example: false },
              description: "Filter status arsip proyek.",
            },
          ],
          responses: {
            200: {
              description:
                "Berhasil mengambil daftar proyek pengabdian dashboard",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil daftar proyek pengabdian.",
                    data: [
                      {
                        id: 1,
                        project_code: "PENG-2026-12",
                        title: "Analisis Dampak Lingkungan Limbah Pabrik Gula",
                        status: "SEDANG_BERJALAN",
                        is_archived: false,
                        overall_progress: 70,
                        realized_amount: 0,
                        is_delayed: false,
                        next_milestone: "Laporan Kemajuan 2",
                        created_at: "2026-04-01T00:00:00.000Z",
                        proposal: {
                          id: 12,
                          lead_researcher_id: 3,
                          user: {
                            id: 3,
                            name: "Budi Santoso",
                          },
                        },
                      },
                    ],
                    statistics: {
                      active: 12,
                      completed: 5,
                      delayed: 3,
                    },
                    meta: {
                      totalData: 17,
                      totalPages: 4,
                      currentPage: 1,
                      limit: 5,
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi query gagal",
              content: {
                "application/json": {
                  examples: {
                    invalidPage: {
                      value: {
                        message: "Query page harus berupa angka bulat >= 1.",
                      },
                    },
                    invalidStatusFilter: {
                      value: {
                        message:
                          "statusFilter tidak valid. Gunakan salah satu: PENDING, SEDANG_BERJALAN, SELESAI.",
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized." },
                },
              },
            },
            403: {
              description: "Forbidden — hanya KETUA_LPPM",
              content: {
                "application/json": {
                  example: {
                    message:
                      "You do not have permission to access this resource.",
                  },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengambil monitoring proyek.",
                  },
                },
              },
            },
          },
        },
      },

      "/pengabdian/projects/{projectId}/status": {
        patch: {
          tags: ["Pengabdian"],
          summary: "Update status proyek pengabdian",
          description: `
Memperbarui status proyek pengabdian sesuai aturan transisi workflow.

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM

**Aturan transisi:**
- \`PENDING -> SEDANG_BERJALAN\`
- \`SEDANG_BERJALAN -> SELESAI\`
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "projectId",
              in: "path",
              required: true,
              schema: { type: "integer", minimum: 1, example: 1 },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["status"],
                  properties: {
                    status: {
                      type: "string",
                      enum: ["PENDING", "SEDANG_BERJALAN", "SELESAI"],
                      example: "SEDANG_BERJALAN",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Status proyek berhasil diperbarui",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Status proyek pengabdian berhasil diubah dari PENDING ke SEDANG_BERJALAN.",
                    data: {
                      id: 1,
                      status: "SEDANG_BERJALAN",
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi gagal atau transisi status tidak valid",
            },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
            404: { description: "Proyek pengabdian tidak ditemukan" },
          },
        },
      },

      "/pengabdian/projects/{projectId}/details": {
        patch: {
          tags: ["Pengabdian"],
          summary: "Update detail proyek pengabdian",
          description: `
Memperbarui detail proyek pengabdian (ringkasan dan periode pelaksanaan).

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "projectId",
              in: "path",
              required: true,
              schema: { type: "integer", minimum: 1, example: 1 },
            },
          ],
          requestBody: {
            required: false,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    summary: {
                      type: "string",
                      example:
                        "Program pengabdian difokuskan pada peningkatan kualitas lingkungan sungai.",
                    },
                    start_date: {
                      type: "string",
                      format: "date-time",
                      example: "2026-04-01T00:00:00.000Z",
                    },
                    end_date: {
                      type: "string",
                      format: "date-time",
                      example: "2026-11-30T00:00:00.000Z",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Detail proyek berhasil diperbarui",
              content: {
                "application/json": {
                  example: {
                    message: "Detail proyek pengabdian berhasil diperbarui.",
                    data: {
                      id: 1,
                      summary:
                        "Program pengabdian difokuskan pada peningkatan kualitas lingkungan sungai.",
                      start_date: "2026-04-01T00:00:00.000Z",
                      end_date: "2026-11-30T00:00:00.000Z",
                    },
                  },
                },
              },
            },
            400: { description: "ID proyek atau format tanggal tidak valid" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
            404: { description: "Proyek pengabdian tidak ditemukan" },
          },
        },
      },

      "/pengabdian/{id}/archive": {
        patch: {
          tags: ["Pengabdian"],
          summary: "Arsipkan proyek pengabdian",
          description: `
Mengarsipkan proyek pengabdian dengan mengubah flag \`is_archived\` menjadi \`true\`.

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer", minimum: 1, example: 1 },
            },
          ],
          responses: {
            200: {
              description: "Proyek berhasil diarsipkan",
              content: {
                "application/json": {
                  example: {
                    message: "Proyek pengabdian berhasil diarsipkan.",
                    data: {
                      id: 1,
                      is_archived: true,
                    },
                  },
                },
              },
            },
            400: { description: "ID proyek tidak valid" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
            404: { description: "Proyek pengabdian tidak ditemukan" },
          },
        },
      },

      /** ================= PENGABDIAN EXPORT ================= */
      "/pengabdian/export/excel": {
        get: {
          tags: ["Pengabdian Export"],
          summary: "Export rekapitulasi pengabdian ke Excel",
          description: `
Mengunduh file **Excel (.xlsx)** berisi rekapitulasi data pengabdian.

**Kolom file Excel:**
- No
- Kode Proyek
- Judul
- Ketua Peneliti
- Dana Disetujui
- Status
- Progress (%)

**Sumber data:**
- \`PengabdianProjects\`
- relasi \`proposal\` (\`funding_request_amount\`)
- relasi \`proposal.user\` (nama ketua peneliti)

**Role akses:**
- KETUA_LPPM
          `,
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "File Excel berhasil dibuat",
              content: {
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
                  {
                    schema: {
                      type: "string",
                      format: "binary",
                    },
                  },
              },
              headers: {
                "Content-Disposition": {
                  description:
                    'Header attachment untuk download file (contoh: attachment; filename="Rekap_Pengabdian.xlsx")',
                  schema: {
                    type: "string",
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: {
              description: "Forbidden — hanya KETUA_LPPM",
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message: "Terjadi kesalahan pada server saat export Excel.",
                  },
                },
              },
            },
          },
        },
      },

      "/pengabdian/export/pdf": {
        get: {
          tags: ["Pengabdian Export"],
          summary: "Export rekapitulasi pengabdian ke PDF",
          description: `
Mengunduh file **PDF** berisi rekapitulasi sederhana data pengabdian.

Format isi PDF berupa daftar per proyek, mencakup:
- Judul
- Kode Proyek
- Ketua Peneliti
- Dana Disetujui
- Status
- Progress

**Role akses:**
- KETUA_LPPM
          `,
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "File PDF berhasil dibuat",
              content: {
                "application/pdf": {
                  schema: {
                    type: "string",
                    format: "binary",
                  },
                },
              },
              headers: {
                "Content-Disposition": {
                  description:
                    'Header attachment untuk download file (contoh: attachment; filename="Rekap_Pengabdian.pdf")',
                  schema: {
                    type: "string",
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: {
              description: "Forbidden — hanya KETUA_LPPM",
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message: "Terjadi kesalahan pada server saat export PDF.",
                  },
                },
              },
            },
          },
        },
      },

      /** ================= PENGABDIAN DOCUMENTS ================= */
      "/pengabdian-documents/upload": {
        post: {
          tags: ["Pengabdian Documents"],
          summary: "Upload dokumen milestone (context-aware, multi-file)",
          description: `
Upload dokumen pengabdian berbasis **milestone** menggunakan **multipart/form-data**.

**Role akses:**
- Semua role terautentikasi (wajib login)

**Konsep context-aware upload:**
- Frontend mengirim \`projectId\`, \`milestoneId\`, \`isDraft\`, dan file per field.
- Sistem menentukan \`document_type\` otomatis berdasarkan field upload:
  - \`laporan\` => mengikuti konteks milestone (kemajuan 1 / kemajuan 2 / akhir)
  - \`logbook\` => \`LOGBOOK_KEGIATAN\`
  - \`anggaran\` => \`BUKTI_PENGGUNAAN_ANGGARAN\`

**Field file yang didukung (max 1/file tiap field):**
- \`laporan\`
- \`logbook\`
- \`anggaran\`

**Persetujuan otomatis:**
- Semua dokumen **kecuali \`LAPORAN_AKHIR\`** langsung berstatus \`APPROVED\` saat diunggah (catatan: "Disetujui otomatis — bukan laporan akhir").
- Dokumen yang di-approve otomatis pada milestone non-akhir langsung menyelesaikan milestone-nya (COMPLETED), menaikkan \`overall_progress\` ke target milestone, membuka milestone berikutnya, dan mengirim notifikasi ke ketua peneliti.
- \`LAPORAN_AKHIR\` tetap \`PENDING\` dan **menunggu persetujuan Ketua LPPM** (endpoint \`PATCH /pengabdian-documents/{documentId}/verify\`).
- \`isDraft: true\` tetap menyimpan status \`DRAFT\` (belum dianggap submit).

**Ketentuan file:**
- Format: PDF, DOCX, XLSX, ZIP
- MIME type: 
  - \`application/pdf\`
  - \`application/vnd.openxmlformats-officedocument.wordprocessingml.document\`
  - \`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet\`
  - \`application/zip\`
  - \`application/x-zip-compressed\`
- Ukuran maksimal **10 MB** per file

**Catatan implementasi:**
- File disimpan ke Supabase Storage bucket \`lppm_documents\`.
- Metadata disimpan ke tabel \`PengabdianDocuments\`.
- Path upload: \`pengabdian/{projectId}/milestone_{milestoneId}/{timestamp}-{filename}\`
          `,
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  required: ["projectId", "milestoneId"],
                  properties: {
                    projectId: {
                      type: "integer",
                      minimum: 1,
                      example: 1,
                    },
                    milestoneId: {
                      type: "integer",
                      minimum: 1,
                      example: 2,
                    },
                    isDraft: {
                      type: "boolean",
                      example: true,
                      description:
                        "Jika true, dokumen disimpan dengan status DRAFT. Jika false/omit, dokumen non-akhir langsung APPROVED otomatis, sedangkan LAPORAN_AKHIR status awalnya PENDING (menunggu Ketua LPPM).",
                    },
                    laporan: {
                      type: "string",
                      format: "binary",
                      description:
                        "File laporan utama milestone (opsional, max 1 file).",
                    },
                    logbook: {
                      type: "string",
                      format: "binary",
                      description:
                        "File logbook kegiatan (opsional, max 1 file).",
                    },
                    anggaran: {
                      type: "string",
                      format: "binary",
                      description:
                        "File bukti penggunaan anggaran (opsional, max 1 file).",
                    },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Dokumen milestone berhasil diunggah",
              content: {
                "application/json": {
                  example: {
                    message: "Dokumen milestone berhasil diunggah.",
                    data: [
                      {
                        id: 101,
                        project_id: 1,
                        milestone_id: 2,
                        document_type: "LAPORAN_KEMAJUAN_2",
                        title: "Laporan Tahap 2.docx",
                        file_path:
                          "pengabdian/1/milestone_2/1711234567000-Laporan_Tahap_2.docx",
                        file_size: 845321,
                        mime_type:
                          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                        verification_status: "DRAFT",
                        verification_notes: null,
                        uploaded_by: 3,
                        uploaded_at: "2026-03-23T09:12:00.000Z",
                        public_url:
                          "https://<supabase>/storage/v1/object/public/lppm_documents/pengabdian/1/milestone_2/1711234567000-Laporan_Tahap_2.docx",
                        upload_field: "laporan",
                      },
                      {
                        id: 102,
                        project_id: 1,
                        milestone_id: 2,
                        document_type: "LOGBOOK_KEGIATAN",
                        title: "Logbook Minggu 3.pdf",
                        file_path:
                          "pengabdian/1/milestone_2/1711234568000-Logbook_Minggu_3.pdf",
                        file_size: 221003,
                        mime_type: "application/pdf",
                        verification_status: "DRAFT",
                        verification_notes: null,
                        uploaded_by: 3,
                        uploaded_at: "2026-03-23T09:12:00.000Z",
                        public_url:
                          "https://<supabase>/storage/v1/object/public/lppm_documents/pengabdian/1/milestone_2/1711234568000-Logbook_Minggu_3.pdf",
                        upload_field: "logbook",
                      },
                    ],
                  },
                },
              },
            },
            400: {
              description: "Validasi input/file gagal",
              content: {
                "application/json": {
                  examples: {
                    invalidPayload: {
                      value: {
                        message: "milestoneId wajib diisi.",
                      },
                    },
                    noFiles: {
                      value: {
                        message:
                          "Minimal satu file wajib diunggah (laporan, logbook, atau anggaran).",
                      },
                    },
                    invalidFileType: {
                      value: {
                        message:
                          "File type tidak didukung. Format yang diperbolehkan: PDF, DOCX, XLSX, ZIP. Anda mengunggah: image/png",
                      },
                    },
                    fileTooLarge: {
                      value: {
                        message: "Ukuran file terlalu besar. Maksimal 10 MB.",
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized." },
                },
              },
            },
            404: {
              description: "Project pengabdian tidak ditemukan",
              content: {
                "application/json": {
                  example: {
                    message: "Proyek pengabdian dengan ID 1 tidak ditemukan.",
                  },
                },
              },
            },
            500: { description: "Internal server error" },
          },
        },
      },

      "/pengabdian-documents/{projectId}": {
        get: {
          tags: ["Pengabdian Documents"],
          summary: "Ambil semua dokumen berdasarkan project ID",
          description: `
Mengambil daftar dokumen laporan pengabdian berdasarkan \`projectId\`.

**Role akses:**
- Semua role terautentikasi (wajib login)
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "projectId",
              in: "path",
              required: true,
              schema: { type: "integer", minimum: 1, example: 1 },
              description: "ID project pengabdian.",
            },
          ],
          responses: {
            200: {
              description: "Berhasil mengambil daftar dokumen project",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: {
                        type: "string",
                        example: "Dokumen berhasil diambil.",
                      },
                      data: {
                        type: "array",
                        items: {
                          $ref: "#/components/schemas/PengabdianDocument",
                        },
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: "Parameter projectId tidak valid",
              content: {
                "application/json": {
                  example: { message: "projectId harus berupa angka positif." },
                },
              },
            },
            401: { description: "Unauthorized" },
            404: {
              description: "Project pengabdian tidak ditemukan",
              content: {
                "application/json": {
                  example: {
                    message: "Proyek pengabdian dengan ID 1 tidak ditemukan.",
                  },
                },
              },
            },
            500: { description: "Internal server error" },
          },
        },
      },

      "/pengabdian-documents/{documentId}/verify": {
        patch: {
          tags: ["Pengabdian Documents"],
          summary: "Verifikasi dokumen pengabdian",
          description: `
Memperbarui status verifikasi dokumen dan catatan verifikator.

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM

**Catatan:**
- Endpoint ini kini relevan terutama untuk \`LAPORAN_AKHIR\`, karena dokumen lain di-approve otomatis saat diunggah.

**Status yang tersedia saat ini:**
- DRAFT
- PENDING
- APPROVED
- REJECTED
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "documentId",
              in: "path",
              required: true,
              schema: { type: "integer", minimum: 1, example: 10 },
              description: "ID dokumen pengabdian.",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["status"],
                  properties: {
                    status: {
                      type: "string",
                      enum: ["DRAFT", "PENDING", "APPROVED", "REJECTED"],
                      example: "APPROVED",
                    },
                    notes: {
                      type: "string",
                      maxLength: 1000,
                      example: "Dokumen sudah sesuai format pelaporan.",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Verifikasi dokumen berhasil diperbarui",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Dokumen berhasil diverifikasi dengan status APPROVED.",
                    data: {
                      id: 10,
                      verification_status: "APPROVED",
                      verification_notes:
                        "Dokumen sudah sesuai format pelaporan.",
                    },
                  },
                },
              },
            },
            400: {
              description: "Input tidak valid",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Status tidak valid. Status yang diperbolehkan: DRAFT, PENDING, APPROVED, REJECTED.",
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: {
              description: "Forbidden — hanya KETUA_LPPM atau STAFF_LPPM",
            },
            404: {
              description: "Dokumen tidak ditemukan",
              content: {
                "application/json": {
                  example: {
                    message: "Dokumen dengan ID 10 tidak ditemukan.",
                  },
                },
              },
            },
            500: { description: "Internal server error" },
          },
        },
      },

      "/pengabdian-documents/{documentId}": {
        delete: {
          tags: ["Pengabdian Documents"],
          summary: "Hapus dokumen pengabdian",
          description: `
Menghapus dokumen dari Supabase Storage dan metadata di database.

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM

**Aturan bisnis:**
- Dokumen dengan status \`APPROVED\` tidak dapat dihapus.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "documentId",
              in: "path",
              required: true,
              schema: { type: "integer", minimum: 1, example: 10 },
              description: "ID dokumen pengabdian.",
            },
          ],
          responses: {
            200: {
              description: "Dokumen berhasil dihapus",
              content: {
                "application/json": {
                  example: {
                    message: "Dokumen berhasil dihapus.",
                    id: 10,
                  },
                },
              },
            },
            400: {
              description:
                "Dokumen sudah APPROVED sehingga tidak boleh dihapus",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Dokumen yang sudah disetujui tidak dapat dihapus.",
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: {
              description: "Forbidden — hanya KETUA_LPPM atau STAFF_LPPM",
            },
            404: {
              description: "Dokumen tidak ditemukan",
              content: {
                "application/json": {
                  example: {
                    message: "Dokumen dengan ID 10 tidak ditemukan.",
                  },
                },
              },
            },
            500: { description: "Internal server error" },
          },
        },
      },

      /** ================= FINANCE ================= */
      "/finances/summary": {
        get: {
          tags: ["Finance"],
          summary: "Ambil ringkasan anggaran hibah",
          description: `
Mengambil ringkasan keuangan global dari sistem pengabdian.

**Perhitungan:**
- \`total_anggaran_hibah\` = total \`funding_request_amount\` proposal yang sudah memiliki project pengabdian.
- \`dana_terserap\` = total \`realized_amount\` pada project dengan status pencairan \`TERCAIRKAN\`.
- \`sisa_anggaran\` = \`total_anggaran_hibah - dana_terserap\`.

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM
          `,
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Ringkasan anggaran berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    message: "Ringkasan anggaran berhasil diambil.",
                    data: {
                      total_anggaran_hibah: 250000000,
                      dana_terserap: 120000000,
                      sisa_anggaran: 130000000,
                    },
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: {
              description: "Forbidden — hanya KETUA_LPPM atau STAFF_LPPM",
            },
            500: { description: "Internal server error" },
          },
        },
      },

      "/finances/projects": {
        get: {
          tags: ["Finance"],
          summary: "Ambil daftar proyek keuangan",
          description: `
Mengambil daftar proyek pengabdian beserta data keuangan dan relasi proposal/peneliti.

**Role akses:**
- KETUA_LPPM
- STAFF_LPPM
          `,
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Daftar proyek keuangan berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    message: "Daftar proyek keuangan berhasil diambil.",
                    data: [
                      {
                        id: 7,
                        proposal_id: 12,
                        project_code: "PENG-2026-12",
                        title: "Pemberdayaan UMKM Berbasis Digital",
                        disbursement_status: "MENUNGGU_PERSETUJUAN",
                        realized_amount: 0,
                        disbursed_at: null,
                        status: "SEDANG_BERJALAN",
                        created_at: "2026-04-01T08:00:00.000Z",
                        updated_at: "2026-04-01T08:00:00.000Z",
                        proposal: {
                          id: 12,
                          title: "Pemberdayaan UMKM Berbasis Digital",
                          funding_request_amount: 75000000,
                          user: {
                            id: 3,
                            name: "Budi Santoso",
                            email: "budi@kampus.ac.id",
                          },
                        },
                      },
                    ],
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: {
              description: "Forbidden — hanya KETUA_LPPM atau STAFF_LPPM",
            },
            500: { description: "Internal server error" },
          },
        },
      },

      "/finances/projects/{id}/disburse": {
        patch: {
          tags: ["Finance"],
          summary: "Cairkan dana proyek",
          description: `
Mencairkan dana proyek pengabdian.

**Role akses:**
- KEUANGAN (\`keuangan.cairkan\`)

**Prasyarat:**
- \`disbursement_status\` harus \`DISETUJUI\` — otomatis terjadi saat proposal di-ACC Ketua LPPM (\`ACCEPTED\`).

**Aksi yang dilakukan:**
- set \`disbursement_status\` menjadi \`TERCAIRKAN\`
- set \`realized_amount\` dari input admin
- set \`disbursed_at\` otomatis ke waktu saat ini
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer", minimum: 1, example: 7 },
              description: "ID project pengabdian.",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["realized_amount"],
                  properties: {
                    realized_amount: {
                      type: "number",
                      minimum: 1,
                      example: 50000000,
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Dana proyek berhasil dicairkan",
              content: {
                "application/json": {
                  example: {
                    message: "Dana proyek berhasil dicairkan.",
                    data: {
                      id: 7,
                      disbursement_status: "TERCAIRKAN",
                      realized_amount: 50000000,
                      disbursed_at: "2026-04-04T09:00:00.000Z",
                      proposal: {
                        id: 12,
                        title: "Pemberdayaan UMKM Berbasis Digital",
                        funding_request_amount: 75000000,
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi gagal atau nominal melebihi pagu",
              content: {
                "application/json": {
                  examples: {
                    invalidId: {
                      summary: "ID path tidak valid",
                      value: {
                        message: "id harus berupa angka bulat positif.",
                      },
                    },
                    zodValidation: {
                      summary: "Body tidak valid",
                      value: {
                        message: "Validation failed.",
                        errors: [
                          {
                            field: "realized_amount",
                            message: "realized_amount harus lebih dari 0.",
                          },
                        ],
                      },
                    },
                    overBudget: {
                      summary: "Nominal melebihi pagu proposal",
                      value: {
                        message:
                          "realized_amount melebihi funding_request_amount.",
                      },
                    },
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: {
              description: "Forbidden — hanya KETUA_LPPM",
            },
            404: {
              description: "Proyek tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "Proyek pengabdian tidak ditemukan." },
                },
              },
            },
            500: { description: "Internal server error" },
          },
        },
      },

      /** ================= DASHBOARD ================= */
      "/dashboard/admin": {
        get: {
          tags: ["Dashboard"],
          summary: "Ambil data dashboard Ketua LPPM (fokus Penelitian)",
          description: `
Mengambil data dashboard khusus **KETUA_LPPM** untuk kebutuhan tampilan ringkasan statistik **penelitian**.

**Filter tahun:** tanpa parameter, semua agregat dihitung dari seluruh data proposal (trend = 6 bulan terakhir).
Dengan \`?tahun=2026\`, seluruh agregat proposal (summaryCards kecuali \`dosenAktif\`, statusChart, kategoriChart, fakultasChart, trendBulanan, recentProposals) difilter ke tahun berjalan — trend menampilkan 12 bulan tahun tersebut.

Struktur data:
- **summaryCards**: total proposal, dosen aktif, proposal disetujui, menunggu review.
- **statusChart**: distribusi jumlah proposal berdasarkan status.
- **kategoriChart**: distribusi jumlah proposal berdasarkan skema.
- **trendBulanan**: jumlah proposal per bulan (6 bulan terakhir, atau 12 bulan saat filter tahun aktif).
- **fakultasChart**: distribusi jumlah proposal berdasarkan fakultas (urut menurun).
- **recentProposals**: 6 proposal terbaru (\`id, title, status, created_at\`).
- **tahunTersedia**: daftar tahun unik dari \`created_at\` proposal — untuk isi dropdown filter.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "tahun",
              in: "query",
              required: false,
              schema: { type: "integer" },
              description:
                "Tahun filter (opsional, mis. 2026). Tanpa parameter = semua tahun.",
              example: 2026,
            },
          ],
          responses: {
            200: {
              description: "Data dashboard berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    message: "Success",
                    data: {
                      summaryCards: {
                        totalProposal: 42,
                        dosenAktif: 18,
                        proposalDisetujui: 11,
                        menungguReview: 9,
                      },
                      statusChart: [
                        { status: "DRAFT", jumlah: 6 },
                        { status: "SUBMITTED", jumlah: 8 },
                        { status: "ADMIN_VERIFIED", jumlah: 5 },
                        { status: "UNDER_REVIEW", jumlah: 4 },
                        { status: "REVISION", jumlah: 3 },
                        { status: "ACCEPTED", jumlah: 11 },
                        { status: "REJECTED", jumlah: 5 },
                      ],
                      kategoriChart: [
                        { skema: "PENELITIAN_PENGEMBANGAN", jumlah: 17 },
                        { skema: "Penelitian Terapan", jumlah: 14 },
                        { skema: "Tanpa Skema", jumlah: 11 },
                      ],
                      trendBulanan: [
                        { bulan: "Nov", jumlah: 3 },
                        { bulan: "Des", jumlah: 5 },
                        { bulan: "Jan", jumlah: 7 },
                        { bulan: "Feb", jumlah: 6 },
                        { bulan: "Mar", jumlah: 9 },
                        { bulan: "Apr", jumlah: 4 },
                      ],
                      fakultasChart: [
                        { fakultas: "Teknik", jumlah: 18 },
                        { fakultas: "Ekonomi", jumlah: 14 },
                        { fakultas: "Tanpa Fakultas", jumlah: 10 },
                      ],
                      recentProposals: [
                        {
                          id: 42,
                          title: "Penelitian AI untuk Pertanian",
                          status: "SUBMITTED",
                          created_at: "2026-11-01T08:00:00.000Z",
                        },
                      ],
                      tahunTersedia: [2026, 2025, 2024],
                    },
                  },
                },
              },
            },
            400: {
              description: "Query tahun tidak valid",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Query tahun harus berupa angka tahun yang valid (mis. 2026).",
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized." },
                },
              },
            },
            403: {
              description: "Forbidden — hanya KETUA_LPPM",
              content: {
                "application/json": {
                  example: {
                    message:
                      "You do not have permission to access this resource.",
                  },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengambil data dashboard.",
                  },
                },
              },
            },
          },
        },
      },

      "/dashboard/staff": {
        get: {
          tags: ["Dashboard"],
          summary: "Ambil data Dashboard Staff LPPM (fokus proposal)",
          description: `
Mengambil data dashboard khusus **STAFF_LPPM** — fokus pada siklus **proposal penelitian** (widget KKM tidak termasuk; gunakan \`/dashboard/kkm\`).

Seluruh angka **di-derive dari data nyata** (tidak ada nilai hardcode):

- **summaryCards**: \`totalProposal\`, \`perluVerifikasi\` (proposal berstatus \`SUBMITTED\`), \`proposalDisetujui\` (\`ACCEPTED\`), \`dosenAktif\` (akun dosen aktif).
- **verifikasiChart**: donut pipeline verifikasi (\`Draft, Perlu Verifikasi, Terverifikasi, Dalam Review, Disetujui, Ditolak\`) — selalu dijumlahkan = \`totalProposal\`.
- **aktivitasMingguan**: 7 hari terakhir (urut, terakhir = hari ini) — \`masuk\` (berdasarkan \`created_at\`) dan \`diproses\` (berdasarkan \`updated_at\`).
- **proposalPerluVerifikasi**: maks 5 proposal \`SUBMITTED\`, antrean terlama lebih dulu (\`id, title, faculty, status, created_at\`).
- **prioritas**: turunan data — \`verifikasi\` (menunggu verifikasi), \`plotting\` (SUBMITTED tanpa reviewer), \`review\` (status UNDER_REVIEW). Key dipetakan ke label & rute halaman di sisi FE.
- **recentProposals**: 5 proposal terbaru (\`id, title, status, created_at\`).
          `,
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Data dashboard staff berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    message: "Success",
                    data: {
                      summaryCards: {
                        totalProposal: 45,
                        perluVerifikasi: 6,
                        proposalDisetujui: 14,
                        dosenAktif: 8,
                      },
                      verifikasiChart: [
                        { label: "Draft", jumlah: 12 },
                        { label: "Perlu Verifikasi", jumlah: 6 },
                        { label: "Terverifikasi", jumlah: 5 },
                        { label: "Dalam Review", jumlah: 8 },
                        { label: "Disetujui", jumlah: 14 },
                        { label: "Ditolak", jumlah: 0 },
                      ],
                      aktivitasMingguan: [
                        {
                          tanggal: "2026-11-11",
                          hari: "Sel",
                          masuk: 2,
                          diproses: 3,
                        },
                        {
                          tanggal: "2026-11-17",
                          hari: "Sen",
                          masuk: 4,
                          diproses: 5,
                        },
                      ],
                      proposalPerluVerifikasi: [
                        {
                          id: 42,
                          title: "Penelitian AI untuk Pertanian",
                          faculty: "Fakultas Teknik",
                          status: "SUBMITTED",
                          created_at: "2026-11-01T08:00:00.000Z",
                        },
                      ],
                      prioritas: [
                        { key: "verifikasi", jumlah: 6 },
                        { key: "plotting", jumlah: 4 },
                        { key: "review", jumlah: 8 },
                      ],
                      recentProposals: [
                        {
                          id: 45,
                          title: "Observasi Limbah Industri",
                          status: "SUBMITTED",
                          created_at: "2026-11-16T09:30:00.000Z",
                        },
                      ],
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized." },
                },
              },
            },
            403: {
              description: "Forbidden — hanya STAFF_LPPM",
              content: {
                "application/json": {
                  example: {
                    message:
                      "You do not have permission to access this resource.",
                  },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengambil data dashboard staff.",
                  },
                },
              },
            },
          },
        },
      },

      "/dashboard/kkm": {
        get: {
          tags: ["Dashboard"],
          summary: "Ambil data Dashboard KKM",
          description: `
Mengambil data agregat **Dashboard KKM** untuk memantau pelaksanaan Kuliah Kerja Mahasiswa.
Dapat diakses oleh **KETUA_LPPM** dan **STAFF_LPPM**.

**Scoping periode:** tanpa parameter, dashboard menampilkan periode berstatus **AKTIF**.
Bisa di-override dengan query \`?periode_id=\`. Jika tidak ada periode aktif, field \`periode\` bernilai \`null\` dan semua angka 0.

Struktur data:
- **periode**: referensi periode yang ditampilkan (\`id, nama_periode, tahun_akademik, status\`) atau \`null\`.
- **summary_cards**: \`total_peserta\`, \`total_kelompok\`, \`total_desa\`, \`total_dpl\` (distinct DPL), \`belum_dapat_kelompok\`, \`menunggu_verifikasi\`.
- **peserta_per_prodi**: jumlah peserta per program studi (urut menurun).
- **status_kelompok**: distribusi status kelompok — \`AKTIF\` (>=80% kuota), \`BELUM_LENGKAP\` (50-<80%), \`BERMASALAH\` (<50%) — diturunkan dari rasio terisi vs kuota.
- **distribusi_per_desa**: jumlah mahasiswa per desa penempatan, hanya peserta yang sudah memiliki kelompok (urut menurun).
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "periode_id",
              in: "query",
              required: false,
              schema: { type: "integer" },
              description:
                "ID periode KKM (opsional). Default: periode berstatus AKTIF.",
              example: 3,
            },
          ],
          responses: {
            200: {
              description: "Dashboard KKM berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    message: "Dashboard KKM berhasil diambil.",
                    data: {
                      periode: {
                        id: 3,
                        nama_periode: "KKM TERBARU 2026",
                        tahun_akademik: "2025/2026",
                        status: "AKTIF",
                      },
                      summary_cards: {
                        total_peserta: 1248,
                        total_kelompok: 98,
                        total_desa: 32,
                        total_dpl: 47,
                        belum_dapat_kelompok: 45,
                        menunggu_verifikasi: 120,
                      },
                      peserta_per_prodi: [
                        { nama: "S1 Teknik Informatika", jumlah: 220 },
                        { nama: "S1 Sistem Informasi", jumlah: 190 },
                        { nama: "S1 Farmasi", jumlah: 165 },
                      ],
                      status_kelompok: [
                        { status: "AKTIF", label: "Aktif", jumlah: 60 },
                        {
                          status: "BELUM_LENGKAP",
                          label: "Belum Lengkap",
                          jumlah: 25,
                        },
                        { status: "BERMASALAH", label: "Bermasalah", jumlah: 13 },
                      ],
                      distribusi_per_desa: [
                        { nama: "Astanajapura", jumlah: 78 },
                        { nama: "Palimanan", jumlah: 72 },
                        { nama: "Gempol", jumlah: 66 },
                      ],
                    },
                  },
                },
              },
            },
            400: {
              description: "Query periode_id tidak valid",
              content: {
                "application/json": {
                  example: {
                    message: "Query periode_id harus berupa angka yang valid.",
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized." },
                },
              },
            },
            403: {
              description: "Forbidden — hanya KETUA_LPPM atau STAFF_LPPM",
              content: {
                "application/json": {
                  example: {
                    message:
                      "You do not have permission to access this resource.",
                  },
                },
              },
            },
            404: {
              description: "Periode KKM tidak ditemukan",
              content: {
                "application/json": {
                  example: {
                    message: "Periode KKM dengan ID 999 tidak ditemukan.",
                  },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengambil dashboard KKM.",
                  },
                },
              },
            },
          },
        },
      },

      /** ================= MONITORING PROYEK ================= */
      "/monitoring/projects": {
        get: {
          tags: ["Monitoring"],
          summary: "Ambil daftar monitoring proyek + summary",
          description: `
Mengambil data monitoring proyek untuk dashboard admin, meliputi:
- Ringkasan total proyek aktif, selesai, dan terlambat.
- Daftar proyek terpaginated dengan progress dan status kalkulasi.

**Role akses:**
- KETUA_LPPM

**Catatan:**
- Jumlah data per halaman tetap **5**.
- Parameter \`search\` mencari berdasarkan judul proyek atau nama peneliti.
- Parameter \`statusFilter\` memfilter status proyek pengabdian.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "page",
              in: "query",
              required: false,
              schema: {
                type: "integer",
                minimum: 1,
                default: 1,
              },
              description: "Nomor halaman (default: 1).",
            },
            {
              name: "search",
              in: "query",
              required: false,
              schema: {
                type: "string",
                example: "budi",
              },
              description: "Pencarian judul proyek atau nama peneliti.",
            },
            {
              name: "statusFilter",
              in: "query",
              required: false,
              schema: {
                type: "string",
                enum: ["PENDING", "SEDANG_BERJALAN", "SELESAI"],
                example: "SEDANG_BERJALAN",
              },
              description: "Filter berdasarkan status proyek pengabdian.",
            },
          ],
          responses: {
            200: {
              description: "Data monitoring proyek berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    message: "Success",
                    data: {
                      summary: {
                        total_aktif: 12,
                        total_selesai: 5,
                        total_terlambat: 3,
                      },
                      data: [
                        {
                          id: 7,
                          project_code: "PENG-2026-07",
                          title: "Pemberdayaan UMKM Berbasis Digital",
                          status: "SEDANG_BERJALAN",
                          created_at: "2026-04-01T08:00:00.000Z",
                          user: {
                            name: "Budi Santoso",
                          },
                          progress_percentage: 50,
                          milestone_berikutnya: "Laporan Kemajuan 2",
                          calculated_status: "ON TRACK",
                        },
                        {
                          id: 8,
                          project_code: "PENG-2026-08",
                          title: "Pengolahan Sampah Organik Berkelanjutan",
                          status: "PENDING",
                          created_at: "2026-03-20T08:00:00.000Z",
                          user: {
                            name: "Rina Wulandari",
                          },
                          progress_percentage: 25,
                          milestone_berikutnya: "Laporan Kemajuan 1",
                          calculated_status: "DELAYED",
                        },
                      ],
                      meta: {
                        totalData: 17,
                        totalPages: 4,
                        currentPage: 1,
                        limit: 5,
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi query gagal",
              content: {
                "application/json": {
                  examples: {
                    invalidPage: {
                      value: {
                        message: "Query page harus berupa angka bulat >= 1.",
                      },
                    },
                    invalidStatusFilter: {
                      value: {
                        message:
                          "statusFilter tidak valid. Gunakan salah satu: PENDING, SEDANG_BERJALAN, SELESAI.",
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized." },
                },
              },
            },
            403: {
              description: "Forbidden — hanya KETUA_LPPM",
              content: {
                "application/json": {
                  example: {
                    message:
                      "You do not have permission to access this resource.",
                  },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengambil monitoring proyek.",
                  },
                },
              },
            },
          },
        },
      },

      "/monitoring/projects/{id}": {
        get: {
          tags: ["Monitoring"],
          summary: "Ambil detail monitoring proyek",
          description: `
Mengambil detail monitoring satu proyek berdasarkan ID.

**Role akses:**
- KETUA_LPPM

**Catatan:**
- Menyertakan data peneliti, milestones, dan dokumen.
- Field \`calculated_status\` dihitung otomatis (\`COMPLETED\`, \`DELAYED\`, \`ON TRACK\`).
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID proyek monitoring.",
              schema: {
                type: "integer",
                minimum: 1,
                example: 7,
              },
            },
          ],
          responses: {
            200: {
              description: "Detail proyek berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    message: "Success",
                    data: {
                      id: 7,
                      proposal_id: 12,
                      project_code: "PENG-2026-07",
                      title: "Pemberdayaan UMKM Berbasis Digital",
                      summary:
                        "Program pengabdian untuk peningkatan literasi digital UMKM desa.",
                      start_date: "2026-04-01T00:00:00.000Z",
                      end_date: "2026-11-30T00:00:00.000Z",
                      overall_progress: 50,
                      status: "SEDANG_BERJALAN",
                      is_archived: false,
                      created_at: "2026-04-01T08:00:00.000Z",
                      updated_at: "2026-04-10T08:00:00.000Z",
                      disbursement_status: "MENUNGGU_PERSETUJUAN",
                      realized_amount: 0,
                      disbursed_at: null,
                      user: {
                        name: "Budi Santoso",
                        nidn_nip: "0123456789",
                      },
                      progress_percentage: 50,
                      milestone_berikutnya: "Laporan Kemajuan 2",
                      calculated_status: "ON TRACK",
                      milestones: [
                        {
                          id: 21,
                          project_id: 7,
                          title: "Laporan Kemajuan 1",
                          description: null,
                          sequence: 2,
                          target_percentage: 30,
                          due_date: "2026-06-01T00:00:00.000Z",
                          status: "COMPLETED",
                          completed_at: "2026-05-28T10:00:00.000Z",
                          created_at: "2026-04-01T08:30:00.000Z",
                          updated_at: "2026-05-28T10:00:00.000Z",
                        },
                        {
                          id: 22,
                          project_id: 7,
                          title: "Laporan Kemajuan 2",
                          description: null,
                          sequence: 3,
                          target_percentage: 70,
                          due_date: "2026-08-01T00:00:00.000Z",
                          status: "PENDING",
                          completed_at: null,
                          created_at: "2026-04-01T08:30:00.000Z",
                          updated_at: "2026-04-01T08:30:00.000Z",
                        },
                      ],
                      documents: [
                        {
                          id: 91,
                          project_id: 7,
                          milestone_id: 21,
                          document_type: "LAPORAN_KEMAJUAN_1",
                          title: "Laporan Tahap 1.pdf",
                          file_path:
                            "pengabdian/7/milestone_21/1711234567000-Laporan_Tahap_1.pdf",
                          file_size: 231122,
                          mime_type: "application/pdf",
                          verification_status: "APPROVED",
                          verification_notes: "Dokumen valid.",
                          uploaded_by: 3,
                          uploaded_at: "2026-05-28T11:00:00.000Z",
                        },
                      ],
                    },
                  },
                },
              },
            },
            400: {
              description: "ID proyek tidak valid",
              content: {
                "application/json": {
                  example: { message: "ID proyek tidak valid." },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized." },
                },
              },
            },
            403: {
              description: "Forbidden — hanya KETUA_LPPM",
              content: {
                "application/json": {
                  example: {
                    message:
                      "You do not have permission to access this resource.",
                  },
                },
              },
            },
            404: {
              description: "Proyek tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "Proyek tidak ditemukan." },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengambil detail proyek.",
                  },
                },
              },
            },
          },
        },
      },

      /** ================= KKM PERIODE ================= */
      "/kkm/periods": {
        post: {
          tags: ["KKM Periode"],
          summary: "Tambah periode KKM",
          description: `
Buat periode KKM baru (Gambar 2 — Tambah Periode KKM).

**Role akses:** KETUA_LPPM
**Catatan:**
- \`tahun_akademik\` format **YYYY/YYYY** mis. \`2025/2026\` (harus berurutan).
- \`nama_periode + tahun_akademik\` harus unik (409 jika duplikat).
- Validasi urutan tanggal: \`buka < tutup < pembekalan < pelaksanaan < penarikan < deadline_laporan\`.
- \`target_peserta\` adalah **limit validasi aktif** — dipakai modul Peserta untuk blok jika kuota penuh (bukan display only).
- Jika \`status=AKTIF\` dikirim, transaksi otomatis ubah periode AKTIF lain menjadi \`DIJADWALKAN\` (hanya 1 AKTIF dalam satu waktu).
- Tombol FE: **Simpan Draft** (\`status:DRAFT\`) atau **Simpan & Aktifkan** (\`status:AKTIF\`).
          `,
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/KkmPeriod" },
                example: {
                  nama_periode: "KKM Reguler 2026",
                  tahun_akademik: "2025/2026",
                  tahun: 2026,
                  jenis: "REGULER",
                  deskripsi: "Periode KKM Reguler semester genap.",
                  tgl_buka_daftar: "2026-01-05",
                  tgl_tutup_daftar: "2026-01-20",
                  tgl_pembekalan: "2026-01-25",
                  tgl_pelaksanaan: "2026-02-01",
                  tgl_penarikan: "2026-02-28",
                  deadline_laporan: "2026-03-10",
                  target_peserta: 1248,
                  minimal_semester: 7,
                  maks_anggota_kelompok: 10,
                  boleh_lintas_fakultas: true,
                  wajib_campur_prodi: true,
                  assign_dpl_otomatis: true,
                  maks_kelompok_per_dosen: 2,
                  status: "DRAFT",
                },
              },
            },
          },
          responses: {
            201: {
              description: "Periode berhasil dibuat",
              content: { "application/json": { example: { message: "Periode KKM berhasil dibuat.", data: { id: 1, nama_periode: "KKM Reguler 2026", tahun_akademik: "2025/2026", tahun: 2026, jenis: "REGULER", status: "DRAFT" } } } },
            },
            400: { description: "Validasi gagal / urutan tanggal salah" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — hanya KETUA_LPPM" },
            409: { description: "Nama periode duplikat untuk tahun akademik yang sama" },
          },
        },
        get: {
          tags: ["KKM Periode"],
          summary: "List periode KKM (Gambar 1 — tabel)",
          description: `
Ambil daftar periode KKM untuk tabel Gambar 1.

**Role akses:** KETUA_LPPM, STAFF_LPPM
**Query:** \`page\` (default 1, 10/halaman), \`search\` (nama_periode/tahun_akademik/deskripsi), \`status\` (DRAFT/AKTIF/DIJADWALKAN/SELESAI), \`jenis\` (REGULER/TEMATIK), \`tahun\`, \`tahun_akademik\`.
Kolom FE: TAHUN, NAMA PERIODE, JENIS, PELAKSANAAN, PENARIKAN, STATUS, AKSI.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 1, default: 1 } },
            { name: "search", in: "query", required: false, schema: { type: "string", example: "Reguler" } },
            { name: "status", in: "query", required: false, schema: { type: "string", enum: ["DRAFT", "AKTIF", "DIJADWALKAN", "SELESAI"] } },
            { name: "jenis", in: "query", required: false, schema: { type: "string", enum: ["REGULER", "TEMATIK"] } },
            { name: "tahun", in: "query", required: false, schema: { type: "integer", example: 2026 } },
            { name: "tahun_akademik", in: "query", required: false, schema: { type: "string", example: "2025/2026" } },
          ],
          responses: {
            200: {
              description: "Berhasil mengambil daftar periode KKM",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil daftar periode KKM.",
                    data: [
                      { id: 1, tahun: 2026, nama_periode: "KKM Reguler 2026", jenis: "REGULER", tgl_pelaksanaan: "2026-02-01", tgl_penarikan: "2026-02-28", target_peserta: 1248, status: "AKTIF" },
                      { id: 2, tahun: 2026, nama_periode: "KKM Tematik 2026", jenis: "TEMATIK", tgl_pelaksanaan: "2026-04-01", tgl_penarikan: "2026-04-30", target_peserta: 400, status: "DRAFT" },
                      { id: 3, tahun: 2025, nama_periode: "KKM Reguler 2025", jenis: "REGULER", tgl_pelaksanaan: "2025-02-01", tgl_penarikan: "2025-02-28", target_peserta: 1100, status: "SELESAI" },
                    ],
                    meta: { totalData: 3, totalPages: 1, currentPage: 1, limit: 10 },
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
          },
        },
      },
      "/kkm/periods/active": {
        get: {
          tags: ["KKM Periode"],
          summary: "Periode aktif saat ini (banner hijau Gambar 1)",
          description: "Ambil 1 periode dengan `status=AKTIF` untuk banner hijau 'Periode aktif saat ini: KKM Reguler 2026'. Login required (semua role).",
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: "Berhasil", content: { "application/json": { example: { message: "Periode aktif ditemukan.", data: { id: 1, nama_periode: "KKM Reguler 2026", status: "AKTIF", tgl_pelaksanaan: "2026-02-01", tgl_penarikan: "2026-02-28" } } } } },
            401: { description: "Unauthorized" },
          },
        },
      },
      "/kkm/periods/run-auto-complete": {
        post: {
          tags: ["KKM Periode"],
          summary: "Trigger cron AKTIF -> SELESAI (manual)",
          description: "Jalankan auto-complete manual (KETUA_LPPM). Cron otomatis juga jalan tiap 24 jam via server — ini untuk override/test. Ubah `AKTIF` dengan `tgl_penarikan < hari ini` menjadi `SELESAI`.",
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: "Cron dijalankan", content: { "application/json": { example: { message: "Cron selesai. 1 periode diubah menjadi SELESAI.", data: { count: 1 } } } } },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
          },
        },
      },
      "/kkm/periods/{id}": {
        get: {
          tags: ["KKM Periode"],
          summary: "Detail periode KKM (Lihat Detail / pre-fill Edit)",
          description: "Ambil 1 periode by ID. Untuk icon mata & pensil di kolom AKSI Gambar 1, dan oleh **formulir pendaftaran mahasiswa** (baca periode). Role: MAHASISWA, KETUA_LPPM, STAFF_LPPM.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          responses: {
            200: { description: "Berhasil", content: { "application/json": { example: { message: "Berhasil mengambil detail periode KKM.", data: { id: 1, nama_periode: "KKM Reguler 2026", tahun_akademik: "2025/2026", status: "AKTIF" } } } } },
            400: { description: "ID tidak valid" },
            401: { description: "Unauthorized" },
            403: { description: "Role tidak berhak" },
            404: { description: "Periode tidak ditemukan" },
          },
        },
        put: {
          tags: ["KKM Periode"],
          summary: "Edit periode KKM",
          description: "Update periode (PUT full/partial). Validasi unik & urutan tanggal tetap jalan. Jika ubah `status=AKTIF` maka single-active transaction jalan. Role: KETUA_LPPM.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/KkmPeriod" } } } },
          responses: {
            200: { description: "Berhasil diperbarui", content: { "application/json": { example: { message: "Periode KKM berhasil diperbarui.", data: { id: 1, nama_periode: "KKM Reguler 2026 (Revisi)" } } } } },
            400: { description: "Validasi gagal" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
            404: { description: "Periode tidak ditemukan" },
            409: { description: "Nama duplikat" },
          },
        },
      },
      "/kkm/periods/{id}/activate": {
        patch: {
          tags: ["KKM Periode"],
          summary: "Aktifkan periode (tombol Aktifkan di row Draft)",
          description: "Ubah status periode menjadi AKTIF. Transaksi single-active: periode AKTIF lain otomatis jadi DIJADWALKAN. SELESAI tidak bisa diaktifkan kembali. Role: KETUA_LPPM.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 2 } }],
          responses: {
            200: { description: "Berhasil diaktifkan", content: { "application/json": { example: { message: "Periode KKM berhasil diaktifkan.", data: { id: 2, status: "AKTIF" } } } } },
            400: { description: "Sudah AKTIF atau status SELESAI" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
            404: { description: "Periode tidak ditemukan" },
          },
        },
      },
      "/kkm/locations": {
        post: {
          tags: ["KKM Lokasi"],
          summary: "Tambah lokasi KKM (per Desa = 1 Kelompok)",
          description: "Ketua LPPM / Admin Sistem input langsung Desa-nya. 1 row = 1 Desa = 1 Kelompok. Contoh: Kec. Plumbon 4 kelompok = tambah 4x dengan desa beda. Tanpa tema, tanpa maks kelompok.",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/KkmLocation" },
                example: { periode_id: 1, kabupaten: "Cirebon", kecamatan: "Plumbon", desa: "Karangmulya", kuota: 12 },
              },
            },
          },
          responses: {
            201: { description: "Lokasi berhasil dibuat", content: { "application/json": { example: { message: "Lokasi KKM berhasil dibuat.", data: { id: 1, periode_id: 1, desa: "Karangmulya", kecamatan: "Plumbon", kabupaten: "Cirebon", kuota: 12, terisi: 0, status: "Tersedia" } } } } },
            400: { description: "Validasi gagal / periode SELESAI" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
            409: { description: "Desa sudah ada di periode ini" },
          },
        },
        get: {
          tags: ["KKM Lokasi"],
          summary: "List lokasi KKM (tabel Desa/Kecamatan/Kabupaten, 1 Desa = 1 Kelompok)",
          description: "Flat list per Desa. Filter periode_id wajib untuk konteks. terisi & status derived (masih 0 sampai modul Kelompok/Peserta ada).",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "periode_id", in: "query", required: false, schema: { type: "integer", example: 1 } },
            { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 1, default: 1 } },
            { name: "search", in: "query", required: false, schema: { type: "string", example: "Plumbon" } },
            { name: "kecamatan", in: "query", required: false, schema: { type: "string", example: "Plumbon" } },
            { name: "kabupaten", in: "query", required: false, schema: { type: "string", example: "Cirebon" } },
            { name: "status", in: "query", required: false, schema: { type: "string", enum: ["Tersedia", "Penuh"] } },
          ],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil daftar lokasi KKM.",
                    data: [
                      { id: 1, desa: "Karangmulya", kecamatan: "Plumbon", kabupaten: "Cirebon", kuota: 12, terisi: 0, status: "Tersedia" },
                      { id: 2, desa: "Lurah", kecamatan: "Plumbon", kabupaten: "Cirebon", kuota: 12, terisi: 0, status: "Tersedia" },
                    ],
                    meta: { totalData: 4, totalPages: 1, currentPage: 1, limit: 10 },
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
          },
        },
      },
      "/kkm/locations/stats": {
        get: {
          tags: ["KKM Lokasi"],
          summary: "Statistik lokasi per periode (total desa, total kecamatan, per kecamatan)",
          description: "Untuk jawaban 'ada berapa kecamatan' dan 'Kec. Plumbon ada 4 kelompok'. Hitung distinct kecamatan & total desa/kuota dari KkmLocation.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "periode_id", in: "query", required: true, schema: { type: "integer", example: 1 } }],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil statistik lokasi KKM.",
                    data: {
                      periode: { id: 1, nama_periode: "KKM Reguler 2026", tahun_akademik: "2025/2026" },
                      total_desa: 32,
                      total_kecamatan: 5,
                      total_kuota: 338,
                      total_terisi: 0,
                      per_kecamatan: [{ kecamatan: "Plumbon", kabupaten: "Cirebon", jumlah_desa: 4, kuota: 60, terisi: 0 }],
                    },
                  },
                },
              },
            },
            400: { description: "periode_id wajib" },
            404: { description: "Periode tidak ditemukan" },
          },
        },
      },
      "/kkm/dpl": {
        get: {
          tags: ["KKM DPL"],
          summary: "List DPL KKM (tabel Manajemen DPL KKM)",
          description: "Paginated list Dosen. Kolom: NAMA DOSEN, FAKULTAS/PRODI, STATUS DPL (Aktif/Belum Ditugaskan), KELOMPOK (4/5 bar), DESA BIMBINGAN, PERIODE. Filter: search (nama/NIDN/desa), fakultas, status, periode_id. Role: KETUA_LPPM, STAFF_LPPM, ADMIN_SISTEM.",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "periode_id", in: "query", required: false, schema: { type: "integer", example: 1 } },
            { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 1, default: 1 } },
            { name: "search", in: "query", required: false, schema: { type: "string", example: "Ahmad" } },
            { name: "fakultas", in: "query", required: false, schema: { type: "string", example: "Teknik" } },
            { name: "status", in: "query", required: false, schema: { type: "string", enum: ["Aktif", "Belum Ditugaskan"] } },
          ],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil daftar DPL KKM.",
                    data: [
                      {
                        dosen: { id: 10, name: "Dr. Ahmad Fauzi, M.Kom", nidn_nip: "0412028801", fakultas: "FT", prodi: "Teknik Informatika" },
                        status_dpl: "Aktif",
                        is_dpl_aktif: true,
                        kelompok: { count: 4, maksimal: 5 },
                        desa_bimbingan: ["Astanajapura", "Palimanan"],
                        periode: { id: 1, nama_periode: "KKM Reguler 2026" },
                      },
                    ],
                    meta: { totalData: 8, totalPages: 1, currentPage: 1, limit: 10 },
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
          },
        },
      },
      "/kkm/dpl/stats": {
        get: {
          tags: ["KKM DPL"],
          summary: "Statistik DPL (4 kartu atas)",
          description: "Untuk 4 kartu: Total DPL Aktif, Belum Ditugaskan, Total Kelompok KKM, Rata-rata Bimbingan (Klp per dosen).",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "periode_id", in: "query", required: true, schema: { type: "integer", example: 1 } }],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil statistik DPL KKM.",
                    data: { periode: { id: 1, nama_periode: "KKM Reguler 2026" }, total_dpl_aktif: 5, belum_ditugaskan: 2, total_kelompok: 19, rata_rata_bimbingan: 3.8 },
                  },
                },
              },
            },
            404: { description: "Periode tidak ditemukan" },
          },
        },
      },
      "/kkm/dpl/dosen": {
        get: {
          tags: ["KKM DPL"],
          summary: "Search dosen (autocomplete Pilih Dosen di modal)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "search", in: "query", required: false, schema: { type: "string", example: "Dewi" } },
            { name: "limit", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: 50, default: 20 } },
          ],
          responses: { 200: { description: "Berhasil" }, 401: { description: "Unauthorized" } },
        },
      },
      "/kkm/dpl/kelompok": {
        get: {
          tags: ["KKM DPL"],
          summary: "List kelompok untuk checklist (modal Tugaskan)",
          description: "Query `periode_id` wajib. `unassigned_only=true` hanya yang belum punya DPL. Search cari nama/desa/kecamatan.",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "periode_id", in: "query", required: true, schema: { type: "integer", example: 1 } },
            { name: "unassigned_only", in: "query", required: false, schema: { type: "string", enum: ["true", "false"], example: "true" } },
            { name: "search", in: "query", required: false, schema: { type: "string", example: "Astanajapura" } },
          ],
          responses: { 200: { description: "Berhasil" }, 400: { description: "periode_id wajib" } },
        },
      },
      "/kkm/dpl/me": {
        get: {
          tags: ["KKM DPL"],
          summary: "Cek is_dpl_aktif untuk login user (derived, Sistem Izin Dinamis DPL)",
          description: "Role tetap DOSEN. `is_dpl_aktif = exists KkmKelompok where dpl_id=userId & periode AKTIF`. FE pakai untuk banner & hide menu KKM.",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Berhasil", content: { "application/json": { example: { message: "Berhasil cek status DPL.", data: { is_dpl_aktif: true, user_id: 10 } } } } }, 401: { description: "Unauthorized" } },
        },
      },
      "/kkm/dpl/assign": {
        post: {
          tags: ["KKM DPL"],
          summary: "Tugaskan DPL Baru (modal Assign DPL KKM)",
          description: "Body: `dosen_id, periode_id, kelompok_ids[], maksimal_kelompok` (override per-dosen). Validasi: max tidak melebihi periode.maks_kelompok_per_dosen, kelompok 1 periode, belum punya DPL lain, total tidak melebihi maksimal. Upsert KkmDplQuota + update KkmKelompok.dpl_id.",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { type: "object", required: ["dosen_id", "periode_id", "kelompok_ids", "maksimal_kelompok"], properties: { dosen_id: { type: "integer", example: 20 }, periode_id: { type: "integer", example: 1 }, kelompok_ids: { type: "array", items: { type: "integer" }, example: [1, 2, 3] }, maksimal_kelompok: { type: "integer", example: 3 } } },
              },
            },
          },
          responses: {
            200: { description: "Berhasil ditugaskan" },
            400: { description: "Validasi gagal / periode SELESAI / melebihi maksimal" },
            404: { description: "Dosen/periode/kelompok tidak ditemukan" },
            409: { description: "Kelompok sudah ditugaskan ke DPL lain" },
          },
        },
      },
      "/kkm/dpl/cabut": {
        post: {
          tags: ["KKM DPL"],
          summary: "Cabut tugas DPL (tombol Cabut merah)",
          description: "Null-kan semua KkmKelompok.dpl_id untuk dosen+periode tersebut. Akses menu KKM otomatis hilang (derived).",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { "application/json": { schema: { type: "object", required: ["dosen_id", "periode_id"], properties: { dosen_id: { type: "integer", example: 10 }, periode_id: { type: "integer", example: 1 } } } } },
          },
          responses: { 200: { description: "Berhasil dicabut" }, 404: { description: "Periode tidak ditemukan" } },
        },
      },
      "/kkm/peserta": {
        get: {
          tags: ["KKM Peserta"],
          summary: "List peserta KKM (tabel NIM/Nama/Prodi/Sem/Status Verifikasi/Status Kelompok)",
          description: "Paginated 10/halaman. Filter: periode_id wajib, search (nama/NIM/prodi/kelompok/desa), fakultas, prodi, semester, kelompok_id, status (PENDING/VERIFIED/REJECTED), status_kelompok (BelumDitempatkan/SudahDitempatkan).",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "periode_id", in: "query", required: true, schema: { type: "integer", example: 1 } },
            { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 1, default: 1 } },
            { name: "search", in: "query", required: false, schema: { type: "string", example: "Andi" } },
            { name: "fakultas", in: "query", required: false, schema: { type: "string", example: "Teknik" } },
            { name: "prodi", in: "query", required: false, schema: { type: "string", example: "Informatika" } },
            { name: "semester", in: "query", required: false, schema: { type: "integer", example: 7 } },
            { name: "kelompok_id", in: "query", required: false, schema: { type: "integer", example: 7 } },
            { name: "status", in: "query", required: false, schema: { type: "string", enum: ["PENDING", "VERIFIED", "REJECTED"] } },
            { name: "status_kelompok", in: "query", required: false, schema: { type: "string", enum: ["BelumDitempatkan", "SudahDitempatkan"] } },
          ],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil daftar peserta KKM.",
                    data: [{ id: 1, nim: "210411001", nama: "Andi Pratama", prodi: "S1 Teknik Informatika", fakultas: "Fakultas Teknik", semester: 7, status: "VERIFIED", kelompok: { id: 7, nama: "Kelompok 07", desa: "Astanajapura" }, status_kelompok: "Belum Ditempatkan" }],
                    meta: { totalData: 10, totalPages: 1, currentPage: 1, limit: 10 },
                  },
                },
              },
            },
            400: { description: "periode_id wajib" },
          },
        },
      },
      "/kkm/peserta/stats": {
        get: {
          tags: ["KKM Peserta"],
          summary: "Statistik peserta (5 kartu & 5 tabs: TOTAL/VERIFIED/PENDING/REJECTED/BELUM KELOMPOK)",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "periode_id", in: "query", required: true, schema: { type: "integer", example: 1 } }],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil statistik peserta KKM.",
                    data: { periode: { id: 1, nama_periode: "KKM Reguler 2026" }, total: 10, verified: 5, pending: 4, rejected: 1, belum_kelompok: 6 },
                  },
                },
              },
            },
          },
        },
      },
      "/kkm/peserta/export": {
        get: {
          tags: ["KKM Peserta"],
          summary: "Export peserta KKM (untuk tombol Export Data)",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "periode_id", in: "query", required: true, schema: { type: "integer", example: 1 } }],
          responses: { 200: { description: "Berhasil" } },
        },
      },
      "/kkm/peserta/{id}": {
        get: {
          tags: ["KKM Peserta"],
          summary: "Detail peserta KKM (ikon mata)",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          responses: { 200: { description: "Berhasil" }, 404: { description: "Peserta tidak ditemukan" } },
        },
        patch: {
          tags: ["KKM Peserta"],
          summary: "Update status 1 peserta (aksi centang/silang per row)",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          requestBody: {
            required: true,
            content: { "application/json": { schema: { type: "object", required: ["status"], properties: { status: { type: "string", enum: ["PENDING", "VERIFIED", "REJECTED"], example: "VERIFIED" } } } } },
          },
          responses: { 200: { description: "Berhasil" } },
        },
      },
      "/kkm/peserta/bulk-status": {
        patch: {
          tags: ["KKM Peserta"],
          summary: "Bulk update status (Verifikasi Massal / Reject) 1..N peserta",
          description: "Validasi kuota target_peserta & minimal_semester jika VERIFIED.",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { type: "object", required: ["periode_id", "peserta_ids", "status"], properties: { periode_id: { type: "integer", example: 1 }, peserta_ids: { type: "array", items: { type: "integer" }, example: [1, 2, 3] }, status: { type: "string", enum: ["PENDING", "VERIFIED", "REJECTED"], example: "VERIFIED" } } },
              },
            },
          },
          responses: { 200: { description: "Berhasil" }, 400: { description: "Kuota penuh / semester tidak cukup" } },
        },
      },
      "/kkm/peserta/assign-kelompok": {
        post: {
          tags: ["KKM Peserta"],
          summary: "Assign N peserta ke 1 kelompok (tombol Assign Kelompok)",
          description: "Validasi 1 periode, kelompok ada, kuota lokasi tidak jebol.",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { type: "object", required: ["peserta_ids", "kelompok_id"], properties: { peserta_ids: { type: "array", items: { type: "integer" }, example: [1, 2] }, kelompok_id: { type: "integer", example: 7 } } },
              },
            },
          },
          responses: { 200: { description: "Berhasil" }, 400: { description: "Kelompok penuh / beda periode" } },
        },
      },
      "/kkm/generate/stats": {
        get: {
          tags: ["KKM Generate"],
          summary: "Stats generate (Gambar 1: Total 1248, Verified 1180, Pending 68, Belum Kelompok 1180, 25 belum syarat)",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "periode_id", in: "query", required: true, schema: { type: "integer", example: 2 } }],
          responses: { 200: { description: "Berhasil", content: { "application/json": { example: { message: "Berhasil mengambil statistik generate KKM.", data: { total_peserta: 200, sudah_verified: 180, belum_verifikasi: 12, belum_kelompok: 200, total_desa: 30, total_kelompok: 30, belum_syarat_semester: 4 } } } } } },
        },
      },
      "/kkm/generate/validasi": {
        get: {
          tags: ["KKM Generate"],
          summary: "Validasi generate (Gambar 3: 32 desa, 47 DPL, 5 hampir penuh, rekomendasi)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "periode_id", in: "query", required: true, schema: { type: "integer", example: 2 } },
            { name: "jumlah_anggota_per_kelompok", in: "query", required: false, schema: { type: "integer", example: 10 } },
          ],
          responses: { 200: { description: "Berhasil" } },
        },
      },
      "/kkm/generate/preview": {
        get: {
          tags: ["KKM Generate"],
          summary: "Preview generate dry-run (Gambar 4: distribusi rata, tidak simpan)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "periode_id", in: "query", required: true, schema: { type: "integer", example: 2 } },
            { name: "jumlah_anggota_per_kelompok", in: "query", required: false, schema: { type: "integer", example: 10 } },
            { name: "pola_prodi", in: "query", required: false, schema: { type: "string", enum: ["CAMPUR", "MIN_3_PRODI", "FAKULTAS", "RANDOM"], example: "CAMPUR" } },
            { name: "gender_balance", in: "query", required: false, schema: { type: "boolean", example: false } },
            { name: "lokasi_mode", in: "query", required: false, schema: { type: "string", enum: ["RANDOM", "KUOTA"], example: "RANDOM" } },
            { name: "ikuti_kuota_desa", in: "query", required: false, schema: { type: "boolean", example: true } },
          ],
          responses: { 200: { description: "Berhasil" } },
        },
        post: {
          tags: ["KKM Generate"],
          summary: "Preview generate dry-run POST (untuk FE form Gambar 2)",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["periode_id"],
                  properties: {
                    periode_id: { type: "integer", example: 2 },
                    jumlah_anggota_per_kelompok: { type: "integer", example: 10 },
                    pola_prodi: { type: "string", enum: ["CAMPUR", "MIN_3_PRODI", "FAKULTAS", "RANDOM"], example: "CAMPUR" },
                    gender_balance: { type: "boolean", example: true },
                    lokasi_mode: { type: "string", enum: ["RANDOM", "KUOTA"], example: "RANDOM" },
                    assign_dpl_otomatis: { type: "boolean", example: false },
                    ikuti_kuota_desa: { type: "boolean", example: true },
                  },
                },
              },
            },
          },
          responses: { 200: { description: "Berhasil" } },
        },
      },
      "/kkm/generate/execute": {
        post: {
          tags: ["KKM Generate"],
          summary: "Execute generate: distribusi peserta ke kelompok (1 Desa=1 Kelompok) - Stratified Snake + Skor",
          description: "Algoritma: Filter VERIFIED+belum_kelompok+semester, Stratify prodi interleave, sort kelompok by KUOTA/RANDOM, distribusi Snake Round-Robin + skor kapasitas/gender/prodi. 1 Desa=1 Kelompok fix, bukan create kelompok baru.",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["periode_id"],
                  properties: {
                    periode_id: { type: "integer", example: 2 },
                    jumlah_anggota_per_kelompok: { type: "integer", example: 10 },
                    pola_prodi: { type: "string", enum: ["CAMPUR", "MIN_3_PRODI", "FAKULTAS", "RANDOM"], example: "CAMPUR" },
                    gender_balance: { type: "boolean", example: true },
                    lokasi_mode: { type: "string", enum: ["RANDOM", "KUOTA"], example: "RANDOM" },
                    assign_dpl_otomatis: { type: "boolean", example: false },
                    metode_dpl: { type: "string", enum: ["RANDOM", "FAKULTAS", "BEBAN_SEIMBANG"], example: "BEBAN_SEIMBANG" },
                    maks_kelompok_per_dpl: { type: "integer", example: 2 },
                    ikuti_kuota_desa: { type: "boolean", example: true },
                  },
                },
              },
            },
          },
          responses: { 200: { description: "Berhasil", content: { "application/json": { example: { message: "Berhasil generate: 180 peserta didistribusikan ke 30 kelompok.", data: { updated: 180, preview: { total_peserta: 180, total_kelompok: 30 } } } } } }, 400: { description: "Kuota desa jebol / tidak ada peserta siap" } },
        },
      },
      "/kkm/kelompok/generate": {
        post: {
          tags: ["KKM Kelompok"],
          summary: "Generate kelompok dari lokasi yang belum punya kelompok (auto-seed backfill)",
          description: "Untuk lokasi lama yang belum punya KkmKelompok. Buat Kelompok 01..N dari KkmLocation tanpa kelompok di periode tersebut. Lokasi baru auto-create jadi tidak perlu panggil ini lagi.",
          security: [{ bearerAuth: [] }],
          requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["periode_id"], properties: { periode_id: { type: "integer", example: 1 } } } } } },
          responses: { 200: { description: "Berhasil", content: { "application/json": { example: { message: "4 kelompok berhasil dibuat.", data: { created: 4 } } } } }, 404: { description: "Periode tidak ditemukan" } },
        },
      },
      "/kkm/kelompok/stats": {
        get: {
          tags: ["KKM Kelompok"],
          summary: "Statistik kelompok KKM (5 kartu dashboard)",
          description: "5 kartu: Total Kelompok, Aktif, Belum Lengkap, Bermasalah, Total Mahasiswa. Status derived dari isi vs kuota desa: **AKTIF >= 80%, BELUM_LENGKAP 50-<80%, BERMASALAH < 50%**.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "periode_id", in: "query", required: true, schema: { type: "integer", example: 2 } }],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil statistik kelompok KKM.",
                    data: {
                      periode: { id: 2, nama_periode: "KKM Periode 2040", tahun_akademik: "2040/2041" },
                      total_kelompok: 30,
                      aktif: 28,
                      belum_lengkap: 2,
                      bermasalah: 0,
                      total_mahasiswa: 180,
                    },
                  },
                },
              },
            },
            400: { description: "periode_id wajib" },
            404: { description: "Periode tidak ditemukan" },
          },
        },
      },
      "/kkm/kelompok": {
        get: {
          tags: ["KKM Kelompok"],
          summary: "Daftar kelompok KKM (card list)",
          description: "Card list kelompok per periode dengan derived status/komposisi. Tiap card: nama, DPL, desa/kecamatan, jumlah_anggota/kuota, persentase, terverifikasi, gender, chip prodi, status (AKTIF/BELUM_LENGKAP/BERMASALAH), komposisi (SEIMBANG/DOMINASI/PERLU_PENYESUAIAN). Filter status & komposisi dihitung in-memory setelah aggregate.",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "periode_id", in: "query", required: true, schema: { type: "integer", example: 2 } },
            { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 1, default: 1 } },
            { name: "search", in: "query", required: false, schema: { type: "string", description: "nama kelompok / DPL / desa / kecamatan", example: "Plumbon" } },
            { name: "status", in: "query", required: false, schema: { type: "string", enum: ["AKTIF", "BELUM_LENGKAP", "BERMASALAH"] } },
            { name: "komposisi", in: "query", required: false, schema: { type: "string", enum: ["SEIMBANG", "DOMINASI", "PERLU_PENYESUAIAN"] } },
            { name: "desa", in: "query", required: false, schema: { type: "string", example: "Plumbon" } },
            { name: "dpl_id", in: "query", required: false, schema: { type: "integer", example: 10 } },
          ],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil daftar kelompok KKM.",
                    data: [
                      {
                        id: 1,
                        nama: "Kelompok 01",
                        dpl_id: 10,
                        dpl_name: "Dr. Ahmad Fauzi, M.Kom",
                        lokasi: { desa: "Astanajapura", kecamatan: "Astanajapura", kabupaten: "Cirebon", kuota: 10 },
                        jumlah_anggota: 10,
                        terverifikasi: 8,
                        pending: 2,
                        rejected: 0,
                        gender: { laki: 5, perempuan: 5, unknown: 0 },
                        prodi: [{ nama: "Teknik Informatika", jumlah: 3 }, { nama: "Manajemen", jumlah: 2 }],
                        status: "AKTIF",
                        komposisi: "SEIMBANG",
                        persentase_terisi: 100,
                      },
                    ],
                    meta: { totalData: 30, totalPages: 3, currentPage: 1, limit: 12 },
                  },
                },
              },
            },
            400: { description: "periode_id wajib" },
            404: { description: "Periode tidak ditemukan" },
          },
        },
      },
      "/kkm/kelompok/me": {
        get: {
          tags: ["KKM Kelompok"],
          summary: "Kelompok saya (mahasiswa)",
          description:
            "Kelompok milik mahasiswa yang login untuk halaman \"Kelompok Saya\": identitas kelompok + periode + lokasi, DPL (nama/prodi/fakultas/nomor HP), daftar anggota (dengan penanda is_saya), dan statistik (logbook minggu berjalan, jumlah dokumen kelompok). Utamakan peserta pada periode AKTIF; 404 bila mahasiswa belum tergabung kelompok mana pun.",
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil data kelompok saya.",
                    data: {
                      kelompok: {
                        id: 7,
                        nama: "Kelompok 07",
                        status: "AKTIF",
                        periode: { id: 2, nama_periode: "KKM Reguler 2026", tahun_akademik: "2025/2026", status: "AKTIF" },
                        lokasi: { desa: "Astanajapura", kecamatan: "Astanajapura", kabupaten: "Cirebon" },
                      },
                      jumlah_anggota: 10,
                      dpl: {
                        user_id: 10,
                        nama: "Dr. Ahmad Fauzi, M.Kom",
                        nomor_hp: "081234567890",
                        fakultas: "Fakultas Teknik",
                        prodi: "Teknik Informatika",
                      },
                      anggota: [
                        {
                          peserta_id: 101,
                          user_id: 201,
                          nim: "2210512001",
                          nama: "Andi Pratama",
                          fakultas: "Fakultas Teknik",
                          prodi: "Teknik Informatika",
                          status: "VERIFIED",
                          is_saya: true,
                        },
                      ],
                      stats: { logbook_minggu_ini: 4, dokumen_kelompok: 3 },
                    },
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: { description: "Hanya untuk role MAHASISWA" },
            404: { description: "Kelompok KKM Anda belum ditetapkan. Hubungi panitia/LPPM." },
          },
        },
      },
      "/kkm/kelompok/{id}": {
        get: {
          tags: ["KKM Kelompok"],
          summary: "Detail kelompok KKM (halaman Detail)",
          description: "Info kelompok + kartu verifikasi (verified/pending/rejected) + Progress KKM 5 tahap (Pembentukan, Pembekalan, Pelaksanaan, Logbook, Laporan Akhir — derived dari tanggal KkmPeriod) + pie prodi + distribusi gender + daftar anggota (dengan search di FE) + dokumen kelompok + blok `monitoring` (progress 0-100, tahapan, indikator, status, jumlah logbook — turunan dokumen & aktivitas). **Role:** KETUA_LPPM, STAFF_LPPM, dan DOSEN (DPL) — untuk DOSEN hanya boleh kelompok yang ia bimbing (`dpl_id` miliknya), selain itu **403** \"Anda bukan DPL kelompok ini.\". Program Kerja & Riwayat Aktivitas TIDAK dibikin.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil detail kelompok KKM.",
                    data: {
                      id: 1,
                      nama: "Kelompok 01",
                      status: "AKTIF",
                      komposisi: "SEIMBANG",
                      persentase_terisi: 100,
                      jumlah_anggota: 10,
                      kuota: 10,
                      verifikasi: { verified: 8, pending: 2, rejected: 0 },
                      periode: { id: 2, nama_periode: "KKM Periode 2040", tahun_akademik: "2040/2041", jenis: "REGULER", status: "AKTIF" },
                      progress: {
                        stages: [
                          { key: "PEMBENTUKAN", label: "Pembentukan", date: null, done: true },
                          { key: "PEMBEKALAN", label: "Pembekalan", date: "2040-01-15", done: true },
                          { key: "PELAKSANAAN", label: "Pelaksanaan", date: "2040-02-01", done: true },
                          { key: "LOGBOOK", label: "Logbook", date: "2040-03-01", done: false },
                          { key: "LAPORAN_AKHIR", label: "Laporan Akhir", date: "2040-03-15", done: false },
                        ],
                        tahap_saat_ini: "Logbook",
                      },
                      monitoring: {
                        progress: 80,
                        tahapan: "LOGBOOK_AKTIF",
                        tahapan_label: "Logbook Aktif",
                        indikator: "NORMAL",
                        indikator_label: "Normal",
                        status: "AKTIF",
                        status_label: "Aktif",
                        logbook: { jumlah: 15, delta: -2 },
                      },
                      lokasi: { id: 1, desa: "Astanajapura", kecamatan: "Astanajapura", kabupaten: "Cirebon", kuota: 10 },
                      dpl: { id: 10, name: "Dr. Ahmad Fauzi, M.Kom", email: "ahmad@umc.ac.id", nidn_nip: "0412028801" },
                      gender: { laki: 5, perempuan: 5, unknown: 0 },
                      prodi: [{ nama: "Teknik Informatika", jumlah: 3 }],
                      anggota: [
                        { peserta_id: 1, user_id: 51, nim: "210411001", nama: "Andi Pratama", email: "210411001@student.umc.ac.id", semester: 7, nomor_hp: "081234567890", jenis_kelamin: "Laki-laki", fakultas: "FT", prodi: "Teknik Informatika", status: "VERIFIED" },
                      ],
                      dokumen: [
                        { id: 1, document_type: "PROPOSAL_PROGRAM_KERJA", title: "proposal.pdf", file_size: 102400, mime_type: "application/pdf", uploaded_at: "2040-01-20T00:00:00.000Z", uploaded_by: "Ketua LPPM", url: "https://...supabase.co/.../proposal.pdf" },
                      ],
                    },
                  },
                },
              },
            },
            404: { description: "Kelompok tidak ditemukan" },
          },
        },
        patch: {
          tags: ["KKM Kelompok"],
          summary: "Edit kelompok KKM (ganti / cabut DPL saja)",
          description: "Desa/lokasi TIDAK bisa diubah di endpoint ini (1 Desa = 1 Kelompok) — ganti desa lewat menu Lokasi KKM. Body: `dpl_id` (integer = assign DPL baru dengan validasi kuota KkmDplQuota/periode; null = cabut DPL kelompok ini). Periode SELESAI ditolak.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { type: "object", properties: { dpl_id: { type: ["integer", "null"], example: 11, description: "null = cabut DPL" } } },
                examples: {
                  gantiDPL: { value: { dpl_id: 11 } },
                  cabutDPL: { value: { dpl_id: null } },
                },
              },
            },
          },
          responses: {
            200: { description: "Berhasil", content: { "application/json": { example: { message: "Kelompok berhasil diubah.", data: { id: 1, dpl_id: 11 } } } } },
            400: { description: "DPL kuota penuh / periode SELESAI / tidak ada perubahan" },
            409: { description: "Kelompok sudah punya DPL lain" },
            404: { description: "Kelompok tidak ditemukan" },
          },
        },
      },
      "/kkm/kelompok/{id}/anggota": {
        post: {
          tags: ["KKM Kelompok"],
          summary: "Tambah anggota ke kelompok (tombol + Tambah Mahasiswa di Edit)",
          description: "Body: `peserta_ids[]` (KkmPeserta.id, status PENDING/VERIFIED). Validasi: peserta satu periode, belum ditempatkan di kelompok lain (pindah kelompok pakai `/kkm/peserta/assign-kelompok`), kuota desa tidak terlampaui. Periode SELESAI ditolak.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["peserta_ids"], properties: { peserta_ids: { type: "array", items: { type: "integer" }, example: [1, 2, 3] } } } } } },
          responses: {
            200: { description: "Berhasil", content: { "application/json": { example: { message: "Berhasil menambah 3 anggota ke kelompok.", data: { count: 3 } } } } },
            400: { description: "Kelompok penuh / peserta sudah di kelompok lain / periode SELESAI" },
            404: { description: "Kelompok / peserta tidak ditemukan" },
          },
        },
      },
      "/kkm/kelompok/{id}/anggota/{pesertaId}": {
        delete: {
          tags: ["KKM Kelompok"],
          summary: "Hapus anggota dari kelompok (🗑 di Daftar Anggota)",
          description: "Set `KkmPeserta.kelompok_id = null` (kembali ke Belum Ditempatkan), peserta TIDAK dihapus.",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } },
            { name: "pesertaId", in: "path", required: true, schema: { type: "integer", example: 1 } },
          ],
          responses: {
            200: { description: "Berhasil", content: { "application/json": { example: { message: "Anggota berhasil dihapus dari kelompok.", data: { id: 1, kelompok_id: null } } } } },
            400: { description: "Peserta bukan anggota kelompok ini" },
            404: { description: "Peserta tidak ditemukan" },
          },
        },
      },
      "/kkm/kelompok/{id}/dokumen": {
        post: {
          tags: ["KKM Kelompok"],
          summary: "Upload dokumen kelompok (multipart/form-data)",
          description: "Field: `file` (PDF, maks 10 MB) + `document_type` (PROPOSAL_PROGRAM_KERJA | LOGBOOK_KELOMPOK | LAPORAN_AKHIR). 1 kelompok = 1 dokumen per jenis; upload baru menggantikan yang lama (file lama dihapus dari storage).",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  required: ["file", "document_type"],
                  properties: {
                    file: { type: "string", format: "binary" },
                    document_type: { type: "string", enum: ["PROPOSAL_PROGRAM_KERJA", "LOGBOOK_KELOMPOK", "LAPORAN_AKHIR"] },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: "Berhasil", content: { "application/json": { example: { message: "Dokumen kelompok berhasil diunggah.", data: { id: 1, document_type: "PROPOSAL_PROGRAM_KERJA", title: "proposal.pdf" } } } } },
            400: { description: "File bukan PDF / > 10 MB / document_type salah" },
            404: { description: "Kelompok tidak ditemukan" },
          },
        },
      },
      "/kkm/kelompok/dokumen/{docId}": {
        delete: {
          tags: ["KKM Kelompok"],
          summary: "Hapus dokumen kelompok",
          description: "Hapus row + file di Supabase Storage.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "docId", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          responses: {
            200: { description: "Berhasil", content: { "application/json": { example: { message: "Dokumen kelompok berhasil dihapus.", data: { id: 1 } } } } },
            404: { description: "Dokumen tidak ditemukan" },
          },
        },
      },
      "/kkm/monitoring": {
        get: {
          tags: ["KKM Monitoring"],
          summary: "Monitoring KKM (tabel per-kelompok: progres, tahapan, indikator, status)",
          description: "Memantau progres tiap kelompok secara real-time. **Role:** KETUA_LPPM, STAFF_LPPM, dan DOSEN (DPL). **Untuk DOSEN:** `dpl_id` dipaksa ke user yang login di server (query param diabaikan), sehingga hanya kelompok bimbingannya sendiri yang tampil. Query `periode_id` opsional (default: periode AKTIF). Tiap baris memuat: jumlah anggota, DPL (+ \"terakhir\" 3 hari lalu), logbook (jumlah entri + delta mingguan), tahapan (derived dokumen), progres 0-100, indikator, dan status monitoring. `stats` (5 kartu + rata-rata progres) dihitung dari seluruh kelompok periode (sebelum filter status/search). `filters` = opsi dropdown desa & DPL.",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "periode_id", in: "query", required: false, schema: { type: "integer", example: 3 }, description: "Kosongkan untuk periode AKTIF." },
            { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 1, default: 1 } },
            { name: "search", in: "query", required: false, schema: { type: "string", example: "Astanajapura" }, description: "Cari nama kelompok / desa / kecamatan / DPL." },
            { name: "status", in: "query", required: false, schema: { type: "string", enum: ["AKTIF", "PERLU_PERHATIAN", "BERMASALAH", "SELESAI"] } },
            { name: "desa", in: "query", required: false, schema: { type: "string", example: "Astanajapura" } },
            { name: "dpl_id", in: "query", required: false, schema: { type: "integer", example: 10 } },
          ],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil monitoring KKM.",
                    periode: { id: 3, nama_periode: "KKM TERBARU 2026", tahun_akademik: "2026/2027", status: "AKTIF" },
                    data: [
                      {
                        id: 1,
                        nama: "Kelompok 01",
                        jumlah_anggota: 10,
                        desa: "Astanajapura",
                        kecamatan: "Astanajapura",
                        kabupaten: "Cirebon",
                        dpl: { id: 4, nama: "Dr. Ahmad Fauzi, M.Kom", last_monitored_at: "2026-10-17T00:00:00.000Z", terakhir: "3 hari lalu" },
                        logbook: { jumlah: 15, delta: -2 },
                        tahapan: "LOGBOOK_AKTIF",
                        tahapan_label: "Logbook Aktif",
                        progress: 80,
                        indikator: "NORMAL",
                        indikator_label: "Normal",
                        status: "AKTIF",
                        status_label: "Aktif",
                      },
                      {
                        id: 2,
                        nama: "Kelompok 02",
                        jumlah_anggota: 8,
                        desa: "Karangmulya",
                        kecamatan: "Plumbon",
                        kabupaten: "Cirebon",
                        dpl: { id: 5, nama: "Dr. Siti Aminah, M.Kom", last_monitored_at: null, terakhir: null },
                        logbook: { jumlah: 8, delta: -2 },
                        tahapan: "PROGRAM_KERJA",
                        tahapan_label: "Program Kerja",
                        progress: 40,
                        indikator: "DPL_BELUM_MONITORING",
                        indikator_label: "DPL Blm. Monitoring",
                        status: "PERLU_PERHATIAN",
                        status_label: "Perlu Perhatian",
                      },
                    ],
                    meta: { totalData: 30, totalPages: 3, currentPage: 1, limit: 12 },
                    stats: { total_kelompok: 30, kelompok_aktif: 20, perlu_perhatian: 6, bermasalah: 3, selesai: 1, rata_rata_progress: 63 },
                    filters: { desa: ["Astanajapura", "Karangmulya"], dpl: [{ id: 4, nama: "Dr. Ahmad Fauzi, M.Kom" }, { id: 5, nama: "Dr. Siti Aminah, M.Kom" }] },
                  },
                },
              },
            },
            400: { description: "Validasi query gagal / periode_id tidak valid" },
            404: { description: "periode_id tidak ditemukan" },
          },
        },
      },
      "/kkm/logbook/me": {
        get: {
          tags: ["KKM Monitoring"],
          summary: "Logbook saya (mahasiswa)",
          description:
            "Entri logbook milik mahasiswa yang login untuk halaman \"Logbook Kegiatan\": identitas kelompok + periode, daftar entri (tanggal, judul, deskripsi, status PENDING/APPROVED/REVISI, catatan revisi, URL file PDF bila ada), terbaru dulu. Utamakan peserta pada periode AKTIF; 404 bila mahasiswa belum tergabung kelompok mana pun. Statistik (Total/Approved/Pending/Revisi) dihitung FE dari daftar ini.",
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil logbook saya.",
                    data: {
                      kelompok: {
                        id: 7,
                        nama: "Kelompok 07",
                        periode: { id: 3, nama_periode: "KKM Reguler 2026", status: "AKTIF" },
                      },
                      entries: [
                        {
                          id: 51,
                          tanggal: "2026-02-07T00:00:00.000Z",
                          judul: "Pembuatan Media Sosial UMKM",
                          deskripsi: "Membantu pelaku UMKM membuat akun Instagram dan WhatsApp Business.",
                          lokasi_kegiatan: null,
                          status: "REVISI",
                          file_url: "https://.../kkm-logbook/7/1770...-logbook-minggu-1.pdf",
                          file_size: 245000,
                          catatan_revisi: "Lampirkan bukti pendukung kegiatan.",
                          created_at: "2026-02-07T10:00:00.000Z",
                        },
                      ],
                    },
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: { description: "Hanya untuk role MAHASISWA" },
            404: { description: "Kelompok KKM Anda belum ditetapkan, logbook belum bisa diisi. Hubungi panitia/LPPM." },
          },
        },
      },
      "/kkm/logbook/validasi": {
        get: {
          tags: ["KKM Monitoring"],
          summary: "Daftar entri logbook untuk validasi (DPL/admin)",
          description:
            "Daftar entri logbook lintas kelompok untuk halaman \"Validasi Logbook\": DOSEN melihat entri dari kelompok bimbingannya saja (`dpl_id` = dia); KETUA_LPPM/STAFF_LPPM melihat semua. Query opsional: `status` (PENDING/APPROVED/REVISI, filter tab), `page` (default 1, 15/halaman), `search` (nama mahasiswa/judul/nama kelompok/desa). Respons menyertakan `stats {menunggu, approved, revisi}` yang dihitung dari seluruh cakupan (tanpa filter search/status) untuk kartu statistik, plus `meta` paginasi.",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "status",
              in: "query",
              required: false,
              schema: { type: "string", enum: ["PENDING", "APPROVED", "REVISI"] },
            },
            { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 1, default: 1 } },
            { name: "search", in: "query", required: false, schema: { type: "string", maxLength: 100 } },
          ],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil daftar validasi logbook.",
                    data: [
                      {
                        id: 51,
                        kelompok_id: 7,
                        kelompok: { nama: "Kelompok 07", desa: "Astanajapura" },
                        mahasiswa: { id: 201, nama: "Budi Santoso", nim: "210411001" },
                        tanggal: "2026-02-07T00:00:00.000Z",
                        judul: "Pembuatan Media Sosial UMKM",
                        deskripsi: "Membantu pelaku UMKM membuat akun Instagram.",
                        status: "PENDING",
                        catatan_revisi: null,
                        file_url: "https://.../kkm-logbook/7/1770...-logbook.pdf",
                        file_size: 245000,
                        created_at: "2026-02-07T10:00:00.000Z",
                      },
                    ],
                    stats: { menunggu: 5, approved: 12, revisi: 2 },
                    meta: { totalData: 19, totalPages: 2, currentPage: 1, limit: 15 },
                  },
                },
              },
            },
            400: { description: "Query tidak valid" },
            401: { description: "Unauthorized" },
            403: { description: "Hanya DPL aktif / admin / staff LPPM" },
          },
        },
      },
      "/kkm/logbook/validasi/{entryId}": {
        get: {
          tags: ["KKM Monitoring"],
          summary: "Detail entri logbook untuk validasi (DPL/admin)",
          description:
            "Detail satu entri logbook: identitas mahasiswa & kelompok, tanggal, judul, deskripsi, status, catatan revisi, URL file PDF (untuk pratinjau di halaman detail), reviewer & waktu review. DOSEN hanya boleh membaca entri kelompok bimbingannya; admin/staff bebas. `kelompok_id` disertakan karena dibutuhkan path endpoint review.",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "entryId", in: "path", required: true, schema: { type: "integer", example: 51 } },
          ],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil detail logbook.",
                    data: {
                      id: 51,
                      kelompok_id: 7,
                      kelompok: { nama: "Kelompok 07", lokasi: { desa: "Astanajapura", kecamatan: "Astanajapura", kabupaten: "Cirebon" } },
                      mahasiswa: { id: 201, nama: "Budi Santoso", nim: "210411001" },
                      tanggal: "2026-02-07T00:00:00.000Z",
                      judul: "Pembuatan Media Sosial UMKM",
                      deskripsi: "Membantu pelaku UMKM membuat akun Instagram dan WhatsApp Business.",
                      lokasi_kegiatan: null,
                      status: "PENDING",
                      catatan_revisi: null,
                      file_url: "https://.../kkm-logbook/7/1770...-logbook.pdf",
                      file_size: 245000,
                      reviewer: null,
                      reviewed_at: null,
                      created_at: "2026-02-07T10:00:00.000Z",
                    },
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: { description: "Dosen bukan DPL kelompok entri ini" },
            404: { description: "Entri logbook tidak ditemukan" },
          },
        },
      },
      "/kkm/kelompok/{id}/logbook": {
        get: {
          tags: ["KKM Monitoring"],
          summary: "Daftar entri logbook kelompok",
          description: "Mengembalikan seluruh entri logbook milik sebuah kelompok (terbaru dulu), lengkap dengan penulisnya, status review (PENDING/APPROVED/REVISI), catatan revisi, dan URL file PDF bila ada. Mahasiswa hanya boleh membaca kelompoknya sendiri; DPL hanya kelompok bimbingannya; admin & staff bebas.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil entri logbook kelompok.",
                    data: [
                      {
                        id: 1,
                        tanggal: "2026-10-18T00:00:00.000Z",
                        judul: "Sosialisasi Program Kerja",
                        deskripsi: "Melaksanakan sosialisasi program kerja kepada warga desa.",
                        lokasi_kegiatan: "Balai Desa Astanajapura",
                        status: "PENDING",
                        file_url: null,
                        file_size: null,
                        catatan_revisi: null,
                        created_at: "2026-10-18T09:15:00.000Z",
                        penulis: { id: 201, nama: "Budi Santoso", nim_nip: "210411001" },
                      },
                    ],
                  },
                },
              },
            },
            403: { description: "Dosen bukan DPL aktif (belum ditugaskan sebagai DPL) atau mahasiswa bukan anggota kelompok" },
            404: { description: "Kelompok tidak ditemukan" },
          },
        },
        post: {
          tags: ["KKM Monitoring"],
          summary: "Tambah entri logbook kelompok",
          description: "Menambah satu catatan aktivitas (logbook) ke kelompok. Hanya boleh oleh **mahasiswa anggota** kelompok tersebut atau **DPL** kelompok. Entri baru selalu berstatus `PENDING` sampai direview DPL/admin. Mendukung lampiran **file logbook PDF** (opsional, maks 10 MB) via multipart/form-data; tanpa lampiran tetap bisa dikirim sebagai JSON.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["tanggal", "judul", "deskripsi"],
                  properties: {
                    tanggal: { type: "string", format: "date", example: "2026-10-18" },
                    judul: { type: "string", minLength: 3, example: "Sosialisasi Program Kerja" },
                    deskripsi: { type: "string", minLength: 3, example: "Melaksanakan sosialisasi program kerja kepada warga desa." },
                    lokasi_kegiatan: { type: "string", maxLength: 255, example: "Balai Desa Astanajapura" },
                  },
                },
              },
              "multipart/form-data": {
                schema: {
                  type: "object",
                  required: ["tanggal", "judul", "deskripsi"],
                  properties: {
                    tanggal: { type: "string", format: "date", example: "2026-10-18" },
                    judul: { type: "string", minLength: 3, example: "Sosialisasi Program Kerja" },
                    deskripsi: { type: "string", minLength: 3, example: "Melaksanakan sosialisasi program kerja kepada warga desa." },
                    lokasi_kegiatan: { type: "string", maxLength: 255, example: "Balai Desa Astanajapura" },
                    file: { type: "string", format: "binary", description: "File logbook PDF, opsional, maks 10 MB" },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Berhasil ditambahkan",
              content: {
                "application/json": {
                  example: {
                    message: "Entri logbook berhasil ditambahkan.",
                    data: { id: 1, tanggal: "2026-10-18T00:00:00.000Z", judul: "Sosialisasi Program Kerja", created_at: "2026-10-18T09:15:00.000Z", file_url: null, file_size: null },
                  },
                },
              },
            },
            400: { description: "Validasi data gagal / file bukan PDF / file > 10 MB / periode SELESAI" },
            403: { description: "Dosen bukan DPL aktif (belum ditugaskan sebagai DPL) / bukan anggota kelompok / bukan DPL kelompok" },
            404: { description: "Kelompok tidak ditemukan" },
          },
        },
      },
      "/kkm/kelompok/{id}/logbook/{entryId}/review": {
        patch: {
          tags: ["KKM Monitoring"],
          summary: "Review entri logbook (DPL/admin)",
          description: "DPL kelompok (atau admin/staff LPPM) menetapkan status review sebuah entri logbook: `APPROVED` atau `REVISI`. `catatan` wajib diisi minimal 3 karakter saat status REVISI dan akan dilihat mahasiswa; saat APPROVED `catatan` diabaikan (dikosongkan). Menyetel `reviewed_by` & `reviewed_at`.",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "integer", example: 7 }, description: "ID kelompok" },
            { name: "entryId", in: "path", required: true, schema: { type: "integer", example: 51 }, description: "ID entri logbook" },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["status"],
                  properties: {
                    status: { type: "string", enum: ["APPROVED", "REVISI"], example: "REVISI" },
                    catatan: { type: "string", maxLength: 500, example: "Lampirkan bukti pendukung kegiatan." },
                  },
                },
                example: { status: "REVISI", catatan: "Lampirkan bukti pendukung kegiatan." },
              },
            },
          },
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Review logbook berhasil disimpan.",
                    data: { id: 51, status: "REVISI", catatan_revisi: "Lampirkan bukti pendukung kegiatan.", reviewed_at: "2026-02-08T03:00:00.000Z" },
                  },
                },
              },
            },
            400: { description: "Validasi data gagal (catatan wajib saat REVISI)" },
            403: { description: "Bukan DPL kelompok / bukan admin LPPM / dosen bukan DPL aktif" },
            404: { description: "Kelompok atau entri logbook tidak ditemukan" },
          },
        },
      },
      "/kkm/kelompok/{id}/monitoring": {
        post: {
          tags: ["KKM Monitoring"],
          summary: "DPL tandai monitoring kelompok",
          description: "DPL menandai kelompoknya sedang/sudah dimonitoring — menyetel `last_monitored_at` ke waktu sekarang. Ini menghilangkan indikator \"DPL Blm. Monitoring\" dan menampilkan \"terakhir\" (mis. \"Hari ini\") di tabel monitoring. Bisa diakses DPL kelompok, admin, dan staff.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          requestBody: {
            required: false,
            content: {
              "application/json": {
                schema: { type: "object", properties: { catatan: { type: "string", maxLength: 500, example: "Cek progres logbook mingguan." } } },
              },
            },
          },
          responses: {
            200: {
              description: "Berhasil dicatat",
              content: {
                "application/json": {
                  example: {
                    message: "Monitoring kelompok berhasil dicatat.",
                    data: { id: 1, last_monitored_at: "2026-10-20T10:00:00.000Z", terakhir: "Hari ini" },
                  },
                },
              },
            },
            400: { description: "Periode SELESAI" },
            403: { description: "Dosen bukan DPL aktif (belum ditugaskan sebagai DPL) / bukan DPL kelompok ini" },
            404: { description: "Kelompok tidak ditemukan" },
          },
        },
      },
      "/kkm/pendaftaran/me": {
        get: {
          tags: ["KKM Pendaftaran"],
          summary: "Riwayat pendaftaran KKM milik mahasiswa login",
          description: "Khusus role MAHASISWA. Tanpa parameter mengembalikan seluruh riwayat; dengan `periode_id` mengembalikan pendaftaran pada periode tertentu (dipakai FE untuk status tombol/gembok menu: DRAFT/PENDING/VERIFIED/REJECTED).",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "periode_id", in: "query", required: false, schema: { type: "integer", example: 3 } },
          ],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    data: [
                      {
                        id: 12,
                        periode_id: 3,
                        status: "PENDING",
                        no_wa: "081234567890",
                        ukuran_jaket: "L",
                        nama_kontak_darurat: "Budi Santoso",
                        no_hp_kontak_darurat: "08111111111",
                        alamat_domisili: "Jl. Merdeka No. 1, Cirebon",
                        bukti_ukt_url: "https://.../kkm/ukt/7_..._bukti.pdf",
                        periode: { id: 3, nama_periode: "KKM TERBARU 2026", tahun_akademik: "2026/2027", jenis: "REGULER", status: "AKTIF" },
                        created_at: "2026-10-26T08:00:00.000Z",
                        updated_at: "2026-10-26T09:00:00.000Z",
                      },
                    ],
                  },
                },
              },
            },
            400: { description: "Query tidak valid" },
          },
        },
      },
      "/kkm/pendaftaran": {
        post: {
          tags: ["KKM Pendaftaran"],
          summary: "Simpan draft / kirim pendaftaran KKM mandiri (mahasiswa)",
          description:
            "Khusus role MAHASISWA — **multipart/form-data**. `aksi=draft` menyimpan setengah jalan (data wajib boleh kosong, tanpa berkas); `aksi=kirim` menerapkan seluruh syarat: mahasiswa **semester 7**, periode AKTIF & masih dalam jendela `tgl_buka_daftar`→`tgl_tutup_daftar`, seluruh data wajib terisi, `pernyataan=true`, dan **bukti pembayaran UKT wajib terunggah** (PDF/JPG/PNG, maks 5 MB, field `bukti_ukt`; bila sudah pernah diunggah saat draft, tidak wajib diunggah ulang). Berhasil kirim → status `PENDING` (menunggu verifikasi admin LPPM). Baris `DRAFT`/`REJECTED` dapat diperbarui/diulang; `PENDING`/`VERIFIED` terkunci (409).",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  required: ["periode_id", "aksi"],
                  properties: {
                    periode_id: { type: "integer", example: 3 },
                    aksi: { type: "string", enum: ["draft", "kirim"], example: "kirim" },
                    no_wa: { type: "string", example: "081234567890" },
                    ukuran_jaket: { type: "string", enum: ["S", "M", "L", "XL", "XXL", "XXXL"] },
                    nama_kontak_darurat: { type: "string", example: "Budi Santoso (Ayah)" },
                    no_hp_kontak_darurat: { type: "string", example: "08111111111" },
                    alamat_domisili: { type: "string", example: "Jl. Merdeka No. 1, Cirebon" },
                    pernyataan: { type: "string", enum: ["true", "false"], example: "true", description: "Pernyataan kebenaran data & kelunasan UKT (wajib true saat aksi=kirim)." },
                    bukti_ukt: { type: "string", format: "binary", description: "Bukti pembayaran UKT (PDF/JPG/PNG, maks 5 MB)." },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Pendaftaran dibuat (draft baru)",
              content: {
                "application/json": {
                  example: {
                    message: "Pendaftaran berhasil dikirim — menunggu verifikasi admin LPPM.",
                    data: { id: 12, periode_id: 3, status: "PENDING", ukuran_jaket: "L" },
                  },
                },
              },
            },
            200: { description: "Draft/Pendaftaran REJECTED diperbarui" },
            400: { description: "Validasi gagal / periode belum dibuka (bukan status AKTIF — cth: DIJADWALKAN) / jendela tutup / berkas UKT tidak ada" },
            403: { description: "Bukan role MAHASISWA / semester bukan 7" },
            404: { description: "Periode tidak ditemukan" },
            409: { description: "Sudah PENDING/VERIFIED (terkunci)" },
          },
        },
      },
      "/kkm/skema": {
        get: {
          tags: ["KKM Skema"],
          summary: "Portal Skema KKM (kartu pilihan untuk mahasiswa)",
          description: "Daftar KKM yang **terbuka pendaftarannya** (status AKTIF/DIJADWALKAN + masih dalam jendela `tgl_buka_daftar`→`tgl_tutup_daftar`), disajikan sebagai kartu untuk halaman Portal Mahasiswa. Tiap periode = 1 kartu (Jalur A — model KkmSkema menyusul). Per kartu: nama, deskripsi, jenis, durasi (derive), tanggal, kuota (`target_peserta`) + terisi (peserta VERIFIED) + menunggu (PENDING), sisa, persentase, wilayah (kabupaten), batas_daftar, **status** (`AKTIF`/`DIJADWALKAN` — FE menampilkan kartu `DIJADWALKAN` sbg \"segera dibuka\" dgn tombol nonaktif). `stats` = agregat seluruh kartu (di atas filter). Filter `jenis` & `wilayah` opsional.",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "jenis", in: "query", required: false, schema: { type: "string", enum: ["REGULER", "TEMATIK"] } },
            { name: "wilayah", in: "query", required: false, schema: { type: "string", example: "Cirebon" }, description: "Cocokkan sebagian kabupaten (case-insensitive)." },
          ],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil daftar skema KKM.",
                    periode_aktif: { id: 3, nama_periode: "KKM TERBARU 2026", tahun_akademik: "2026/2027", jenis: "REGULER", status: "AKTIF" },
                    skema: [
                      {
                        id: 3,
                        nama: "KKM TERBARU 2026",
                        deskripsi: "Kuliah Kerja Mahasiswa reguler.",
                        jenis: "REGULER",
                        durasi_hari: 43,
                        tanggal: {
                          buka_daftar: "2026-10-15T00:00:00.000Z",
                          tutup_daftar: "2026-10-31T00:00:00.000Z",
                          pelaksanaan: "2026-11-02T00:00:00.000Z",
                          penarikan: "2026-12-15T00:00:00.000Z",
                        },
                        kuota: 2000,
                        terisi: 183,
                        menunggu: 9,
                        sisa: 1817,
                        persentase_terisi: 9,
                        wilayah: ["Cirebon", "Indramayu", "Kuningan", "Majalengka"],
                        batas_daftar: "2026-10-31T00:00:00.000Z",
                        status: "AKTIF",
                      },
                    ],
                    stats: { total_skema: 2, akumulasi_kuota: 4000, akumulasi_terisi: 183, batas_akhir: "2026-10-31T00:00:00.000Z" },
                    filters: { jenis: ["REGULER"], wilayah: ["Cirebon", "Indramayu", "Kuningan", "Majalengka"] },
                  },
                },
              },
            },
            400: { description: "Validasi query gagal" },
          },
        },
      },
      "/kkm/locations/{id}": {
        get: {
          tags: ["KKM Lokasi"],
          summary: "Detail lokasi KKM (ikon mata)",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          responses: {
            200: { description: "Berhasil", content: { "application/json": { example: { message: "Berhasil mengambil detail lokasi KKM.", data: { id: 1, desa: "Karangmulya", kecamatan: "Plumbon", kuota: 12 } } } } },
            404: { description: "Lokasi tidak ditemukan" },
          },
        },
        put: {
          tags: ["KKM Lokasi"],
          summary: "Edit lokasi KKM",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/KkmLocation" } } } },
          responses: {
            200: { description: "Berhasil diperbarui" },
            400: { description: "Validasi gagal / periode SELESAI" },
            409: { description: "Desa duplikat di periode" },
          },
        },
        delete: {
          tags: ["KKM Lokasi"],
          summary: "Hapus lokasi KKM",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          responses: { 200: { description: "Berhasil dihapus" }, 404: { description: "Lokasi tidak ditemukan" } },
        },
      },
      "/kkm/periods/{id}/status": {
        patch: {
          tags: ["KKM Periode"],
          summary: "Override status manual (Kombinasi Otomatis + Manual)",
          description: "Override manual status periode — untuk kombinasi cron+manual. Bisa `DRAFT|AKTIF|DIJADWALKAN|SELESAI`. Jika `AKTIF` => lewat jalur activate (single-active). Role: KETUA_LPPM.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["status"], properties: { status: { type: "string", enum: ["DRAFT", "AKTIF", "DIJADWALKAN", "SELESAI"], example: "SELESAI" } } } } } },
          responses: {
            200: { description: "Status berhasil diubah", content: { "application/json": { example: { message: "Status periode berhasil diubah menjadi SELESAI.", data: { id: 1, status: "SELESAI" } } } } },
            400: { description: "Validasi gagal / status sama" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
            404: { description: "Periode tidak ditemukan" },
          },
        },
      },

      /** ================= PUBLIC REPOSITORY ================= */
      "/public/repository/pengabdian": {
        get: {
          tags: ["Public Repository"],
          summary: "Ambil repository pengabdian publik",
          description: `
Endpoint publik untuk mengambil daftar project pengabdian yang:
- status project sudah \`SELESAI\`
- memiliki dokumen \`LAPORAN_AKHIR\` dengan verifikasi \`APPROVED\`

Endpoint ini **tidak memerlukan autentikasi**.
          `,
          parameters: [
            {
              name: "page",
              in: "query",
              required: false,
              schema: {
                type: "integer",
                minimum: 1,
                default: 1,
              },
              description: "Nomor halaman (default 1).",
            },
            {
              name: "limit",
              in: "query",
              required: false,
              schema: {
                type: "integer",
                minimum: 1,
                default: 5,
              },
              description: "Jumlah data per halaman (default 5).",
            },
            {
              name: "search",
              in: "query",
              required: false,
              schema: {
                type: "string",
              },
              description:
                "Pencarian berdasarkan judul project atau nama ketua pengabdi.",
            },
          ],
          responses: {
            200: {
              description: "Repository pengabdian publik berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil repository pengabdian publik.",
                    data: [
                      {
                        id: 10,
                        title: "Pemberdayaan UMKM Berbasis Digital",
                        project_code: "PENG-2026-10",
                        created_at: "2026-04-01T08:00:00.000Z",
                        proposal: {
                          id: 25,
                          lead_researcher_id: 7,
                          user: {
                            id: 7,
                            name: "Dosen Pengabdi",
                            email: "dosen@kampus.ac.id",
                          },
                        },
                        documents: [
                          {
                            id: 77,
                            file_path:
                              "pengabdian/10/milestone_5/laporan-akhir.pdf",
                            uploaded_at: "2026-10-01T09:00:00.000Z",
                            public_url:
                              "https://<supabase>/storage/v1/object/public/lppm_documents/pengabdian/10/milestone_5/laporan-akhir.pdf",
                          },
                        ],
                      },
                    ],
                    meta: {
                      totalData: 18,
                      totalPages: 4,
                      currentPage: 1,
                      limit: 5,
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi query gagal",
              content: {
                "application/json": {
                  example: {
                    message: "Validasi query gagal.",
                    errors: {
                      page: ["page minimal 1."],
                    },
                  },
                },
              },
            },
            500: { description: "Internal server error" },
          },
        },
      },

      "/public/repository/publikasi": {
        get: {
          tags: ["Public Repository"],
          summary: "Cari publikasi dosen dari OpenAlex",
          description: `
Endpoint publik untuk mencari publikasi ilmiah (jurnal, proseding, dll) dari **OpenAlex** (https://openalex.org) — sumber data akademik terbuka pengganti Google Scholar.

Setiap pencarian menjalankan dua query lalu digabung:
- filter nama author (\`raw_author_name.search\`) — cocok untuk **nama dosen**
- pencarian teks (\`search\`) — cocok untuk **judul / kata kunci**

Hasil digabung, di-dedup, dan dicache di memori server selama 24 jam. Endpoint ini **tidak memerlukan autentikasi**.
          `,
          parameters: [
            {
              name: "search",
              in: "query",
              required: true,
              schema: {
                type: "string",
                minLength: 2,
              },
              description:
                "Kata kunci: nama dosen, judul, atau topik (minimal 2 karakter).",
            },
            {
              name: "page",
              in: "query",
              required: false,
              schema: {
                type: "integer",
                minimum: 1,
                default: 1,
              },
              description: "Nomor halaman (default 1).",
            },
            {
              name: "limit",
              in: "query",
              required: false,
              schema: {
                type: "integer",
                minimum: 1,
                maximum: 20,
                default: 10,
              },
              description: "Jumlah data per halaman (default 10, maksimal 20).",
            },
            {
              name: "sort",
              in: "query",
              required: false,
              schema: {
                type: "string",
                enum: ["relevance", "terbaru", "terpopuler"],
                default: "relevance",
              },
              description: "Urutan hasil.",
            },
          ],
          responses: {
            200: {
              description: "Publikasi dosen berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil publikasi dosen.",
                    data: [
                      {
                        id: "https://openalex.org/W4385847291",
                        title:
                          "Sistem Informasi Pencatatan Data Bimbingan Konseling",
                        authors: ["Haryudi Haryudi", "Harry Gunawan", "Agust Isa Martinus"],
                        author_count: 3,
                        year: 2024,
                        venue: "Jurnal Teknologi Informasi",
                        cited_by_count: 2,
                        doi: "https://doi.org/10.32534/int.v14i1.3157",
                        pdf_url: null,
                        url: "https://doi.org/10.32534/int.v14i1.3157",
                      },
                    ],
                    meta: {
                      totalData: 42,
                      totalPages: 5,
                      currentPage: 1,
                      limit: 10,
                      source: "openalex",
                    },
                  },
                },
              },
            },
            400: {
              description: "Validasi query gagal",
              content: {
                "application/json": {
                  example: {
                    message: "Validasi query gagal.",
                    errors: {
                      search: ["search minimal 2 karakter."],
                    },
                  },
                },
              },
            },
            502: {
              description: "Layanan OpenAlex tidak tersedia",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Layanan publikasi eksternal sedang tidak tersedia. Silakan coba lagi nanti.",
                  },
                },
              },
            },
            500: { description: "Internal server error" },
          },
        },
      },

      /** ================= PENGABDIAN PROJECTS ================= */
      "/pengabdian/projects": {
        get: {
          tags: ["Pengabdian"],
          summary: "Ambil daftar proyek pengabdian (Proyek Saya)",
          description: `
Endpoint untuk mengambil daftar proyek pengabdian.

**Role akses:**
- **DOSEN**: Hanya menampilkan proyek milik sendiri (filter otomatis via \`lead_researcher_id\`).
- **KETUA_LPPM / STAFF_LPPM**: Menampilkan semua proyek.

**Catatan:**
- Response menyertakan field \`milestones\` yang diurutkan \`sequence: asc\` agar Frontend dapat me-render **progress bar** dan **timeline milestone** dari kiri ke kanan.
- \`overall_progress\` pada project merepresentasikan persentase kemajuan terkini (dihitung dari milestone terakhir yang diselesaikan).
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "page",
              in: "query",
              required: false,
              schema: { type: "integer", minimum: 1, default: 1 },
              description: "Nomor halaman (default: 1).",
            },
            {
              name: "limit",
              in: "query",
              required: false,
              schema: { type: "integer", minimum: 1, default: 10 },
              description: "Jumlah data per halaman (default: 10).",
            },
            {
              name: "search",
              in: "query",
              required: false,
              schema: { type: "string", example: "limbah" },
              description: "Pencarian berdasarkan judul atau kode proyek.",
            },
            {
              name: "is_archived",
              in: "query",
              required: false,
              schema: { type: "boolean", example: false },
              description:
                "Filter proyek yang diarsipkan (true) atau aktif (false).",
            },
          ],
          responses: {
            200: {
              description: "Daftar proyek pengabdian berhasil diambil",
              content: {
                "application/json": {
                  example: {
                    data: [
                      {
                        id: 1,
                        proposal_id: 12,
                        project_code: "PENG-2026-12",
                        title: "Analisis Dampak Lingkungan Limbah Pabrik Gula",
                        status: "SEDANG_BERJALAN",
                        overall_progress: 30,
                        is_archived: false,
                        realized_amount: null,
                        created_at: "2026-03-21T10:20:00.000Z",
                        proposal: { id: 12, lead_researcher_id: 3 },
                        milestones: [
                          {
                            id: 1,
                            sequence: 1,
                            title: "Tanda Tangan Kontrak",
                            target_percentage: 0,
                            status: "COMPLETED",
                          },
                          {
                            id: 2,
                            sequence: 2,
                            title: "Laporan Kemajuan 1",
                            target_percentage: 30,
                            status: "ONGOING",
                          },
                          {
                            id: 3,
                            sequence: 3,
                            title: "Laporan Kemajuan 3",
                            target_percentage: 70,
                            status: "PENDING",
                          },
                          {
                            id: 4,
                            sequence: 4,
                            title: "Laporan Akhir",
                            target_percentage: 100,
                            status: "PENDING",
                          },
                        ],
                      },
                    ],
                    meta: {
                      totalData: 1,
                      totalPages: 1,
                      currentPage: 1,
                      limit: 10,
                    },
                  },
                },
              },
            },
            401: {
              description:
                "Unauthorized — token tidak valid atau tidak dikirim",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            500: { description: "Internal server error" },
          },
        },
      },

      "/pengabdian/projects/{projectId}/milestones/{milestoneId}/documents": {
        post: {
          tags: ["Pengabdian"],
          summary: "Upload dokumen untuk milestone tertentu",
          description: `
Endpoint untuk mengunggah satu atau lebih dokumen terkait sebuah milestone proyek pengabdian.

**Role akses:**
- **DOSEN** (pemilik proyek)

**Logika otomatis setelah upload berhasil:**
- Jika \`is_draft = false\` (submit final):
  - Status milestone diubah menjadi **COMPLETED**.
  - \`overall_progress\` proyek ditimpa dengan \`target_percentage\` milestone tersebut.
  - Kedua update dilakukan secara atomik via \`prisma.$transaction\`.
- Jika \`is_draft = true\` (simpan draft):
  - Status milestone diubah menjadi **ONGOING** (progress bar sudah bisa dirender).

**Field upload (multipart/form-data):**
- \`laporan\`: File laporan utama (PDF). Wajib.
- \`logbook\`: File logbook kegiatan (PDF). Opsional.
- \`anggaran\`: File bukti penggunaan anggaran (PDF). Opsional.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "projectId",
              in: "path",
              required: true,
              schema: { type: "integer", example: 1 },
              description: "ID proyek pengabdian.",
            },
            {
              name: "milestoneId",
              in: "path",
              required: true,
              schema: { type: "integer", example: 2 },
              description: "ID milestone yang akan diupload dokumennya.",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  required: ["laporan"],
                  properties: {
                    laporan: {
                      type: "string",
                      format: "binary",
                      description: "File laporan utama (PDF, wajib).",
                    },
                    logbook: {
                      type: "string",
                      format: "binary",
                      description: "File logbook kegiatan (PDF, opsional).",
                    },
                    anggaran: {
                      type: "string",
                      format: "binary",
                      description:
                        "File bukti penggunaan anggaran (PDF, opsional).",
                    },
                    is_draft: {
                      type: "boolean",
                      example: false,
                      description:
                        "Jika true → status milestone menjadi ONGOING. Jika false → COMPLETED dan overall_progress diperbarui.",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Dokumen berhasil diunggah dan milestone diperbarui",
              content: {
                "application/json": {
                  example: {
                    message: "Dokumen milestone berhasil diunggah.",
                    data: [
                      {
                        id: 15,
                        project_id: 1,
                        milestone_id: 2,
                        document_type: "LAPORAN_KEMAJUAN_1",
                        title: "Laporan_Kemajuan_1.pdf",
                        file_path:
                          "pengabdian/1/milestone_2/1714000000000-Laporan_Kemajuan_1.pdf",
                        file_size: 1234567,
                        mime_type: "application/pdf",
                        verification_status: "PENDING",
                        uploaded_by: 3,
                        public_url:
                          "https://storage.supabase.co/lppm_documents/pengabdian/1/milestone_2/1714000000000-Laporan_Kemajuan_1.pdf",
                        upload_field: "laporan",
                      },
                    ],
                    milestone_update: {
                      id: 2,
                      status: "COMPLETED",
                      project_overall_progress: 30,
                    },
                  },
                },
              },
            },
            400: {
              description: "Tidak ada file yang diunggah",
              content: {
                "application/json": {
                  example: { message: "Minimal satu file harus diunggah." },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            404: {
              description: "Project atau milestone tidak ditemukan",
              content: {
                "application/json": {
                  examples: {
                    projectNotFound: {
                      value: {
                        message:
                          "Proyek pengabdian dengan ID 99 tidak ditemukan.",
                      },
                    },
                    milestoneNotFound: {
                      value: {
                        message:
                          "Milestone dengan ID 5 tidak ditemukan pada proyek 1.",
                      },
                    },
                  },
                },
              },
            },
            500: { description: "Internal server error" },
          },
        },
      },

      /** ================= NOTIFICATIONS ================= */
      "/notifications": {
        get: {
          tags: ["Notifications"],
          summary: "Ambil semua notifikasi user",
          description: `
Endpoint untuk mengambil semua notifikasi milik user yang sedang login.

**Role akses:**
- SEMUA ROLE (HARUS LOGIN)

**Catatan:**
- Mengembalikan semua notifikasi user, diurutkan dari yang terbaru.
- Menyertakan jumlah notifikasi yang belum dibaca (\`unread_count\`).
          `,
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Berhasil mengambil notifikasi",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil notifikasi.",
                    data: {
                      unread_count: 2,
                      notifications: [
                        {
                          id: 3,
                          user_id: 3,
                          title: "Proposal Diterima 🎉",
                          message:
                            'Selamat! Proposal "Penelitian AI untuk Pertanian" telah diterima dan disetujui. Proyek pengabdian Anda telah dibuat secara otomatis.',
                          is_read: false,
                          created_at: "2026-03-09T10:00:00.000Z",
                        },
                        {
                          id: 2,
                          user_id: 3,
                          title: "Proposal Sedang Ditinjau",
                          message:
                            'Proposal "Penelitian AI untuk Pertanian" sedang dalam proses peninjauan oleh Reviewer.',
                          is_read: false,
                          created_at: "2026-03-08T14:00:00.000Z",
                        },
                        {
                          id: 1,
                          user_id: 3,
                          title: "Proposal Terverifikasi",
                          message:
                            'Proposal "Penelitian AI untuk Pertanian" telah diverifikasi oleh Ketua LPPM dan siap untuk ditinjau oleh Reviewer.',
                          is_read: true,
                          created_at: "2026-03-08T11:00:00.000Z",
                        },
                      ],
                    },
                  },
                },
              },
            },
            401: {
              description:
                "Unauthorized — token tidak valid atau tidak dikirim",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat mengambil notifikasi.",
                  },
                },
              },
            },
          },
        },
      },

      "/notifications/{id}/read": {
        patch: {
          tags: ["Notifications"],
          summary: "Tandai notifikasi sebagai dibaca",
          description: `
Endpoint untuk menandai satu notifikasi sebagai telah dibaca.

**Role akses:**
- SEMUA ROLE (HARUS LOGIN)

**Catatan:**
- User hanya dapat menandai notifikasi miliknya sendiri.
- Jika notifikasi sudah dibaca, akan mengembalikan data tanpa perubahan.
          `,
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "ID notifikasi",
              schema: { type: "integer", example: 1 },
            },
          ],
          responses: {
            200: {
              description: "Notifikasi berhasil ditandai sebagai dibaca",
              content: {
                "application/json": {
                  example: {
                    message: "Notifikasi berhasil ditandai sebagai dibaca.",
                    data: {
                      id: 1,
                      user_id: 3,
                      title: "Proposal Terverifikasi",
                      message:
                        'Proposal "Penelitian AI untuk Pertanian" telah diverifikasi oleh Ketua LPPM dan siap untuk ditinjau oleh Reviewer.',
                      is_read: true,
                      created_at: "2026-03-08T11:00:00.000Z",
                    },
                  },
                },
              },
            },
            400: {
              description: "ID notifikasi tidak valid",
              content: {
                "application/json": {
                  example: { message: "ID notifikasi tidak valid." },
                },
              },
            },
            401: {
              description:
                "Unauthorized — token tidak valid atau tidak dikirim",
              content: {
                "application/json": {
                  example: { message: "Unauthorized" },
                },
              },
            },
            403: {
              description:
                "Forbidden — notifikasi bukan milik user yang sedang login",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Anda tidak memiliki izin untuk mengakses notifikasi ini.",
                  },
                },
              },
            },
            404: {
              description: "Notifikasi tidak ditemukan",
              content: {
                "application/json": {
                  example: { message: "Notifikasi tidak ditemukan." },
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  example: {
                    message:
                      "Terjadi kesalahan pada server saat memperbarui notifikasi.",
                  },
                },
              },
            },
          },
        },
      },
      // ===== Master Data (Fakultas & Program Studi) =====
      "/program-studi": {
        get: {
          tags: ["Master Data"],
          summary: "Daftar seluruh program studi (publik)",
          description: "Read-only. Semua prodi lintas fakultas + `fakultas` (id/nama) + `_count` jumlah user — dipakai halaman Kelola Program Studi (datar).",
          responses: {
            200: {
              description: "Daftar program studi",
              content: {
                "application/json": {
                  example: {
                    data: [
                      { id: 1, nama: "S1 Teknik Informatika", fakultas_id: 1, fakultas: { id: 1, nama: "Fakultas Teknik" }, _count: { users: 12 } },
                    ],
                  },
                },
              },
            },
          },
        },
      },
      /** ================= AUDIT LOG ================= */
      "/audit-logs": {
        get: {
          tags: ["Audit Log"],
          summary: "Daftar audit log",
          description: `**Role: ADMIN_SISTEM.**

Rekam jejak seluruh aktivitas mutasi (CREATE/UPDATE/DELETE/LOGIN/...) di sistem.

- \`q\` — pencarian teks (objek / nama pengguna, case-insensitive)
- \`modul\`, \`aksi\`, \`status\` — filter persis
- \`from\`, \`to\` — rentang tanggal (format \`YYYY-MM-DD\`)
- Hasil diurut terbaru + pagination; \`meta.filters\` berisi daftar modul/aksi unik untuk dropdown filter.`,
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "q", in: "query", schema: { type: "string", maxLength: 200 }, description: "Cari objek atau pengguna" },
            { name: "modul", in: "query", schema: { type: "string" }, example: "Pengguna" },
            { name: "aksi", in: "query", schema: { type: "string" }, example: "CREATE" },
            { name: "status", in: "query", schema: { type: "string", enum: ["SUCCESS", "FAILED"] } },
            { name: "from", in: "query", schema: { type: "string", format: "date" }, example: "2026-01-01" },
            { name: "to", in: "query", schema: { type: "string", format: "date" }, example: "2026-01-31" },
            { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
            { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 20 } },
          ],
          responses: {
            200: {
              description: "Daftar audit log",
              content: {
                "application/json": {
                  example: {
                    data: [
                      {
                        id: 1,
                        user_id: 646,
                        user_name: "Admin Sistem",
                        user_role: "ADMIN_SISTEM",
                        modul: "Pengguna",
                        aksi: "CREATE",
                        objek: "Pengguna: Budi Santoso (NIDN 061...)",
                        objek_id: "11",
                        ip: "192.168.1.10",
                        status: "SUCCESS",
                        created_at: "2026-01-15T03:23:41.000Z",
                      },
                    ],
                    meta: {
                      page: 1,
                      limit: 20,
                      total: 1,
                      totalPages: 1,
                      filters: { moduls: ["Pengguna", "Auth"], aksis: ["CREATE", "UPDATE", "LOGIN"] },
                    },
                  },
                },
              },
            },
            400: { description: "Query tidak valid" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — bukan ADMIN_SISTEM" },
          },
        },
      },
      "/audit-logs/export": {
        get: {
          tags: ["Audit Log"],
          summary: "Export audit log (CSV)",
          description: `**Role: ADMIN_SISTEM.** Mengunduh CSV (UTF-8 BOM) dengan filter yang sama seperti \`GET /audit-logs\`, maksimal 10.000 baris terbaru.`,
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "q", in: "query", schema: { type: "string", maxLength: 200 } },
            { name: "modul", in: "query", schema: { type: "string" } },
            { name: "aksi", in: "query", schema: { type: "string" } },
            { name: "status", in: "query", schema: { type: "string", enum: ["SUCCESS", "FAILED"] } },
            { name: "from", in: "query", schema: { type: "string", format: "date" } },
            { name: "to", in: "query", schema: { type: "string", format: "date" } },
          ],
          responses: {
            200: {
              description: "File CSV",
              content: { "text/csv": { schema: { type: "string", format: "binary" } } },
            },
            400: { description: "Query tidak valid" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — bukan ADMIN_SISTEM" },
          },
        },
      },
      "/fakultas": {
        get: {
          tags: ["Master Data"],
          summary: "Daftar fakultas (publik, dipakai dropdown)",
          description: "Read-only. Mengembalikan seluruh fakultas + `_count` (jumlah program studi & user terkait) — additive, aman untuk konsumen lama.",
          responses: {
            200: {
              description: "Daftar fakultas",
              content: {
                "application/json": {
                  example: {
                    data: [
                      { id: 1, nama: "Fakultas Teknik", _count: { program_studi: 4, users: 25 } },
                    ],
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ["Master Data"],
          summary: "Tambah fakultas",
          description: "**Role: ADMIN_SISTEM.** Nama wajib unik (case-insensitive) — bila sudah ada akan mengembalikan 409.",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["nama"],
                  properties: { nama: { type: "string", minLength: 3, maxLength: 100, example: "Fakultas Sains dan Teknologi" } },
                },
                example: { nama: "Fakultas Sains dan Teknologi" },
              },
            },
          },
          responses: {
            201: {
              description: "Fakultas ditambahkan",
              content: {
                "application/json": {
                  example: { message: "Fakultas berhasil ditambahkan.", data: { id: 8, nama: "Fakultas Sains dan Teknologi" } },
                },
              },
            },
            400: { description: "Validasi gagal (nama < 3 karakter atau kosong)" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — bukan ADMIN_SISTEM" },
            409: { description: "Nama fakultas sudah ada" },
          },
        },
      },
      "/fakultas/{fakultasId}": {
        parameters: [
          { name: "fakultasId", in: "path", required: true, schema: { type: "integer", example: 1 } },
        ],
        patch: {
          tags: ["Master Data"],
          summary: "Ubah nama fakultas",
          description: "**Role: ADMIN_SISTEM.** Nama unik (case-insensitive, kecuali dirinya sendiri).",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["nama"],
                  properties: { nama: { type: "string", minLength: 3, maxLength: 100 } },
                },
                example: { nama: "Fakultas Teknik (Baru)" },
              },
            },
          },
          responses: {
            200: {
              description: "Fakultas diperbarui",
              content: {
                "application/json": {
                  example: { message: "Fakultas berhasil diperbarui.", data: { id: 1, nama: "Fakultas Teknik (Baru)" } },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — bukan ADMIN_SISTEM" },
            404: { description: "Fakultas tidak ditemukan" },
            409: { description: "Nama fakultas sudah ada" },
          },
        },
        delete: {
          tags: ["Master Data"],
          summary: "Hapus fakultas",
          description: "**Role: ADMIN_SISTEM.** Diblokir (409) bila masih ada program studi atau user terkait — data master tidak boleh yatim.",
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Fakultas dihapus",
              content: {
                "application/json": {
                  example: { message: "Fakultas berhasil dihapus.", data: { id: 9 } },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — bukan ADMIN_SISTEM" },
            404: { description: "Fakultas tidak ditemukan" },
            409: { description: "Masih ada program studi / user terkait" },
          },
        },
      },
      "/fakultas/{fakultasId}/program-studi": {
        parameters: [
          { name: "fakultasId", in: "path", required: true, schema: { type: "integer", example: 1 } },
        ],
        get: {
          tags: ["Master Data"],
          summary: "Daftar program studi per fakultas (publik)",
          description: "Read-only. Termasuk `_count` jumlah user pada tiap prodi.",
          responses: {
            200: {
              description: "Daftar program studi",
              content: {
                "application/json": {
                  example: {
                    data: [
                      { id: 1, nama: "S1 Teknik Informatika", fakultas_id: 1, _count: { users: 12 } },
                    ],
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ["Master Data"],
          summary: "Tambah program studi di fakultas",
          description: "**Role: ADMIN_SISTEM.** Tolak (409) bila nama sama dengan prodi lain di fakultas yang sama (case-insensitive). Nama prodi boleh sama antar fakultas.",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["nama"],
                  properties: { nama: { type: "string", minLength: 3, maxLength: 100, example: "S1 Teknik Komputer" } },
                },
                example: { nama: "S1 Teknik Komputer" },
              },
            },
          },
          responses: {
            201: {
              description: "Program studi ditambahkan",
              content: {
                "application/json": {
                  example: { message: "Program studi berhasil ditambahkan.", data: { id: 10, nama: "S1 Teknik Komputer", fakultas_id: 1 } },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — bukan ADMIN_SISTEM" },
            404: { description: "Fakultas tidak ditemukan" },
            409: { description: "Nama prodi sudah ada di fakultas ini" },
          },
        },
      },
      "/program-studi/{programStudiId}": {
        parameters: [
          { name: "programStudiId", in: "path", required: true, schema: { type: "integer", example: 1 } },
        ],
        patch: {
          tags: ["Master Data"],
          summary: "Ubah nama program studi",
          description: "**Role: ADMIN_SISTEM.** Nama unik dalam satu fakultas (kecuali dirinya sendiri).",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["nama"],
                  properties: { nama: { type: "string", minLength: 3, maxLength: 100 } },
                },
                example: { nama: "S1 Teknik Informatika (Baru)" },
              },
            },
          },
          responses: {
            200: {
              description: "Program studi diperbarui",
              content: {
                "application/json": {
                  example: { message: "Program studi berhasil diperbarui.", data: { id: 1, nama: "S1 Teknik Informatika (Baru)", fakultas_id: 1 } },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — bukan ADMIN_SISTEM" },
            404: { description: "Program studi tidak ditemukan" },
            409: { description: "Nama prodi sudah ada di fakultas ini" },
          },
        },
        delete: {
          tags: ["Master Data"],
          summary: "Hapus program studi",
          description: "**Role: ADMIN_SISTEM.** Diblokir (409) bila masih ada user yang memakai prodi tersebut.",
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Program studi dihapus",
              content: {
                "application/json": {
                  example: { message: "Program studi berhasil dihapus.", data: { id: 9 } },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — bukan ADMIN_SISTEM" },
            404: { description: "Program studi tidak ditemukan" },
            409: { description: "Masih ada user terkait" },
          },
        },
      },
      "/kkm/pengumuman": {
        get: {
          tags: ["KKM Pengumuman"],
          summary: "Daftar pengumuman + statistik (admin/staff)",
          description: "**Role: KETUA_LPPM / STAFF_LPPM / ADMIN_SISTEM.** Mengembalikan `data` (dengan hitung `dibaca/total_penerima` per pengumuman), `stats` (total/penting/sedang/informasi/dipinned/terjadwal, tanpa terpengaruh filter), dan `meta` paginasi. Urut: disematkan dulu, lalu terbaru.",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 1, default: 1 } },
            { name: "search", in: "query", required: false, schema: { type: "string", example: "deadline" } },
            { name: "kategori", in: "query", required: false, schema: { type: "string", example: "Deadline" } },
            { name: "prioritas", in: "query", required: false, schema: { type: "string", enum: ["PENTING", "SEDANG", "INFORMASI"] } },
            { name: "status", in: "query", required: false, schema: { type: "string", enum: ["SCHEDULED", "PUBLISHED"] } },
            { name: "audiens", in: "query", required: false, schema: { type: "string", enum: ["PESERTA", "DPL", "KELOMPOK", "DESA", "PERIODE", "FAKULTAS"] } },
          ],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil daftar pengumuman.",
                    data: [
                      {
                        id: 1, judul: "Pembekalan KKM Reguler 2026", isi: "Seluruh peserta wajib hadir...",
                        kategori: "Pembekalan", prioritas: "PENTING", status: "PUBLISHED",
                        published_at: "2026-01-20T00:00:00.000Z", scheduled_at: null, is_pinned: true,
                        lampiran: { name: "jadwal.pdf", size: 204800, mime: "application/pdf", url: "https://.../pengumuman/1-jadwal.pdf" },
                        created_by: "Ketua LPPM", created_at: "2026-01-19T08:00:00.000Z",
                        audiens: ["Semua Peserta KKM"], total_penerima: 1295, dibaca: 1195,
                      },
                    ],
                    stats: { total: 12, penting: 5, sedang: 6, informasi: 1, dipinned: 1, terjadwal: 2 },
                    meta: { totalData: 12, totalPages: 2, currentPage: 1, limit: 10 },
                  },
                },
              },
            },
            400: { description: "Validasi query gagal" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — bukan KETUA_LPPM/STAFF/ADMIN_SISTEM" },
          },
        },
        post: {
          tags: ["KKM Pengumuman"],
          summary: "Buat pengumuman (multipart: + lampiran, publish langsung atau terjadwal)",
          description: [
            "**Role: KETUA_LPPM.** Field `targets` dikirim sebagai string JSON, contoh:",
            '`[{"type":"PESERTA"},{"type":"KELOMPOK","ref_id":3},{"type":"DESA","ref_id":7}]`',
            "",
            "- `publish_mode: \"now\"` → fan-out notifikasi + recipient langsung dalam satu transaksi.",
            "- `publish_mode: \"scheduled\"` → status SCHEDULED, diterbitkan cron tiap 60 detik saat `scheduled_at` jatuh tempo.",
            "- `lampiran` (opsional): PDF/JPG/PNG/DOCX maksimal 10 MB — gagal simpan DB = file ikut dibersihkan.",
            "- `kategori` wajib ada di master aktif `KATEGORI_PENGUMUMAN`.",
          ].join("\n"),
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  required: ["judul", "isi", "kategori", "targets"],
                  properties: {
                    judul: { type: "string", maxLength: 255, example: "Deadline Laporan Awal KKM" },
                    isi: { type: "string", example: "Laporan awal wajib dikumpulkan sebelum 10 Februari 2026. Gunakan **teks** untuk bold." },
                    kategori: { type: "string", example: "Deadline" },
                    prioritas: { type: "string", enum: ["PENTING", "SEDANG", "INFORMASI"], default: "SEDANG" },
                    targets: { type: "string", example: '[{"type":"PESERTA"},{"type":"DPL"}]' },
                    publish_mode: { type: "string", enum: ["now", "scheduled"], default: "now" },
                    scheduled_at: { type: "string", format: "date-time", description: "Wajib & harus masa depan bila publish_mode=scheduled", example: "2026-02-01T08:00:00.000Z" },
                    lampiran: { type: "string", format: "binary", description: "PDF/JPG/PNG/DOCX, maks 10 MB" },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Pengumuman dibuat (SCHEDULED/PUBLISHED)",
              content: {
                "application/json": {
                  example: { message: "Pengumuman berhasil diterbitkan.", data: { id: 12, judul: "Deadline Laporan Awal KKM", status: "PUBLISHED", audiens: ["Semua Peserta KKM"], total_penerima: 1295, dibaca: 0 } },
                },
              },
            },
            400: { description: "Validasi gagal / kategori tak dikenal / target tanpa penerima / lampiran salah tipe atau >10 MB" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — bukan KETUA_LPPM" },
          },
        },
      },
      "/kkm/pengumuman/{id}": {
        get: {
          tags: ["KKM Pengumuman"],
          summary: "Detail pengumuman + statistik dibaca",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          responses: {
            200: { description: "Berhasil", content: { "application/json": { example: { message: "Berhasil mengambil detail pengumuman.", data: { id: 1, judul: "Pembekalan KKM Reguler 2026", audiens: ["Semua Peserta KKM"], total_penerima: 1295, dibaca: 1195 } } } } },
            401: { description: "Unauthorized" },
            404: { description: "Pengumuman tidak ditemukan" },
          },
        },
        patch: {
          tags: ["KKM Pengumuman"],
          summary: "Ubah judul/isi/kategori/prioritas (target & jadwal hanya sebelum terbit)",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    judul: { type: "string", maxLength: 255 },
                    isi: { type: "string" },
                    kategori: { type: "string" },
                    prioritas: { type: "string", enum: ["PENTING", "SEDANG", "INFORMASI"] },
                    targets: { type: "string", description: "JSON string — hanya bila masih SCHEDULED", example: '[{"type":"PESERTA"}]' },
                    scheduled_at: { type: "string", format: "date-time", description: "Hanya bila masih SCHEDULED" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Pengumuman diperbarui" },
            400: { description: "Validasi gagal / sudah terbit lalu target diubah / tidak ada perubahan" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — bukan KETUA_LPPM" },
            404: { description: "Pengumuman tidak ditemukan" },
          },
        },
        delete: {
          tags: ["KKM Pengumuman"],
          summary: "Hapus pengumuman (ikut bersihkan lampiran, recipient & notifikasi terkait)",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          responses: {
            200: { description: "Pengumuman dihapus", content: { "application/json": { example: { message: "Pengumuman berhasil dihapus.", data: { id: 1 } } } } },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — bukan KETUA_LPPM" },
            404: { description: "Pengumuman tidak ditemukan" },
          },
        },
      },
      "/kkm/pengumuman/{id}/pin": {
        patch: {
          tags: ["KKM Pengumuman"],
          summary: "Sematkan / lepas sematan pengumuman",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          responses: {
            200: { description: "Status sematan berubah", content: { "application/json": { example: { message: "Pengumuman berhasil disematkan.", data: { id: 1, is_pinned: true } } } } },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — bukan KETUA_LPPM" },
            404: { description: "Pengumuman tidak ditemukan" },
          },
        },
      },
      "/kkm/pengumuman/{id}/publish": {
        patch: {
          tags: ["KKM Pengumuman"],
          summary: "Terbitkan pengumuman terjadwal sekarang (fan-out notifikasi)",
          description: "Menyelesaikan `SCHEDULED → PUBLISHED`: membuat baris `PengumumanRecipient` + notifikasi untuk seluruh hasil resolusi target dalam satu transaksi.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          responses: {
            200: { description: "Pengumuman diterbitkan" },
            400: { description: "Sudah diterbitkan / target tanpa penerima" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — bukan KETUA_LPPM" },
            404: { description: "Pengumuman tidak ditemukan" },
          },
        },
      },
      "/pengumuman": {
        get: {
          tags: ["KKM Pengumuman"],
          summary: "Daftar pengumuman yang menyasar saya (penerima)",
          description: "Berlaku untuk semua role login. Resolusi target dilakukan di sisi server: PESERTA (status ≠ REJECTED), DPL, KELOMPOK/DESA/PERIODE/FAKULTAS sesuai lingkup user. Mengembalikan maksimum 100 pengumuman terbaru (disematkan di atas) lengkap dengan `read_at` (null = belum dibaca).",
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Berhasil",
              content: {
                "application/json": {
                  example: {
                    message: "Berhasil mengambil daftar pengumuman.",
                    data: [
                      { id: 1, judul: "Pembekalan KKM Reguler 2026", isi: "Hadir pukul 08.00...", kategori: "Pembekalan", prioritas: "PENTING", published_at: "2026-01-20T00:00:00.000Z", is_pinned: true, lampiran: null, created_by: "Ketua LPPM", read_at: null },
                    ],
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
          },
        },
      },
      "/pengumuman/{id}": {
        get: {
          tags: ["KKM Pengumuman"],
          summary: "Detail pengumuman untuk penerima",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          responses: {
            200: { description: "Berhasil" },
            401: { description: "Unauthorized" },
            403: { description: "Anda tidak termasuk audiens pengumuman ini" },
            404: { description: "Tidak ditemukan / belum diterbitkan" },
          },
        },
      },
      "/pengumuman/{id}/read": {
        post: {
          tags: ["KKM Pengumuman"],
          summary: "Tandai pengumuman sudah dibaca",
          description: "Mengisi `PengumumanRecipient.read_at` (sumber statistik \"dibaca X/Y\") dan menandai notifikasi terkait sebagai sudah dibaca agar badge lonceng ikut turun.",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
          responses: {
            200: { description: "Ditandai sudah dibaca", content: { "application/json": { example: { message: "Pengumuman ditandai sudah dibaca.", data: { read_at: "2026-02-01T09:30:00.000Z" } } } } },
            401: { description: "Unauthorized" },
            403: { description: "Anda tidak termasuk audiens pengumuman ini" },
            404: { description: "Tidak ditemukan / belum diterbitkan" },
          },
        },
      },
    },
  },
  apis: [],
});
