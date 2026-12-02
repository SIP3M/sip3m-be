import { z } from "zod";
import { ProposalStatus } from "../generated/prisma/enums";

// =============================================
// Base Fields (DRY - reusable across schemas)
// =============================================
const titleField = z
  .string()
  .min(5, "Judul proposal minimal 5 karakter.")
  .max(255, "Judul proposal maksimal 255 karakter.");

const facultyField = z.string().max(100, "Fakultas maksimal 100 karakter.");

// Skema & sumber pendanaan kini dinamis (tabel MasterReferensi, dikelola
// ADMIN_SISTEM). Validasi nilai terhadap master aktif + normalisasi ke nama
// kanonis dilakukan asinkron di controller (normalizeProposalReferensi).
const skemaField = z
  .string({ message: "Skema wajib dipilih." })
  .trim()
  .min(1, "Skema wajib dipilih.")
  .max(100, "Skema maksimal 100 karakter.");

const sumberPendanaanField = z
  .string()
  .trim()
  .min(1, "Sumber pendanaan tidak boleh kosong.")
  .max(100, "Sumber pendanaan maksimal 100 karakter.");

const dosenTerlibatField = z.string().trim().max(1000).optional();
const nidnDosenField = z.string().trim().max(1000).optional(); 
const namaAnggotaField = z.string().trim().max(1000).optional();
const nimAnggotaField = z.string().trim().max(1000).optional();
const namaKetuaField = z.string().trim().max(100, "Nama ketua peneliti maksimal 100 karakter.").optional();
const nidnKetuaField = z.string().trim().max(30, "NIDN ketua maksimal 30 karakter.").optional();

// --- Helpers anti-double & limit ---
export const MAX_TIM_DOSEN = 5;
export const MAX_TIM_MAHASISWA = 5;

const splitList = (value?: string | null): string[] => {
  if (!value) return [];
  return value
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
};
const normalizeName = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
const normalizeId = (s: string) => s.trim().toLowerCase();

const assertNoDuplicateDosen = (
  data: { dosen_terlibat?: string; nidn_dosen_terlibat?: string; nama_ketua?: string; nidn_ketua?: string; nama_anggota?: string; nim_anggota?: string },
  ctx: z.RefinementCtx,
) => {
  const dosenNames = splitList(data.dosen_terlibat);
  const nidnDosens = splitList(data.nidn_dosen_terlibat);
  const mahasiswaNames = splitList(data.nama_anggota);
  const nimMahasiswas = splitList(data.nim_anggota);

  // Opsi A: 5 dosen + 5 mahasiswa terpisah (ketua tidak hitung)
  if (dosenNames.length > MAX_TIM_DOSEN) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["dosen_terlibat"], message: `Maksimal ${MAX_TIM_DOSEN} dosen terlibat. Saat ini ${dosenNames.length}.` });
  }
  if (nidnDosens.length > MAX_TIM_DOSEN) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nidn_dosen_terlibat"], message: `Maksimal ${MAX_TIM_DOSEN} NIDN dosen. Saat ini ${nidnDosens.length}.` });
  }
  if (dosenNames.length > 0 && nidnDosens.length > 0 && dosenNames.length !== nidnDosens.length) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nidn_dosen_terlibat"], message: `Jumlah NIDN (${nidnDosens.length}) harus sama dengan jumlah nama dosen (${dosenNames.length}).` });
  }
  if (mahasiswaNames.length > MAX_TIM_MAHASISWA) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nama_anggota"], message: `Maksimal ${MAX_TIM_MAHASISWA} mahasiswa terlibat. Saat ini ${mahasiswaNames.length}.` });
  }
  if (nimMahasiswas.length > MAX_TIM_MAHASISWA) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nim_anggota"], message: `Maksimal ${MAX_TIM_MAHASISWA} NIM mahasiswa. Saat ini ${nimMahasiswas.length}.` });
  }
  if (mahasiswaNames.length > 0 && nimMahasiswas.length > 0 && mahasiswaNames.length !== nimMahasiswas.length) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nim_anggota"], message: `Jumlah NIM (${nimMahasiswas.length}) harus sama dengan jumlah nama mahasiswa (${mahasiswaNames.length}).` });
  }

  // duplikat dalam dosen anggota
  {
    const seen = new Set<string>();
    for (const raw of dosenNames) {
      const norm = normalizeName(raw);
      if (seen.has(norm)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["dosen_terlibat"], message: `Nama dosen "${raw.trim()}" duplikat di daftar anggota. Tiap dosen hanya boleh 1 kali.` });
        break;
      }
      seen.add(norm);
    }
  }
  // duplikat dalam NIDN anggota
  {
    const seen = new Set<string>();
    for (const raw of nidnDosens) {
      const norm = normalizeId(raw);
      if (!norm) continue;
      if (seen.has(norm)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nidn_dosen_terlibat"], message: `NIDN "${raw.trim()}" duplikat di daftar anggota.` });
        break;
      }
      seen.add(norm);
    }
  }
  // duplikat dalam nama anggota mahasiswa
  {
    const seen = new Set<string>();
    for (const raw of mahasiswaNames) {
      const norm = normalizeName(raw);
      if (seen.has(norm)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nama_anggota"], message: `Nama anggota "${raw.trim()}" duplikat.` });
        break;
      }
      seen.add(norm);
    }
  }
  // duplikat dalam NIM anggota
  {
    const seen = new Set<string>();
    for (const raw of nimMahasiswas) {
      const norm = normalizeId(raw);
      if (!norm) continue;
      if (seen.has(norm)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nim_anggota"], message: `NIM "${raw.trim()}" duplikat.` });
        break;
      }
      seen.add(norm);
    }
  }

  // ketua vs anggota dosen (by nama)
  const ketuaNamaRaw = data.nama_ketua?.trim();
  if (ketuaNamaRaw) {
    const ketuaNorm = normalizeName(ketuaNamaRaw);
    if (dosenNames.some((n) => normalizeName(n) === ketuaNorm)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nama_ketua"], message: `Ketua peneliti "${ketuaNamaRaw}" sudah ada di daftar anggota dosen. Tidak boleh double.` });
    }
  }
  // ketua vs anggota dosen (by NIDN)
  const ketuaNidnRaw = data.nidn_ketua?.trim();
  if (ketuaNidnRaw) {
    const ketuaNidnNorm = normalizeId(ketuaNidnRaw);
    if (nidnDosens.some((n) => normalizeId(n) === ketuaNidnNorm)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nidn_ketua"], message: `NIDN ketua "${ketuaNidnRaw}" sudah ada di daftar anggota. Tidak boleh double.` });
    }
  }
};

const sumberDataField = z
  .string()
  .trim()
  .max(1000, "Sumber data penelitian maksimal 1000 karakter.")
  .optional();

const detailSumberField = z
  .string()
  .trim()
  .max(2000, "Detail sumber penelitian maksimal 2000 karakter.")
  .optional();

// Field naratif proposal — wajib diisi saat submit final (bukan draft).
const tujuanPenelitianField = z
  .string()
  .trim()
  .max(2000, "Tujuan penelitian maksimal 2000 karakter.")
  .optional();

const metodePenelitianField = z
  .string()
  .trim()
  .max(2000, "Metode penelitian maksimal 2000 karakter.")
  .optional();

const abstrakField = z
  .string()
  .trim()
  .max(2000, "Abstrak maksimal 2000 karakter.")
  .optional();

// Ke-4 field naratif wajib terisi saat proposal disubmit final.
// Simpan draft (is_draft=true) tetap boleh kosong.
const WAJIB_SUBMIT_FIELDS = [
  ["detail_sumber_penelitian", "Detail Sumber Data Penelitian"],
  ["tujuan_penelitian", "Tujuan Penelitian"],
  ["metode_penelitian", "Metode Penelitian"],
  ["abstrak", "Abstrak"],
] as const;

const assertFieldWajibSubmit = (
  data: {
    detail_sumber_penelitian?: string;
    tujuan_penelitian?: string;
    metode_penelitian?: string;
    abstrak?: string;
  },
  ctx: z.RefinementCtx,
) => {
  for (const [key, label] of WAJIB_SUBMIT_FIELDS) {
    const value = data[key];
    if (!value || !value.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [key],
        message: `${label} wajib diisi saat submit.`,
      });
    }
  }
};

const instansiField = z
  .string()
  .trim()
  .max(255, "Instansi maksimal 255 karakter.")
  .optional();

// Batas kolom funding_request_amount di PostgreSQL = INTEGER (INT4), maks
// 2.147.483.647. Tanpa batas di sini, angka besar lolos Zod lalu Prisma
// gagal saat INSERT ("Unable to fit integer value ... into an INT4") dan
// controller membalas 500 generik "Terjadi kesalahan pada server".
export const FUNDING_MAX = 2147483647;
export const FUNDING_MAX_MESSAGE =
  "Nominal pengajuan dana maksimal Rp2.147.483.647.";

const fundingField = z
  .union([z.string(), z.number()])
  .transform((val) => Number(val))
  .pipe(
    z
      .number()
      .min(0, "Jumlah pendanaan tidak boleh negatif.")
      .max(FUNDING_MAX, FUNDING_MAX_MESSAGE),
  );

const isDraftField = z
  .union([z.string(), z.boolean()])
  .transform((val) => val === "true" || val === true);

export const createProposalSchema = z
  .object({
    title: titleField,
    faculty: facultyField.optional(),
    skema: skemaField,
    sumber_pendanaan: sumberPendanaanField.optional(),
    funding_request_amount: fundingField.optional().default(0),
    sumber_data_penelitian: sumberDataField,
    detail_sumber_penelitian: detailSumberField,
    tujuan_penelitian: tujuanPenelitianField,
    metode_penelitian: metodePenelitianField,
    abstrak: abstrakField,
    instansi: instansiField,

    dosen_terlibat: dosenTerlibatField,
    nidn_dosen_terlibat: nidnDosenField,
    nama_anggota: namaAnggotaField,
    nim_anggota: nimAnggotaField,
    nama_ketua: namaKetuaField,
    nidn_ketua: nidnKetuaField,

    is_draft: isDraftField.optional().default(false),
  })
  .superRefine((data, ctx) => {
    assertNoDuplicateDosen(data, ctx);
    // Submit final langsung dari form → ke-4 field naratif wajib terisi
    if (!data.is_draft) assertFieldWajibSubmit(data, ctx);
  });

export const editProposalSchema = z
  .object({
    title: titleField.optional(),
    faculty: facultyField.optional(),
    skema: skemaField.optional(),
    sumber_pendanaan: sumberPendanaanField.optional(),
    funding_request_amount: fundingField.optional(),
    sumber_data_penelitian: sumberDataField,
    detail_sumber_penelitian: detailSumberField,
    tujuan_penelitian: tujuanPenelitianField,
    metode_penelitian: metodePenelitianField,
    abstrak: abstrakField,
    instansi: instansiField,

    dosen_terlibat: dosenTerlibatField,
    nidn_dosen_terlibat: nidnDosenField,
    nama_anggota: namaAnggotaField,
    nim_anggota: nimAnggotaField,
    nama_ketua: namaKetuaField,
    nidn_ketua: nidnKetuaField,

    is_draft: isDraftField.optional(),
  })
  .superRefine((data, ctx) => {
    // edit: hanya validasi field yang sedang dikirim (partial update), jadi skip jika semua null/undefined
    const hasDosenInput =
      data.dosen_terlibat !== undefined ||
      data.nidn_dosen_terlibat !== undefined ||
      data.nama_ketua !== undefined ||
      data.nidn_ketua !== undefined ||
      data.nama_anggota !== undefined ||
      data.nim_anggota !== undefined;
    if (hasDosenInput) assertNoDuplicateDosen(data as never, ctx);
    // Submit final dari form edit → ke-4 field naratif wajib terisi
    if (data.is_draft === false) assertFieldWajibSubmit(data, ctx);
  });

const adminReviewerStatuses = Object.values(ProposalStatus).filter(
  (s) => s !== ProposalStatus.DRAFT && s !== ProposalStatus.SUBMITTED,
) as [string, ...string[]];

export const updateProposalStatusSchema = z.object({
  status: z.enum(adminReviewerStatuses, {
    message: `Status tidak valid. Status yang diperbolehkan: ${adminReviewerStatuses.join(", ")}.`,
  }),
  notes: z.string().max(500, "Catatan maksimal 500 karakter.").optional(),
});

export const assignReviewerSchema = z.object({
  proposalIds: z
    .array(z.number({ message: "Setiap ID proposal harus berupa angka." }))
    .min(1, "Minimal memilih 1 proposal untuk diproses."),
  // Opsional — bila diisi, SEMUA proposal yang valid ditugaskan ke reviewer
  // ini (plotting massal manual). Tanpa field ini → auto per proposal.
  reviewerId: z
    .number({ message: "reviewerId harus berupa angka." })
    .int("reviewerId harus berupa bilangan bulat.")
    .positive("reviewerId harus lebih besar dari 0.")
    .optional(),
  // Opsional — verifikator administrasi SERAGAM untuk semua proposal yang
  // dicentang. Kombinasi beda-beda per proposal pakai POST /:id/plotting.
  adminVerifierId: z
    .number({ message: "adminVerifierId harus berupa angka." })
    .int("adminVerifierId harus berupa bilangan bulat.")
    .positive("adminVerifierId harus lebih besar dari 0.")
    .optional(),
});

// Assign reviewer MANUAL per proposal (plotting manual oleh admin).
// Berlaku selama proposal BELUM terplot — untuk mengganti reviewer yang
// sudah terplot gunakan PUT /proposals/:id/reviewer (reassign).
export const assignManualReviewerSchema = z.object({
  reviewerId: z
    .number({ message: "reviewerId harus berupa angka." })
    .int("reviewerId harus berupa bilangan bulat.")
    .positive("reviewerId harus lebih besar dari 0."),
});

// Ubah reviewer pada proposal yang SUDAH terplot (reassign) — request
// body sama dengan assign manual.
export const reassignReviewerSchema = assignManualReviewerSchema;

// PLOTTING TERPADU (POST /proposals/:id/plotting) — satu transaksi untuk
// reviewer ilmiah DAN/ATAU verifikator administrasi. Minimal satu terisi.
export const plottingSchema = z
  .object({
    reviewerId: z
      .number({ message: "reviewerId harus berupa angka." })
      .int("reviewerId harus berupa bilangan bulat.")
      .positive("reviewerId harus lebih besar dari 0.")
      .optional(),
    // number = tugaskan; null = bersihkan (kembali ke antrean klaim bebas);
    // tidak dikirim = tidak disentuh.
    adminVerifierId: z
      .number({ message: "adminVerifierId harus berupa angka." })
      .int("adminVerifierId harus berupa bilangan bulat.")
      .positive("adminVerifierId harus lebih besar dari 0.")
      .nullable()
      .optional(),
  })
  .refine((d) => d.reviewerId !== undefined || d.adminVerifierId !== undefined, {
    message: "Pilih minimal satu penugasan: reviewer atau verifikator administrasi.",
    path: ["reviewerId"],
  });

// Set / ganti / bersihkan penugasan verifikator administrasi
// (PUT /proposals/:id/admin-verifier) — tanpa menyentuh reviewer.
export const setAdminVerifierSchema = z.object({
  verifierId: z
    .number({ message: "verifierId harus berupa angka." })
    .int("verifierId harus berupa bilangan bulat.")
    .positive("verifierId harus lebih besar dari 0.")
    .nullable(),
});

export type AssignManualReviewerInput = z.infer<
  typeof assignManualReviewerSchema
>;

const scoreField = z
  .number({ message: "Nilai skor harus berupa angka." })
  .min(0, "Skor minimal 0.")
  .max(100, "Skor maksimal 100.");

// Status hasil review: REJECTED/REVISION adalah keputusan final reviewer,
// REVIEW_DONE berarti rekomendasi "Layak Didanai" — menunggu keputusan akhir
// Ketua LPPM (ACCEPTED/REJECTED) melalui endpoint update status.
const reviewDecisionStatuses = [
  ProposalStatus.REVIEW_DONE,
  ProposalStatus.REJECTED,
  ProposalStatus.REVISION,
] as const;

const catatanPerPointField = z
  .string()
  .trim()
  .max(2000, "Catatan per point maksimal 2000 karakter.")
  .optional();

const reviewDecisionField = z
  .enum(["APPROVED", "REJECTED", "REVISION_MINOR", "REVISION_MAJOR"], {
    message: "Keputusan review tidak valid. Pilihan: APPROVED, REJECTED, REVISION_MINOR, REVISION_MAJOR.",
  })
  .optional();

const draftEvaluateProposalSchema = z.object({
  is_draft: z.literal(true),
  status: z
    .enum(reviewDecisionStatuses, {
      message: `Status hasil review tidak valid. Pilihan: ${reviewDecisionStatuses.join(", ")}.`,
    })
    .optional(),
  score_perumusan: scoreField.optional(),
  score_tinjauan: scoreField.optional(),
  score_metode: scoreField.optional(),
  score_anggaran: scoreField.optional(),
  score_luaran: scoreField.optional(),
  catatan_perumusan: catatanPerPointField,
  catatan_tinjauan: catatanPerPointField,
  catatan_metode: catatanPerPointField,
  catatan_anggaran: catatanPerPointField,
  catatan_luaran: catatanPerPointField,
  kekuatan_proposal: z
    .string()
    .trim()
    .max(5000, "Kekuatan proposal maksimal 5000 karakter.")
    .optional(),
  kelemahan_proposal: z
    .string()
    .trim()
    .max(5000, "Kelemahan proposal maksimal 5000 karakter.")
    .optional(),
  rekomendasi_akhir: z
    .string()
    .trim()
    .max(50, "Rekomendasi akhir maksimal 50 karakter.")
    .optional(),
  notes: z
    .string()
    .trim()
    .max(2000, "Catatan reviewer maksimal 2000 karakter.")
    .optional(),
  decision: reviewDecisionField,
  revision_deadline: z.string().datetime().optional(),
});

const submitEvaluateProposalSchema = z.object({
  is_draft: z.literal(false),
  status: z.enum(reviewDecisionStatuses, {
    message: `Status hasil review tidak valid. Pilihan: ${reviewDecisionStatuses.join(", ")}.`,
  }),
  score_perumusan: scoreField,
  score_tinjauan: scoreField,
  score_metode: scoreField,
  score_anggaran: scoreField,
  score_luaran: scoreField,
  catatan_perumusan: catatanPerPointField,
  catatan_tinjauan: catatanPerPointField,
  catatan_metode: catatanPerPointField,
  catatan_anggaran: catatanPerPointField,
  catatan_luaran: catatanPerPointField,
  kekuatan_proposal: z
    .string()
    .trim()
    .min(1, "Kekuatan proposal wajib diisi saat submit review.")
    .max(5000, "Kekuatan proposal maksimal 5000 karakter."),
  kelemahan_proposal: z
    .string()
    .trim()
    .min(1, "Kelemahan proposal wajib diisi saat submit review.")
    .max(5000, "Kelemahan proposal maksimal 5000 karakter."),
  rekomendasi_akhir: z
    .string()
    .trim()
    .min(1, "Rekomendasi akhir wajib diisi saat submit review.")
    .max(50, "Rekomendasi akhir maksimal 50 karakter."),
  notes: z
    .string()
    .trim()
    .max(2000, "Catatan reviewer maksimal 2000 karakter.")
    .optional(),
  decision: z.enum(["APPROVED", "REJECTED", "REVISION_MINOR", "REVISION_MAJOR"], {
    message: "Keputusan review wajib diisi saat submit review.",
  }),
  revision_deadline: z.string().datetime().optional(),
});

export const evaluateProposalSchema = z.discriminatedUnion("is_draft", [
  draftEvaluateProposalSchema,
  submitEvaluateProposalSchema,
]);

export const getAllProposalsQuerySchema = z.object({
  page: z.coerce
    .number({ message: "page harus berupa angka." })
    .int("page harus berupa bilangan bulat.")
    .min(1, "page minimal 1.")
    .default(1),
  search: z.string().trim().optional(),
  skema: z.string().trim().optional(),
  tahun: z.coerce
    .number({ message: "tahun harus berupa angka." })
    .int("tahun harus berupa bilangan bulat.")
    .optional(),
  status: z
    .enum(Object.values(ProposalStatus) as [string, ...string[]], {
      message: `status tidak valid. Status yang diperbolehkan: ${Object.values(ProposalStatus).join(", ")}.`,
    })
    .optional(),
});

// =============================================
// Verifikasi Administrasi (REVIEWER_ADMINISTRASI)
// =============================================
export const adminVerificationQueueQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  search: z.string().trim().optional(),
  skema: z.string().trim().optional(),
  admin_status: z.enum(["unclaimed", "mine", "all"]).optional(),
});

export const adminVerificationDecisionSchema = z.object({
  keputusan: z.enum(["LOLOS", "REVISI", "TOLAK"], {
    message: "Keputusan tidak valid. Pilihan: LOLOS, REVISI, TOLAK.",
  }),
  catatan: z
    .string()
    .trim()
    .max(2000, "Catatan maksimal 2000 karakter.")
    .optional(),
  checklist: z
    .array(
      z.object({
        kode: z.string().trim().min(1),
        checked: z.boolean(),
      }),
    )
    .default([]),
});

export const adminVerificationHistoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  hanya_saya: z.enum(["true", "false"]).optional(),
});

export const revokeAdminVerificationSchema = z.object({
  catatan: z
    .string()
    .trim()
    .max(2000, "Catatan maksimal 2000 karakter.")
    .optional(),
});

export type AdminVerificationDecisionInput = z.infer<
  typeof adminVerificationDecisionSchema
>;
export type AdminVerificationQueueQueryInput = z.infer<
  typeof adminVerificationQueueQuerySchema
>;

export type CreateProposalInput = z.infer<typeof createProposalSchema>;
export type EditProposalInput = z.infer<typeof editProposalSchema>;
export type UpdateProposalStatusInput = z.infer<
  typeof updateProposalStatusSchema
>;
export type AssignReviewerInput = z.infer<typeof assignReviewerSchema>;
export type GetAllProposalsQueryInput = z.infer<
  typeof getAllProposalsQuerySchema
>;
export type EvaluateProposalInput = z.infer<typeof evaluateProposalSchema>;
