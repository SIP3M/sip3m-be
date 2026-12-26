import { supabase } from "../config/storage";
import { Prisma } from "../generated/prisma/client";
import { prisma } from "../prisma";
import { HttpError } from "../common/errors/http-error";
import {
  AdminSide,
  AdminVerificationDecision,
  PengabdianStatus,
  ProposalStatus,
  ReviewSide,
  StatusPencairanDana,
} from "../generated/prisma/enums";
import { recordAudit } from "../audit/audit.service";
import { resolveSkemaForSearch } from "../master/referensi/referensi.service";
import { ROLES } from "../auth/role";
import type { ProposalFiles } from "./proposal.types";
import type {
  AdminVerificationDecisionInput,
  CreateProposalInput,
  EvaluateProposalInput,
  EditProposalInput,
  UpdateProposalStatusInput,
} from "./proposal.validation";

const BUCKET_NAME = "lppm_documents";
const PROPOSALS_PER_PAGE = 5;

// =============================================
// Review paralel — status agregat & buta identitas
// =============================================

/** Role yang TIDAK boleh melihat identitas dosen/mahasiswa (buta identitas). */
const BLIND_IDENTITY_ROLES = new Set<string>([
  ROLES.REVIEWER,
  ROLES.REVIEWER_EKSTERNAL,
]);

/** Field identitas yang disembunyikan dari reviewer internal. */
const BLIND_IDENTITY_FIELDS = [
  "nama_ketua",
  "nidn_ketua",
  "dosen_terlibat",
  "nidn_dosen_terlibat",
  "nama_anggota",
  "nim_anggota",
  "faculty",
  "instansi",
  "lead_researcher_id",
] as const;

/** Sembunyikan identitas (buta identitas) pada satu baris proposal. */
const maskProposalForBlind = <T extends object>(row: T): T => {
  const masked = { ...(row as Record<string, unknown>) };
  for (const field of BLIND_IDENTITY_FIELDS) {
    if (field in masked) masked[field] = null;
  }
  if (masked.user && typeof masked.user === "object") {
    const user = { ...(masked.user as Record<string, unknown>) };
    for (const field of ["name", "email", "nidn_nip"]) {
      if (field in user) user[field] = null;
    }
    masked.user = user;
  }
  return masked as T;
};

/**
 * Menurunkan `status` agregat dari DUA sisi keputusan independen
 * (review paralel: verifikasi administrasi × review ilmiah).
 *
 * Urutan aturan:
 * 1. REJECTED dari reviewer internal men-dominasi (terminal).
 * 2. Administrasi minta resubmit (REVISI/TOLAK) → ADMIN_REVISION.
 * 3. Reviewer minta revisi → REVISION.
 * 4. Keduanya final (LOLOS + APPROVED) → REVIEW_DONE (menunggu Ketua).
 * 5. Administrasi LOLOS, review belum final → UNDER_REVIEW
 *    (atau ADMIN_VERIFIED bila reviewer belum terplot — menunggu plotting).
 * 6. Selebihnya (administrasi belum keputusan) → SUBMITTED.
 *
 * Sisi yang sudah final (LOLOS/APPROVED) tidak pernah diminta cek ulang;
 * hanya sisi yang minta revisi yang kembali PENDING saat dosen resubmit.
 */
const resolveProposalStatus = (input: {
  adminSide: AdminSide;
  reviewSide: ReviewSide;
  hasReviewer: boolean;
}): ProposalStatus => {
  const { adminSide, reviewSide, hasReviewer } = input;

  if (reviewSide === ReviewSide.REJECTED) return ProposalStatus.REJECTED;
  if (adminSide === AdminSide.NEEDS_RESUBMIT)
    return ProposalStatus.ADMIN_REVISION;
  if (reviewSide === ReviewSide.REVISION) return ProposalStatus.REVISION;
  if (adminSide === AdminSide.LOLOS && reviewSide === ReviewSide.APPROVED)
    return ProposalStatus.REVIEW_DONE;
  if (adminSide === AdminSide.LOLOS)
    return hasReviewer
      ? ProposalStatus.UNDER_REVIEW
      : ProposalStatus.ADMIN_VERIFIED;
  return ProposalStatus.SUBMITTED;
};

/** True bila role tersebut tidak boleh melihat identitas (buta identitas). */
export const isBlindRole = (role: string | undefined): boolean =>
  Boolean(role && BLIND_IDENTITY_ROLES.has(role.toUpperCase()));

const buildProjectCode = (proposalId: number): string => {
  return `PENG-${new Date().getFullYear()}-${proposalId}`;
};

/**
 * Filter `?skema=` — resolve label/kode ke nama kanonis di MasterReferensi;
 * nilai yang tidak dikenal diabaikan (tanpa filter skema), sama seperti
 * perilaku lamanya.
 */
const normalizeSkemaSearch = async (
  value?: string,
): Promise<string | undefined> => {
  if (!value) {
    return undefined;
  }

  return resolveSkemaForSearch(value);
};

const extractFileName = (pathOrUrl: string | null): string | null => {
  if (!pathOrUrl) {
    return null;
  }

  const normalized = pathOrUrl.split("?")[0];
  const fileName = normalized.split("/").pop() ?? null;

  return fileName ? decodeURIComponent(fileName) : null;
};

type UploadedFile = { publicUrl: string; objectPath: string };

const uploadToSupabase = async (
  file: Express.Multer.File,
  folder: string,
  userId: number,
): Promise<UploadedFile> => {
  const sanitizedName = file.originalname.replace(/\s+/g, "_");
  const fileName = `${folder}/${userId}_${Date.now()}_${sanitizedName}`;

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(fileName, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) {
    throw new HttpError(`Gagal mengunggah file: ${error.message}`, 500);
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);

  return { publicUrl: data.publicUrl, objectPath: fileName };
};

type UploadedProposalFiles = {
  proposalFilePath: string | null;
  rabFilePath: string | null;
  /** Path objek di storage — dipakai untuk membuang file bila langkah berikutnya gagal. */
  uploadedObjectPaths: string[];
};

const uploadProposalFiles = async (
  files: ProposalFiles | undefined,
  userId: number,
): Promise<UploadedProposalFiles> => {
  const uploadedObjectPaths: string[] = [];
  let proposalFilePath: string | null = null;
  let rabFilePath: string | null = null;

  if (files?.proposal_file?.[0]) {
    const uploaded = await uploadToSupabase(
      files.proposal_file[0],
      "proposals",
      userId,
    );
    proposalFilePath = uploaded.publicUrl;
    uploadedObjectPaths.push(uploaded.objectPath);
  }

  if (files?.rab_file?.[0]) {
    const uploaded = await uploadToSupabase(files.rab_file[0], "rabs", userId);
    rabFilePath = uploaded.publicUrl;
    uploadedObjectPaths.push(uploaded.objectPath);
  }

  return { proposalFilePath, rabFilePath, uploadedObjectPaths };
};

/**
 * Buang file yang baru terupload bila langkah sesudahnya gagal (mis. INSERT
 * ke database error) supaya tidak menumpuk sebagai file orphan di storage.
 * Selalu menelan error — pembersihan tidak boleh menutupi error aslinya.
 */
const removeUploadedFiles = async (objectPaths: string[]): Promise<void> => {
  if (objectPaths.length === 0) {
    return;
  }

  try {
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove(objectPaths);
    if (error) {
      console.error(
        "[PROPOSAL_CLEANUP] Gagal menghapus file sementara:",
        error.message,
      );
    }
  } catch (cleanupError) {
    console.error(
      "[PROPOSAL_CLEANUP] Gagal menghapus file sementara:",
      cleanupError,
    );
  }
};

/**
 * Jalankan langkah tulis ke database; bila gagal, buang file yang baru
 * terupload dulu lalu lempar error aslinya kembali.
 */
const withUploadedFileCleanup = async <T>(
  objectPaths: string[],
  write: () => Promise<T>,
): Promise<T> => {
  try {
    return await write();
  } catch (error) {
    await removeUploadedFiles(objectPaths);
    throw error;
  }
};

export const createProposal = async (
  userId: number,
  input: CreateProposalInput,
  files: ProposalFiles | undefined,
) => {
  const isDraft = input.is_draft;
  const status = isDraft ? ProposalStatus.DRAFT : ProposalStatus.SUBMITTED;

  // Jika bukan draft (submit), file wajib ada — dicek SEBELUM upload supaya
  // tidak ada file yang terupload lalu ditinggalkan saat validasi ini gagal.
  if (!isDraft && (!files?.proposal_file?.[0] || !files?.rab_file?.[0])) {
    throw new HttpError(
      "File Proposal dan RAB wajib diunggah untuk melakukan Submit.",
      400,
    );
  }

  const {
    proposalFilePath,
    rabFilePath,
    uploadedObjectPaths,
  } = await uploadProposalFiles(files, userId);

  const proposal = await withUploadedFileCleanup(uploadedObjectPaths, () =>
    prisma.proposals.create({
      data: {
        title: input.title,
        faculty: input.faculty,
        skema: input.skema,
        sumber_pendanaan: input.sumber_pendanaan,
        funding_request_amount: input.funding_request_amount,
        sumber_data_penelitian: input.sumber_data_penelitian,
        detail_sumber_penelitian: input.detail_sumber_penelitian,
        tujuan_penelitian: input.tujuan_penelitian,
        metode_penelitian: input.metode_penelitian,
        abstrak: input.abstrak,
        instansi: input.instansi,
        dosen_terlibat: input.dosen_terlibat,
        nidn_dosen_terlibat: input.nidn_dosen_terlibat,
        nama_anggota: input.nama_anggota,
        nim_anggota: input.nim_anggota,
        nama_ketua: input.nama_ketua?.trim() ? input.nama_ketua.trim() : null,
        nidn_ketua: input.nidn_ketua?.trim() ? input.nidn_ketua.trim() : null,
        status,
        lead_researcher_id: userId,
        proposal_file_path: proposalFilePath,
        rab_file_path: rabFilePath,
        submitted_at: isDraft ? null : new Date(),
      },
    }),
  );

  return {
    message: isDraft ? "Draf berhasil disimpan." : "Proposal berhasil dikirim.",
    data: proposal,
  };
};

export const getAllProposals = async ({
  page,
  search,
  skema,
  tahun,
  status,
  blind,
}: {
  page: number;
  search?: string;
  skema?: string;
  tahun?: number;
  status?: ProposalStatus;
  blind?: boolean;
}) => {
  const skip = (page - 1) * PROPOSALS_PER_PAGE;
  const skemaSearchFromSearch = await normalizeSkemaSearch(search);
  const skemaFilterNormalized = await normalizeSkemaSearch(skema);

  const andFilters: Prisma.proposalsWhereInput[] = [];

  if (status) {
    andFilters.push({ status });
  }

  if (skemaFilterNormalized) {
    andFilters.push({ skema: skemaFilterNormalized });
  }

  if (tahun) {
    const startDate = new Date(`${tahun}-01-01T00:00:00.000Z`);
    const endDate = new Date(`${tahun + 1}-01-01T00:00:00.000Z`);
    andFilters.push({
      created_at: {
        gte: startDate,
        lt: endDate,
      },
    });
  }

  const orFilters: Prisma.proposalsWhereInput[] = [];
  if (search) {
    // Buta identitas: pencarian reviewer internal dibatasi ke judul/skema —
    // mencari pada field tersembunyi (nama/NIDN/fakultas) tetap membocorkan
    // keberadaan identitas lewat hasil pencarian.
    orFilters.push(
      {
        title: {
          contains: search,
          mode: "insensitive",
        },
      },
      ...(blind
        ? []
        : ([
            {
              faculty: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              nama_ketua: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              nidn_ketua: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              user: {
                is: {
                  name: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },
            {
              user: {
                is: {
                  nidn_nip: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },
          ] satisfies Prisma.proposalsWhereInput[])),
    );

    if (skemaSearchFromSearch) {
      orFilters.push({ skema: skemaSearchFromSearch });
    }
  }

  if (orFilters.length > 0) {
    andFilters.push({ OR: orFilters });
  }

  const whereClause: Prisma.proposalsWhereInput =
    andFilters.length > 0 ? { AND: andFilters } : {};

  const [totalData, rawData] = await prisma.$transaction([
    prisma.proposals.count({ where: whereClause }),
    prisma.proposals.findMany({
      where: whereClause,
      select: {
        id: true,
        title: true,
        lead_researcher_id: true,
        faculty: true,
        funding_request_amount: true,
        status: true,
        admin_side: true,
        review_side: true,
        skema: true,
        sumber_pendanaan: true,
        sumber_data_penelitian: true,
        detail_sumber_penelitian: true,
        tujuan_penelitian: true,
        metode_penelitian: true,
        abstrak: true,
        instansi: true,
        nama_ketua: true,
        nidn_ketua: true,
        proposal_file_path: true,
        rab_file_path: true,
        submitted_at: true,
        created_at: true,
        updated_at: true,
        user: {
          select: {
            name: true,
            nidn_nip: true,
          },
        },
        // Ringkasan review terbaru — untuk tooltip & popup di daftar proposal
        reviews: {
          select: {
            id: true,
            status: true,
            total_score: true,
            decision: true,
            rekomendasi_akhir: true,
            kekuatan_proposal: true,
            kelemahan_proposal: true,
            notes: true,
            created_at: true,
            reviewer: {
              select: { name: true },
            },
          },
          orderBy: { created_at: "desc" },
          take: 1,
        },
        // Status klaim verifikasi administrasi (pool bersama)
        admin_verifier_id: true,
        admin_claimed_at: true,
        admin_verifier: {
          select: { id: true, name: true },
        },
        // Penugasan reviewer (plotting) — nama reviewer hasil auto/manual
        // supaya FE bisa menampilkan siapa reviewer pada tiap proposal.
        reviewers: {
          orderBy: { created_at: "desc" },
          take: 1,
          select: {
            created_at: true,
            reviewer: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: { created_at: "desc" },
      skip,
      take: PROPOSALS_PER_PAGE,
    }),
  ]);

  const data = rawData.map(({ reviewers, ...proposal }) => ({
    ...(blind ? maskProposalForBlind(proposal) : proposal),
    assigned_reviewer: reviewers[0]
      ? {
          name: reviewers[0].reviewer.name,
          assigned_at: reviewers[0].created_at,
        }
      : null,
  }));

  return {
    data,
    meta: {
      totalData,
      totalPages: Math.max(1, Math.ceil(totalData / PROPOSALS_PER_PAGE)),
      currentPage: page,
      limit: PROPOSALS_PER_PAGE,
    },
  };
};

export const getAssignedProposalsForReviewer = async ({
  reviewerId,
  page,
  search,
  status,
  blind,
}: {
  reviewerId: number;
  page: number;
  search?: string;
  status?: ProposalStatus;
  blind?: boolean;
}) => {
  const skip = (page - 1) * PROPOSALS_PER_PAGE;
  const skemaSearch = await normalizeSkemaSearch(search);

  const orFilters: Prisma.proposalsWhereInput[] = [];
  if (search) {
    // Buta identitas: pencarian reviewer internal dibatasi ke judul/skema —
    // mencari pada field tersembunyi (nama/NIDN/fakultas) tetap membocorkan
    // keberadaan identitas lewat hasil pencarian.
    orFilters.push(
      {
        title: {
          contains: search,
          mode: "insensitive",
        },
      },
      ...(blind
        ? []
        : ([
            {
              faculty: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              nama_ketua: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              nidn_ketua: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              user: {
                is: {
                  name: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },
            {
              user: {
                is: {
                  nidn_nip: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },
          ] satisfies Prisma.proposalsWhereInput[])),
    );
  }

  if (skemaSearch) {
    orFilters.push({ skema: skemaSearch });
  }

  // Review paralel: default tanpa filter status = semua proposal yang
  // menunggu reviewer (sisi review PENDING/REVISION, non-terminal) —
  // mencakup proposal yang masih berjalan di sisi administrasi. Filter
  // status eksplisit tetap dihormati (FE mengirimnya untuk tab tertentu).
  const statusWhere: Prisma.proposalsWhereInput = status
    ? { status }
    : {
        review_side: { in: [ReviewSide.PENDING, ReviewSide.REVISION] },
        status: {
          notIn: [
            ProposalStatus.DRAFT,
            ProposalStatus.ACCEPTED,
            ProposalStatus.REJECTED,
          ],
        },
      };

  const whereClause: Prisma.proposalsWhereInput = {
    AND: [
      statusWhere,
      {
        reviewers: {
          some: {
            reviewer_id: reviewerId,
          },
        },
      },
      ...(orFilters.length > 0 ? [{ OR: orFilters }] : []),
    ],
  };

  const [totalData, rawData] = await prisma.$transaction([
    prisma.proposals.count({ where: whereClause }),
    prisma.proposals.findMany({
      where: whereClause,
      select: {
        id: true,
        title: true,
        lead_researcher_id: true,
        faculty: true,
        funding_request_amount: true,
        status: true,
        admin_side: true,
        review_side: true,
        skema: true,
        sumber_pendanaan: true,
        sumber_data_penelitian: true,
        detail_sumber_penelitian: true,
        tujuan_penelitian: true,
        metode_penelitian: true,
        abstrak: true,
        instansi: true,
        nama_ketua: true,
        nidn_ketua: true,
        proposal_file_path: true,
        rab_file_path: true,
        submitted_at: true,
        created_at: true,
        updated_at: true,
        user: {
          select: {
            name: true,
            nidn_nip: true,
          },
        },
        reviewers: {
          where: {
            reviewer_id: reviewerId,
          },
          select: {
            created_at: true,
          },
          take: 1,
        },
      },
      orderBy: { created_at: "desc" },
      skip,
      take: PROPOSALS_PER_PAGE,
    }),
  ]);

  const data = rawData.map(({ reviewers, ...proposal }) => ({
    ...(blind ? maskProposalForBlind(proposal) : proposal),
    assigned_at: reviewers[0]?.created_at ?? null,
  }));

  return {
    data,
    meta: {
      totalData,
      totalPages: Math.max(1, Math.ceil(totalData / PROPOSALS_PER_PAGE)),
      currentPage: page,
      limit: PROPOSALS_PER_PAGE,
    },
  };
};

export const getMyProposals = async ({
  userId,
  page,
  search,
  status,
}: {
  userId: number;
  page: number;
  search?: string;
  status?: ProposalStatus;
}) => {
  const skip = (page - 1) * PROPOSALS_PER_PAGE;
  const skemaSearch = await normalizeSkemaSearch(search);

  const orFilters: Prisma.proposalsWhereInput[] = [];
  if (search) {
    orFilters.push(
      {
        title: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        faculty: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        nama_ketua: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        nidn_ketua: {
          contains: search,
          mode: "insensitive",
        },
      },
    );
  }

  if (skemaSearch) {
    orFilters.push({ skema: skemaSearch });
  }

  const whereClause: Prisma.proposalsWhereInput = {
    lead_researcher_id: userId,
    ...(status ? { status } : {}),
    ...(orFilters.length > 0 ? { OR: orFilters } : {}),
  };

  const [totalData, data] = await prisma.$transaction([
    prisma.proposals.count({ where: whereClause }),
    prisma.proposals.findMany({
      where: whereClause,
      select: {
        id: true,
        title: true,
        lead_researcher_id: true,
        faculty: true,
        funding_request_amount: true,
        status: true,
        admin_side: true,
        review_side: true,
        skema: true,
        sumber_pendanaan: true,
        sumber_data_penelitian: true,
        detail_sumber_penelitian: true,
        tujuan_penelitian: true,
        metode_penelitian: true,
        abstrak: true,
        instansi: true,
        nama_ketua: true,
        nidn_ketua: true,
        proposal_file_path: true,
        rab_file_path: true,
        submitted_at: true,
        created_at: true,
        updated_at: true,
        user: {
          select: {
            name: true,
            nidn_nip: true,
          },
        },
      },
      orderBy: { created_at: "desc" },
      skip,
      take: PROPOSALS_PER_PAGE,
    }),
  ]);

  return {
    data,
    meta: {
      totalData,
      totalPages: Math.max(1, Math.ceil(totalData / PROPOSALS_PER_PAGE)),
      currentPage: page,
      limit: PROPOSALS_PER_PAGE,
    },
  };
};

export const getProposalById = async (
  proposalId: number,
  options?: { blind?: boolean },
) => {
  const proposal = await prisma.proposals.findUnique({
    where: { id: proposalId },
    select: {
      id: true,
      title: true,
      lead_researcher_id: true,
      faculty: true,
      funding_request_amount: true,
      status: true,
      admin_side: true,
      review_side: true,
      skema: true,
      sumber_pendanaan: true,
      sumber_data_penelitian: true,
      detail_sumber_penelitian: true,
      tujuan_penelitian: true,
      metode_penelitian: true,
      abstrak: true,
      instansi: true,
      dosen_terlibat: true,
      nidn_dosen_terlibat: true,
      nama_anggota: true,
      nim_anggota: true,
      nama_ketua: true,
      nidn_ketua: true,
      proposal_file_path: true,
      rab_file_path: true,
      submitted_at: true,
      created_at: true,
      updated_at: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          nidn_nip: true,
        },
      },
      // === TAMBAHAN BARU: Ambil hasil review beserta catatan revisinya ===
      // Catatan: Jika tulisan "proposalReviews" error/merah di kodemu,
      // coba ganti huruf P depannya menjadi kapital ("ProposalReviews") sesuai nama relasi di schema.prisma kamu.
      reviews: {
        select: {
          id: true,
          status: true,
          decision: true,
          total_score: true,
          score_perumusan: true,
          score_tinjauan: true,
          score_metode: true,
          score_anggaran: true,
          score_luaran: true,
          kekuatan_proposal: true,
          kelemahan_proposal: true,
          rekomendasi_akhir: true,
          notes: true,
          // Catatan revisi per aspek — untuk popup catatan perbaikan (dosen)
          catatan_perumusan: true,
          catatan_tinjauan: true,
          catatan_metode: true,
          catatan_anggaran: true,
          catatan_luaran: true,
          revision_deadline: true,
          created_at: true,
          reviewer: {
            select: { name: true },
          },
        },
        orderBy: { created_at: "desc" }, // Ambil revisi yang paling baru di urutan teratas
      },
      // Verifikasi administrasi: klaim aktif + riwayat keputusan
      admin_verifier_id: true,
      admin_claimed_at: true,
      admin_verifier: {
        select: { id: true, name: true },
      },
      adminVerifications: {
        orderBy: { created_at: "desc" },
        select: {
          id: true,
          decision: true,
          catatan: true,
          checklist: true,
          created_at: true,
          verifier: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!proposal) {
    throw new HttpError("Proposal tidak ditemukan.", 404);
  }

  // Buta identitas: reviewer internal hanya melihat dokumen & metadata
  // ilmiah — identitas dosen/mahasiswa/fakultas disembunyikan.
  return options?.blind ? maskProposalForBlind(proposal) : proposal;
};

export const editProposal = async (
  proposalId: number,
  userId: number,
  input: EditProposalInput,
  files: ProposalFiles | undefined,
) => {
  const existingProposal = await prisma.proposals.findUnique({
    where: { id: proposalId },
  });

  if (!existingProposal) {
    throw new HttpError("Proposal tidak ditemukan.", 404);
  }

  if (existingProposal.lead_researcher_id !== userId) {
    throw new HttpError(
      "Anda tidak memiliki izin untuk mengedit proposal ini.",
      403,
    );
  }

  // === PERUBAHAN 1: Izinkan edit untuk DRAFT dan REVISION ===
  if (
    existingProposal.status !== ProposalStatus.DRAFT &&
    existingProposal.status !== ProposalStatus.REVISION &&
    existingProposal.status !== ProposalStatus.ADMIN_REVISION
  ) {
    throw new HttpError(
      "Hanya proposal berstatus DRAFT, REVISION, atau ADMIN_REVISION yang dapat diedit.",
      400,
    );
  }

  // === PERUBAHAN 2: Perbaiki logika penentuan status ===
  // Jika input.is_draft bernilai true (hanya simpan/edit, tidak submit),
  // maka statusnya tetap menggunakan status yang sekarang (DRAFT atau REVISION).
  // Jika bernilai false (tombol submit ditekan), ubah menjadi SUBMITTED.
  const isDraft = input.is_draft ?? true;
  const newStatus = isDraft
    ? existingProposal.status
    : ProposalStatus.SUBMITTED;

  // === Validasi anti-double untuk edit: gabungkan existing + input agar partial update tetap ke-detect ===
  {
    const eff = {
      dosen_terlibat: input.dosen_terlibat !== undefined ? input.dosen_terlibat : (existingProposal as unknown as Record<string, string | null>).dosen_terlibat ?? undefined,
      nidn_dosen_terlibat: input.nidn_dosen_terlibat !== undefined ? input.nidn_dosen_terlibat : (existingProposal as unknown as Record<string, string | null>).nidn_dosen_terlibat ?? undefined,
      nama_ketua: input.nama_ketua !== undefined ? input.nama_ketua : (existingProposal as unknown as Record<string, string | null>).nama_ketua ?? undefined,
      nidn_ketua: input.nidn_ketua !== undefined ? input.nidn_ketua : (existingProposal as unknown as Record<string, string | null>).nidn_ketua ?? undefined,
      nama_anggota: input.nama_anggota !== undefined ? input.nama_anggota : (existingProposal as unknown as Record<string, string | null>).nama_anggota ?? undefined,
      nim_anggota: input.nim_anggota !== undefined ? input.nim_anggota : (existingProposal as unknown as Record<string, string | null>).nim_anggota ?? undefined,
    } as Record<string, string | undefined>;
    const split = (v?: string) => (v ? v.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean) : []);
    const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
    const normId = (s: string) => s.trim().toLowerCase();
    const dosenNames = split(eff.dosen_terlibat);
    const nidnDosens = split(eff.nidn_dosen_terlibat);
    // Opsi A: 5 dosen + 5 mahasiswa terpisah (ketua tidak hitung)
    const MAX_DOSEN = 5;
    const MAX_MHS = 5;
    if (dosenNames.length > MAX_DOSEN) throw new HttpError(`Maksimal ${MAX_DOSEN} dosen terlibat. Saat ini ${dosenNames.length}.`, 400);
    if (nidnDosens.length > MAX_DOSEN) throw new HttpError(`Maksimal ${MAX_DOSEN} NIDN dosen. Saat ini ${nidnDosens.length}.`, 400);
    if (dosenNames.length > 0 && nidnDosens.length > 0 && dosenNames.length !== nidnDosens.length) throw new HttpError(`Jumlah NIDN (${nidnDosens.length}) harus sama dengan jumlah nama dosen (${dosenNames.length}).`, 400);
    // duplikat dalam dosen anggota
    {
      const seen = new Set<string>();
      for (const raw of dosenNames) { const n = norm(raw); if (seen.has(n)) throw new HttpError(`Nama dosen "${raw.trim()}" duplikat di daftar anggota. Tiap dosen hanya boleh 1 kali.`, 400); seen.add(n); }
    }
    {
      const seen = new Set<string>();
      for (const raw of nidnDosens) { const n = normId(raw); if (!n) continue; if (seen.has(n)) throw new HttpError(`NIDN "${raw.trim()}" duplikat di daftar anggota.`, 400); seen.add(n); }
    }
    const ketuaNama = eff.nama_ketua?.trim();
    if (ketuaNama && dosenNames.some((x) => norm(x) === norm(ketuaNama))) throw new HttpError(`Ketua peneliti "${ketuaNama}" sudah ada di daftar anggota dosen. Tidak boleh double.`, 400);
    const ketuaNidn = eff.nidn_ketua?.trim();
    if (ketuaNidn && nidnDosens.some((x) => normId(x) === normId(ketuaNidn))) throw new HttpError(`NIDN ketua "${ketuaNidn}" sudah ada di daftar anggota.`, 400);
    const mhsNames = split(eff.nama_anggota);
    const nims = split(eff.nim_anggota);
    if (mhsNames.length > MAX_MHS) throw new HttpError(`Maksimal ${MAX_MHS} mahasiswa terlibat. Saat ini ${mhsNames.length}.`, 400);
    if (nims.length > MAX_MHS) throw new HttpError(`Maksimal ${MAX_MHS} NIM mahasiswa. Saat ini ${nims.length}.`, 400);
    if (mhsNames.length > 0 && nims.length > 0 && mhsNames.length !== nims.length) throw new HttpError(`Jumlah NIM (${nims.length}) harus sama dengan jumlah nama mahasiswa (${mhsNames.length}).`, 400);
    {
      const seen = new Set<string>();
      for (const raw of mhsNames) { const n = norm(raw); if (seen.has(n)) throw new HttpError(`Nama anggota "${raw.trim()}" duplikat.`, 400); seen.add(n); }
    }
    {
      const seen = new Set<string>();
      for (const raw of nims) { const n = normId(raw); if (!n) continue; if (seen.has(n)) throw new HttpError(`NIM "${raw.trim()}" duplikat.`, 400); seen.add(n); }
    }
  }

  // Jika submit (bukan draft), pastikan file tersedia — dicek SEBELUM upload
  // supaya validasi yang gagal tidak meninggalkan file orphan di storage.
  if (!isDraft) {
    const willHaveProposalFile =
      Boolean(files?.proposal_file?.[0]) ||
      Boolean(existingProposal.proposal_file_path);
    const willHaveRabFile =
      Boolean(files?.rab_file?.[0]) ||
      Boolean(existingProposal.rab_file_path);
    if (!willHaveProposalFile || !willHaveRabFile) {
      throw new HttpError(
        "File Proposal dan RAB wajib diunggah untuk melakukan Submit.",
        400,
      );
    }
  }

  const {
    proposalFilePath,
    rabFilePath,
    uploadedObjectPaths,
  } = await uploadProposalFiles(files, userId);

  const updatedProposal = await withUploadedFileCleanup(
    uploadedObjectPaths,
    () =>
      prisma.proposals.update({
        where: { id: proposalId },
        data: {
          ...(input.title !== undefined && { title: input.title }),
          ...(input.faculty !== undefined && { faculty: input.faculty }),
          ...(input.skema !== undefined && { skema: input.skema }),
          ...(input.funding_request_amount !== undefined && {
            funding_request_amount: input.funding_request_amount,
          }),
          ...(input.sumber_data_penelitian !== undefined && {
            sumber_data_penelitian: input.sumber_data_penelitian,
          }),
          ...(input.detail_sumber_penelitian !== undefined && {
            detail_sumber_penelitian: input.detail_sumber_penelitian,
          }),
          ...(input.tujuan_penelitian !== undefined && {
            tujuan_penelitian: input.tujuan_penelitian,
          }),
          ...(input.metode_penelitian !== undefined && {
            metode_penelitian: input.metode_penelitian,
          }),
          ...(input.abstrak !== undefined && { abstrak: input.abstrak }),
          ...(input.nama_ketua !== undefined && {
            nama_ketua: input.nama_ketua?.trim()
              ? input.nama_ketua.trim()
              : null,
          }),
          ...(input.nidn_ketua !== undefined && {
            nidn_ketua: input.nidn_ketua?.trim() ? input.nidn_ketua.trim() : null,
          }),
          ...(input.sumber_pendanaan !== undefined && {
            sumber_pendanaan: input.sumber_pendanaan,
          }),
          ...(input.instansi !== undefined && { instansi: input.instansi }),
          status: newStatus,
          proposal_file_path:
            proposalFilePath || existingProposal.proposal_file_path,
          rab_file_path: rabFilePath || existingProposal.rab_file_path,
          submitted_at: !isDraft ? new Date() : existingProposal.submitted_at,
        },
      }),
  );

  return {
    message: isDraft
      ? "Proposal berhasil diperbarui."
      : "Proposal berhasil diperbarui dan dikirim ulang.",
    data: {
      ...updatedProposal,
      file_info: {
        proposal_file: {
          previous_path: existingProposal.proposal_file_path,
          previous_name: extractFileName(
            existingProposal.proposal_file_path || "",
          ),
          current_path: updatedProposal.proposal_file_path,
          current_name: extractFileName(
            updatedProposal.proposal_file_path || "",
          ),
          replaced: Boolean(proposalFilePath),
        },
        rab_file: {
          previous_path: existingProposal.rab_file_path,
          previous_name: extractFileName(existingProposal.rab_file_path || ""),
          current_path: updatedProposal.rab_file_path,
          current_name: extractFileName(updatedProposal.rab_file_path || ""),
          replaced: Boolean(rabFilePath),
        },
      },
    },
  };
};

export const deleteProposal = async (proposalId: number, userId: number) => {
  const existingProposal = await prisma.proposals.findUnique({
    where: { id: proposalId },
  });

  if (!existingProposal) {
    throw new HttpError("Proposal tidak ditemukan.", 404);
  }

  if (existingProposal.lead_researcher_id !== userId) {
    throw new HttpError(
      "Anda tidak memiliki izin untuk menghapus proposal ini.",
      403,
    );
  }

  if (existingProposal.status !== ProposalStatus.DRAFT) {
    throw new HttpError(
      "Hanya proposal dengan status DRAFT yang dapat dihapus.",
      400,
    );
  }

  await prisma.proposals.delete({
    where: { id: proposalId },
  });

  return {
    message: "Proposal berhasil dihapus.",
  };
};

// =============================================
// Submit Proposal (Dosen)
// DRAFT → SUBMITTED, REVISION → SUBMITTED
// =============================================
export const submitProposal = async (proposalId: number, userId: number) => {
  const proposal = await prisma.proposals.findUnique({
    where: { id: proposalId },
  });

  if (!proposal) {
    throw new HttpError("Proposal tidak ditemukan.", 404);
  }

  if (proposal.lead_researcher_id !== userId) {
    throw new HttpError(
      "Anda tidak memiliki izin untuk mengirim proposal ini.",
      403,
    );
  }

  if (
    proposal.status !== ProposalStatus.DRAFT &&
    proposal.status !== ProposalStatus.REVISION &&
    proposal.status !== ProposalStatus.ADMIN_REVISION
  ) {
    throw new HttpError(
      "Hanya proposal berstatus DRAFT, REVISION, atau ADMIN_REVISION yang dapat disubmit.",
      400,
    );
  }

  // File wajib ada saat submit
  if (!proposal.proposal_file_path || !proposal.rab_file_path) {
    throw new HttpError(
      "File Proposal dan RAB wajib diunggah sebelum melakukan Submit.",
      400,
    );
  }

  // Ke-4 field naratif wajib terisi sebelum submit final
  const fieldKurang: string[] = [];
  if (!proposal.detail_sumber_penelitian?.trim())
    fieldKurang.push("Detail Sumber Data Penelitian");
  if (!proposal.tujuan_penelitian?.trim()) fieldKurang.push("Tujuan Penelitian");
  if (!proposal.metode_penelitian?.trim()) fieldKurang.push("Metode Penelitian");
  if (!proposal.abstrak?.trim()) fieldKurang.push("Abstrak");
  if (fieldKurang.length > 0) {
    throw new HttpError(
      `Lengkapi isian berikut sebelum submit: ${fieldKurang.join(", ")}.`,
      400,
    );
  }

  // Review paralel: resubmit mengkonsumsi keputusan yang MENUNGGU dosen —
  // admin_side NEEDS_RESUBMIT → PENDING (verifikator memeriksa ulang) dan
  // review_side REVISION → PENDING (reviewer menilai ulang). Sisi yang sudah
  // final (admin LOLOS / reviewer APPROVED) TIDAK disentuh — keputusannya
  // bertahan, sesuai aturan simetris.
  const adminSideBaru =
    proposal.admin_side === AdminSide.NEEDS_RESUBMIT
      ? AdminSide.PENDING
      : proposal.admin_side;
  const reviewSideBaru =
    proposal.review_side === ReviewSide.REVISION
      ? ReviewSide.PENDING
      : proposal.review_side;

  const sudahTerplot = await prisma.proposalReviewers.findFirst({
    where: { proposal_id: proposalId },
    select: { id: true },
  });

  const updatedProposal = await prisma.proposals.update({
    where: { id: proposalId },
    data: {
      status: resolveProposalStatus({
        adminSide: adminSideBaru,
        reviewSide: reviewSideBaru,
        hasReviewer: Boolean(sudahTerplot),
      }),
      admin_side: adminSideBaru,
      review_side: reviewSideBaru,
      submitted_at: new Date(),
    },
  });

  return {
    message: "Proposal berhasil disubmit.",
    data: updatedProposal,
  };
};

// =============================================
// Update Status Proposal (Admin & Reviewer)
// Transisi berdasarkan role pengguna
// =============================================
const ROLE_STATUS_TRANSITIONS: Record<
  string,
  Partial<Record<ProposalStatus, ProposalStatus[]>>
> = {
  KETUA_LPPM: {
    // SUBMITTED dipindah ke endpoint verifikasi administrasi (override Ketua),
    // agar setiap keputusan menyimpan checklist + jejak verifikator.
    // Keputusan akhir: hanya Ketua LPPM yang menentukan Diterima/Tolak
    // setelah reviewer memberi rekomendasi (status REVIEW_DONE).
    [ProposalStatus.REVIEW_DONE]: [
      ProposalStatus.ACCEPTED,
      ProposalStatus.REJECTED,
    ],
  },
  // STAFF_LPPM TIDAK lagi boleh memutuskan verifikasi administratif:
  // keputusan itu wajib lewat endpoint /proposals/:id/admin-verification
  // supaya checklist & riwayatnya tercatat. Plotting reviewer tetap milik staff.
  STAFF_LPPM: {},
  // Reviewer TIDAK punya transisi status manual: status kini agregat turunan
  // dari dua sisi keputusan (resolveProposalStatus). Keputusan reviewer hanya
  // lewat endpoint evaluate — menimpa status secara manual akan melanggar
  // invarian sisi (mis. menyetel REVIEW_DONE tanpa keputusan administrasi).
  REVIEWER: {},
  REVIEWER_EKSTERNAL: {},
};

export const updateProposalStatus = async (
  proposalId: number,
  userId: number,
  userRole: string,
  input: UpdateProposalStatusInput,
) => {
  const proposal = await prisma.proposals.findUnique({
    where: { id: proposalId },
  });

  if (!proposal) {
    throw new HttpError("Proposal tidak ditemukan.", 404);
  }

  const currentStatus = proposal.status;
  const newStatus = input.status as ProposalStatus;

  // Validasi transisi berdasarkan role
  const roleTransitions = ROLE_STATUS_TRANSITIONS[userRole];
  if (!roleTransitions) {
    throw new HttpError(
      "Role Anda tidak memiliki izin untuk mengubah status proposal.",
      403,
    );
  }

  const allowedStatuses = roleTransitions[currentStatus];
  if (!allowedStatuses || !allowedStatuses.includes(newStatus)) {
    throw new HttpError(
      `Tidak dapat mengubah status dari ${currentStatus} ke ${newStatus} dengan role ${userRole}.`,
      400,
    );
  }

  // Buat pesan notifikasi terlebih dahulu (sebelum transaksi)
  let notifTitle: string;
  let notifMessage: string;

  switch (newStatus) {
    case ProposalStatus.ADMIN_VERIFIED:
      notifTitle = "Proposal Terverifikasi";
      notifMessage = `Proposal "${proposal.title}" telah diverifikasi oleh Ketua LPPM dan siap untuk ditinjau oleh Reviewer.`;
      break;
    case ProposalStatus.UNDER_REVIEW:
      notifTitle = "Proposal Sedang Ditinjau";
      notifMessage = `Proposal "${proposal.title}" sedang dalam proses peninjauan oleh Reviewer.`;
      break;
    case ProposalStatus.REVISION:
      notifTitle = "Proposal Perlu Revisi";
      notifMessage = `Proposal "${proposal.title}" memerlukan revisi dari Reviewer.${input.notes ? ` Catatan Reviewer: ${input.notes}` : ""}`;
      break;
    case ProposalStatus.ACCEPTED:
      notifTitle = "Proposal Diterima 🎉";
      notifMessage = `Selamat! Proposal "${proposal.title}" telah diterima dan disetujui. Proyek pengabdian Anda telah dibuat secara otomatis.`;
      break;
    case ProposalStatus.REJECTED:
      notifTitle = "Proposal Ditolak";
      notifMessage = `Mohon maaf, proposal "${proposal.title}" tidak dapat diterima.${input.notes ? ` Catatan: ${input.notes}` : ""}`;
      break;
    default:
      notifTitle = "Update Status Proposal";
      notifMessage = `Status proposal "${proposal.title}" telah diubah menjadi ${newStatus}.`;
  }

  // Jalankan semua operasi DB secara atomik dalam satu transaksi
  const result = await prisma.$transaction(async (tx) => {
    // 1. Update status proposal
    const updatedProposal = await tx.proposals.update({
      where: { id: proposalId },
      data: { status: newStatus },
    });

    // 2. Simpan riwayat review — HANYA untuk aksi reviewer.
    // Keputusan admin (verifikasi administratif, keputusan akhir ACCEPTED/REJECTED)
    // tidak boleh menulis baris ProposalReviews: baris itu berisi nama admin sebagai
    // "reviewer" dan akan menimpa tab "Catatan Reviewer" (latestReview).
    if (userRole === ROLES.REVIEWER || userRole === ROLES.REVIEWER_EKSTERNAL) {
      await tx.proposalReviews.create({
        data: {
          proposal_id: proposalId,
          reviewer_id: userId,
          status: newStatus,
          notes: input.notes ?? "",
        },
      });
    }

    // 3. Simpan notifikasi untuk Dosen (lead researcher)
    await tx.notifications.create({
      data: {
        user_id: proposal.lead_researcher_id,
        title: notifTitle,
        message: notifMessage,
      },
    });

    // 4. Jika proposal ACCEPTED, otomatis buat PengabdianProject + Milestones default,
    //    dan langsung setujui anggarannya (pencairan dilempar ke keuangan — satu kali approve saja)
    if (newStatus === ProposalStatus.ACCEPTED) {
      // Penyetujuan anggaran otomatis: hanya bila belum pernah disetujui/ dicairkan
      // (jangan menimpa status yang sudah TERCAIRKAN/DITOLAK)
      const approveFunding = {
        disbursement_status: StatusPencairanDana.DISETUJUI,
        disbursement_approved_at: new Date(),
        disbursement_approved_by: userId,
      };

      // Pastikan proyek belum pernah dibuat sebelumnya (idempotent guard)
      const existingProject = await tx.pengabdianProjects.findUnique({
        where: { proposal_id: proposalId },
      });

      if (!existingProject) {
        // 4a. Buat record PengabdianProject (lengkap dengan project_code + anggaran disetujui)
        const newProject = await tx.pengabdianProjects.create({
          data: {
            proposal_id: proposalId,
            title: proposal.title,
            status: PengabdianStatus.PENDING,
            project_code: buildProjectCode(proposalId),
            ...approveFunding,
          },
        });

        // 4b. Buat 4 milestone default sesuai spesifikasi
        await tx.pengabdianMilestones.createMany({
          data: [
            {
              project_id: newProject.id,
              sequence: 1,
              title: "Tanda Tangan Kontrak",
              target_percentage: 0,
              status: "PENDING",
            },
            {
              project_id: newProject.id,
              sequence: 2,
              title: "Laporan Kemajuan 1",
              target_percentage: 30,
              status: "PENDING",
            },
            {
              project_id: newProject.id,
              sequence: 3,
              title: "Laporan Kemajuan 2",
              target_percentage: 70,
              status: "PENDING",
            },
            {
              project_id: newProject.id,
              sequence: 4,
              title: "Laporan Akhir",
              target_percentage: 100,
              status: "PENDING",
            },
          ],
        });
      } else if (
        existingProject.disbursement_status ===
        StatusPencairanDana.MENUNGGU_PERSETUJUAN
      ) {
        // 4c. Proyek sudah ada tapi anggarannya belum disetujui (data lama /
        //     ACC ulang) — langsung setujui agar bisa segera dicairkan keuangan
        await tx.pengabdianProjects.update({
          where: { id: existingProject.id },
          data: approveFunding,
        });
      }
    }

    return updatedProposal;
  });

  return {
    message: `Status proposal berhasil diubah dari ${currentStatus} ke ${newStatus}.${newStatus === ProposalStatus.ACCEPTED ? " Proyek pengabdian dan milestone default telah dibuat secara otomatis, anggaran langsung disetujui dan siap dicairkan oleh Keuangan." : ""}`,
    data: result,
  };
};

// =============================================
// Plotting reviewer — otomatis (bulk) & manual
// =============================================

type ReviewerCandidateRow = {
  id: number;
  name: string;
  faculty: string | null;
  /** Fakultas reviewer sama dengan fakultas proposal (kandidat utama auto). */
  is_sebidang: boolean;
  /** Jumlah proposal yang sedang/melewati direview reviewer ini. */
  beban: number;
  /** false = ditampilkan tapi tidak bisa dipilih (konflik kepentingan). */
  eligible: boolean;
  alasan: string[];
};

/** Blob nama anggota tim untuk cek konflik kepentingan (case-insensitive). */
const buildTeamNameBlob = (proposal: {
  dosen_terlibat?: string | null;
  nama_anggota?: string | null;
}): string =>
  `${proposal.dosen_terlibat ?? ""}\n${proposal.nama_anggota ?? ""}`.toLowerCase();

/**
 * Normalisasi nama fakultas untuk pencocokan sebidang.
 * Data tidak konsisten di lapangan: `proposal.faculty` ada yang "Teknik"
 * dan ada yang "Fakultas Teknik", sementara tabel master Fakultas selalu
 * ber-prefix "Fakultas ". Tanpa normalisasi ini, plotting otomatis untuk
 * proposal "Teknik" tidak menemukan reviewer sebidang sama sekali.
 */
const normalizeFacultyNama = (value: string | null | undefined): string =>
  (value ?? "")
    .trim()
    .replace(/^fakultas\s+/i, "")
    .replace(/\s+/g, " ")
    .toUpperCase();

const isConflictOfInterest = (teamBlob: string, reviewerName: string): boolean =>
  teamBlob.includes(reviewerName.toLowerCase());

/**
 * Daftar kandidat reviewer untuk SATU proposal — dipakai FE untuk
 * pemilihan reviewer manual (plotting manual).
 *
 * Aturan (konsisten dengan auto):
 * - Kandidat: user aktif dengan role REVIEWER / REVIEWER_EKSTERNAL.
 * - Konflik kepentingan (ketua peneliti / anggota tim) → eligible=false
 *   tetapi tetap ditampilkan agar admin tahu alasannya.
 * - Lintas fakultas DIIZINKAN (is_sebidang=false) — admin boleh memilih
 *   ahli lintas bidang; urutkan sebidang dulu, lalu beban paling ringan.
 * - Untuk proposal yang SUDAH terplot, daftar tetap dikembalikan agar
 *   FE dapat alur ubah penugasan (reassign).
 */
export const getReviewerCandidatesService = async (proposalId: number) => {
  const proposal = await prisma.proposals.findUnique({
    where: { id: proposalId },
    select: {
      id: true,
      title: true,
      faculty: true,
      status: true,
      lead_researcher_id: true,
      dosen_terlibat: true,
      nama_anggota: true,
    },
  });

  if (!proposal) {
    throw new HttpError("Proposal tidak ditemukan.", 404);
  }

  const candidates = await prisma.users.findMany({
    where: {
      roles: { roles: { in: ["REVIEWER", "REVIEWER_EKSTERNAL"] } },
      is_active: true,
    },
    select: {
      id: true,
      name: true,
      Fakultas: { select: { nama: true } },
      _count: { select: { reviewers: true } },
    },
    orderBy: { name: "asc" },
  });

  const teamBlob = buildTeamNameBlob(proposal);
  const proposalFaculty = normalizeFacultyNama(proposal.faculty);

  const rows: ReviewerCandidateRow[] = candidates.map((reviewer) => {
    const faculty = reviewer.Fakultas?.nama ?? null;
    const alasan: string[] = [];

    if (reviewer.id === proposal.lead_researcher_id) {
      alasan.push("Konflik kepentingan: ketua peneliti pada proposal ini.");
    } else if (isConflictOfInterest(teamBlob, reviewer.name)) {
      alasan.push("Konflik kepentingan: tercatat sebagai anggota tim.");
    }

    return {
      id: reviewer.id,
      name: reviewer.name,
      faculty,
      is_sebidang:
        Boolean(proposal.faculty) &&
        normalizeFacultyNama(faculty) === proposalFaculty,
      beban: reviewer._count.reviewers,
      eligible: alasan.length === 0,
      alasan,
    };
  });

  rows.sort((a, b) => {
    if (a.is_sebidang !== b.is_sebidang) return a.is_sebidang ? -1 : 1;
    if (a.beban !== b.beban) return a.beban - b.beban;
    return a.name.localeCompare(b.name);
  });

  return {
    message: "Berhasil mengambil kandidat reviewer.",
    data: {
      proposal: {
        id: proposal.id,
        title: proposal.title,
        faculty: proposal.faculty,
        status: proposal.status,
      },
      candidates: rows,
    },
  };
};

/**
 * Validasi kandidat VERIFIKATOR ADMINISTRASI untuk plotting terpadu.
 * Aturan sama dengan reviewer: aktif + role REVIEWER_ADMINISTRASI;
 * konflik kepentingan DIBLOKIR (bukan ketua/anggota tim proposal).
 */
const assertAssignableAdminVerifier = async (
  proposal: {
    lead_researcher_id: number;
    dosen_terlibat?: string | null;
    nama_anggota?: string | null;
  },
  verifierId: number,
) => {
  const verifier = await prisma.users.findFirst({
    where: {
      id: verifierId,
      is_active: true,
      roles: { roles: { in: ["REVIEWER_ADMINISTRASI"] } },
    },
    select: { id: true, name: true },
  });

  if (!verifier) {
    throw new HttpError(
      "Verifikator administrasi tidak ditemukan, tidak aktif, atau bukan reviewer administrasi.",
      404,
    );
  }

  const teamBlob = buildTeamNameBlob(proposal);
  if (verifier.id === proposal.lead_researcher_id) {
    throw new HttpError(
      `Konflik kepentingan: "${verifier.name}" adalah ketua peneliti pada proposal ini.`,
      409,
    );
  }
  if (isConflictOfInterest(teamBlob, verifier.name)) {
    throw new HttpError(
      `Konflik kepentingan: "${verifier.name}" tercatat sebagai anggota tim pada proposal ini.`,
      409,
    );
  }

  return verifier;
};

/** Status yang boleh menerima plotting terpadu (gabungan admin + reviewer). */
const PLOTTING_STATUSES: ProposalStatus[] = [
  ProposalStatus.SUBMITTED,
  ProposalStatus.ADMIN_REVISION,
  ProposalStatus.REVISION,
  ProposalStatus.ADMIN_VERIFIED,
];

/**
 * PLOTTING TERPADU — satu transaksi untuk menugaskan reviewer ilmiah
 * DAN/ATAU verifikator administrasi pada satu proposal.
 *
 * - `reviewerId`            : assign reviewer (409 bila sudah terplot).
 * - `adminVerifierId`       : number = tugaskan; null = bersihkan (kembali
 *                             ke antrean klaim bebas); undefined = tidak
 *                             disentuh.
 * - Minimal satu terisi (400).
 * - Berlaku di status SUBMITTED / ADMIN_REVISION / REVISION /
 *   ADMIN_VERIFIED — penugasan bisa dilakukan SEBELUM verifikasi
 *   administrasi selesai (plotting paralel), bahkan saat dosen sedang
 *   mengerjakan revisi ilmiah.
 * - Status diturunkan dari sisi keputusan (resolveProposalStatus): plot
 *   reviewer saat administrasi sudah LOLOS langsung mendorong UNDER_REVIEW
 *   (atau REVIEW_DONE bila review sudah APPROVED). Selain itu status tetap.
 * - Bila hanya verifikator yang dipilih (tanpa reviewer), proposal tetap
 *   di antrean — jatuh ke sistem klaim bebas bila adminVerifierId null.
 */
export const assignReviewerManualService = async (
  proposalId: number,
  reviewerId?: number,
  adminVerifierId?: number | null,
) => {
  if (reviewerId === undefined && adminVerifierId === undefined) {
    throw new HttpError(
      "Pilih minimal satu penugasan: reviewer ilmiah atau verifikator administrasi.",
      400,
    );
  }

  const proposal = await prisma.proposals.findUnique({
    where: { id: proposalId },
    select: {
      id: true,
      title: true,
      status: true,
      admin_side: true,
      review_side: true,
      faculty: true,
      lead_researcher_id: true,
      dosen_terlibat: true,
      nama_anggota: true,
      admin_verifier_id: true,
      admin_claimed_at: true,
    },
  });

  if (!proposal) {
    throw new HttpError("Proposal tidak ditemukan.", 404);
  }

  // Cek "sudah terplot" didahulukan agar pesan error lebih spesifik
  // (pengguna diarahkan ke PUT /proposals/:id/reviewer untuk reassign).
  if (reviewerId !== undefined) {
    const existingAssignment = await prisma.proposalReviewers.findFirst({
      where: { proposal_id: proposalId },
      select: { reviewer_id: true },
    });
    if (existingAssignment) {
      throw new HttpError(
        "Proposal sudah terplot reviewer — gunakan ubah penugasan (PUT /proposals/:id/reviewer) untuk mengganti reviewer.",
        409,
      );
    }
  }

  if (!PLOTTING_STATUSES.includes(proposal.status)) {
    throw new HttpError(
      `Plotting hanya bisa dilakukan untuk proposal berstatus SUBMITTED, ADMIN_REVISION, REVISION, atau ADMIN_VERIFIED. Status saat ini: ${proposal.status}.`,
      409,
    );
  }

  // Validasi reviewer ilmiah (opsional).
  let reviewer: {
    id: number;
    name: string;
    Fakultas: { nama: string } | null;
  } | null = null;
  if (reviewerId !== undefined) {
    reviewer = await prisma.users.findFirst({
      where: {
        id: reviewerId,
        is_active: true,
        roles: { roles: { in: ["REVIEWER", "REVIEWER_EKSTERNAL"] } },
      },
      select: {
        id: true,
        name: true,
        Fakultas: { select: { nama: true } },
      },
    });

    if (!reviewer) {
      throw new HttpError(
        "Reviewer tidak ditemukan, tidak aktif, atau bukan reviewer/reviewer eksternal.",
        404,
      );
    }

    if (reviewer.id === proposal.lead_researcher_id) {
      throw new HttpError(
        `Konflik kepentingan: "${reviewer.name}" adalah ketua peneliti pada proposal ini.`,
        409,
      );
    }
    if (isConflictOfInterest(buildTeamNameBlob(proposal), reviewer.name)) {
      throw new HttpError(
        `Konflik kepentingan: "${reviewer.name}" tercatat sebagai anggota tim pada proposal ini.`,
        409,
      );
    }
  }

  // Validasi verifikator administrasi (opsional).
  let adminVerifier: { id: number; name: string } | null = null;
  if (adminVerifierId !== undefined && adminVerifierId !== null) {
    adminVerifier = await assertAssignableAdminVerifier(
      proposal,
      adminVerifierId,
    );

    // Tidak boleh menarik pekerjaan yang sedang dikerjakan verifikator lain.
    if (
      proposal.admin_claimed_at &&
      proposal.admin_verifier_id &&
      proposal.admin_verifier_id !== adminVerifier.id
    ) {
      throw new HttpError(
        "Proposal sedang dikerjakan verifikator lain — tunggu hingga selesai sebelum mengganti penugasan.",
        409,
      );
    }
  }

  // Review paralel: status diturunkan dari sisi keputusan — plot reviewer
  // saat administrasi sudah LOLOS langsung mendorong UNDER_REVIEW; selainnya
  // status tetap (administrasi masih berjalan / menunggu revisi dosen).
  const statusBaru =
    reviewer !== null
      ? resolveProposalStatus({
          adminSide: proposal.admin_side,
          reviewSide: proposal.review_side,
          hasReviewer: true,
        })
      : proposal.status;
  const statusBerubah = statusBaru !== proposal.status;

  const result = await prisma.$transaction(async (tx) => {
    // Cek ulang di dalam transaksi agar tidak ada plot ganda
    // pada dua request yang berbarengan.
    if (reviewer !== null) {
      const stillFree = await tx.proposalReviewers.findFirst({
        where: { proposal_id: proposalId },
        select: { id: true },
      });
      if (stillFree) {
        throw new HttpError(
          "Proposal sudah terplot reviewer — gunakan ubah penugasan (PUT /proposals/:id/reviewer) untuk mengganti reviewer.",
          409,
        );
      }

      await tx.proposalReviewers.create({
        data: { proposal_id: proposalId, reviewer_id: reviewer.id },
      });
    }

    if (adminVerifierId !== undefined) {
      await tx.proposals.update({
        where: { id: proposalId },
        data: {
          admin_verifier_id: adminVerifierId,
          // (Re)mulai siklus verifikasi: penugasan baru belum dikerjakan.
          ...(adminVerifierId !== null ? { admin_claimed_at: null } : {}),
        },
      });
    }

    const updatedProposal = statusBerubah
      ? await tx.proposals.update({
          where: { id: proposalId },
          data: { status: statusBaru },
        })
      : await tx.proposals.findUnique({
          where: { id: proposalId },
          select: { status: true },
        });

    const notifications: Prisma.NotificationsCreateManyInput[] = [];
    if (reviewer !== null) {
      notifications.push({
        user_id: reviewer.id,
        title: "Penugasan Review Proposal",
        message: `Admin LPPM menugaskan Anda mereview proposal "${proposal.title}".`,
      });
    }
    if (adminVerifier !== null) {
      notifications.push({
        user_id: adminVerifier.id,
        title: "Penugasan Verifikasi Administrasi",
        message: `Admin LPPM menugaskan Anda memeriksa verifikasi administrasi proposal "${proposal.title}". Klaim proposal ini untuk mulai memeriksa.`,
      });
    }
    if (statusBerubah && statusBaru === ProposalStatus.UNDER_REVIEW) {
      notifications.push({
        user_id: proposal.lead_researcher_id,
        title: "Proposal Sedang Ditinjau",
        message: `Proposal Anda "${proposal.title}" sedang ditinjau.`,
      });
    }
    if (notifications.length > 0) {
      await tx.notifications.createMany({ data: notifications });
    }

    return updatedProposal;
  });

  const statusAkhir = result?.status ?? proposal.status;
  const parts: string[] = [];
  if (reviewer !== null) parts.push(`Reviewer "${reviewer.name}"`);
  if (adminVerifier !== null) {
    parts.push(`verifikator administrasi "${adminVerifier.name}"`);
  }

  return {
    message:
      `${parts.join(" dan ")} ditugaskan ke proposal "${proposal.title}".` +
      (statusBerubah
        ? ` Status proposal menjadi ${statusBaru}.`
        : adminVerifierId !== null && reviewer === null
          ? " Penugasan verifikator tersimpan — proposal tetap di antrean verifikasi administrasi."
          : ""),
    data: {
      proposalId: proposal.id,
      status: statusAkhir,
      ...(reviewer !== null
        ? {
            reviewer: {
              id: reviewer.id,
              name: reviewer.name,
              faculty: reviewer.Fakultas?.nama ?? null,
              is_sebidang:
                Boolean(proposal.faculty) &&
                normalizeFacultyNama(reviewer.Fakultas?.nama) ===
                  normalizeFacultyNama(proposal.faculty),
            },
          }
        : {}),
      ...(adminVerifierId !== undefined
        ? {
            adminVerifier:
              adminVerifier !== null
                ? { id: adminVerifier.id, name: adminVerifier.name }
                : null,
          }
        : {}),
    },
  };
};

/**
 * Ubah (reassign) reviewer pada proposal yang SUDAH terplot.
 * Aturan validasi sama dengan assign manual: reviewer aktif + role
 * REVIEWER/REVIEWER_EKSTERNAL; konflik kepentingan DIBLOKIR; lintas
 * fakultas diizinkan. Keputusan produk: TANPA notifikasi in-app —
 * notifikasi hanya untuk penugasan awal.
 */
export const reassignReviewerService = async (
  proposalId: number,
  reviewerId: number,
) => {
  const proposal = await prisma.proposals.findUnique({
    where: { id: proposalId },
    select: {
      id: true,
      title: true,
      status: true,
      admin_side: true,
      review_side: true,
      faculty: true,
      lead_researcher_id: true,
      dosen_terlibat: true,
      nama_anggota: true,
    },
  });

  if (!proposal) {
    throw new HttpError("Proposal tidak ditemukan.", 404);
  }

  // Review paralel: keputusan final reviewer (APPROVED/REJECTED) tidak bisa
  // disiasati lewat ganti reviewer — penugasan hanya diubah sebelum
  // keputusan final diambil.
  if (
    proposal.review_side === ReviewSide.APPROVED ||
    proposal.review_side === ReviewSide.REJECTED
  ) {
    throw new HttpError(
      "Reviewer sudah memberi keputusan final pada proposal ini — penugasan tidak dapat diubah.",
      409,
    );
  }

  const existingAssignment = await prisma.proposalReviewers.findFirst({
    where: { proposal_id: proposalId },
    select: { id: true, reviewer_id: true },
  });
  if (!existingAssignment) {
    throw new HttpError(
      "Proposal belum terplot reviewer — gunakan assign manual (POST /proposals/:id/reviewer).",
      409,
    );
  }
  if (existingAssignment.reviewer_id === reviewerId) {
    throw new HttpError(
      "Reviewer tersebut sudah menjadi reviewer proposal ini.",
      409,
    );
  }

  const reviewer = await prisma.users.findFirst({
    where: {
      id: reviewerId,
      is_active: true,
      roles: { roles: { in: ["REVIEWER", "REVIEWER_EKSTERNAL"] } },
    },
    select: {
      id: true,
      name: true,
      Fakultas: { select: { nama: true } },
    },
  });

  if (!reviewer) {
    throw new HttpError(
      "Reviewer tidak ditemukan, tidak aktif, atau bukan reviewer/reviewer eksternal.",
      404,
    );
  }

  const teamBlob = buildTeamNameBlob(proposal);
  if (reviewer.id === proposal.lead_researcher_id) {
    throw new HttpError(
      `Konflik kepentingan: "${reviewer.name}" adalah ketua peneliti pada proposal ini.`,
      409,
    );
  }
  if (isConflictOfInterest(teamBlob, reviewer.name)) {
    throw new HttpError(
      `Konflik kepentingan: "${reviewer.name}" tercatat sebagai anggota tim pada proposal ini.`,
      409,
    );
  }

  await prisma.$transaction(async (tx) => {
    // Cek ulang di dalam transaksi agar tidak race dengan aksi lain.
    const stillAssigned = await tx.proposalReviewers.findFirst({
      where: { proposal_id: proposalId },
      select: { id: true },
    });
    if (!stillAssigned) {
      throw new HttpError(
        "Proposal belum terplot reviewer — gunakan assign manual (POST /proposals/:id/reviewer).",
        409,
      );
    }

    // Perbarui reviewer + waktu penugasan (direfleksikan sebagai
    // assigned_reviewer.assigned_at di daftar proposal).
    await tx.proposalReviewers.update({
      where: { id: stillAssigned.id },
      data: { reviewer_id: reviewer.id, created_at: new Date() },
    });

    // Reviewer baru → sisi review direset (belum menilai) dan status
    // agregat diturunkan ulang dari kombinasi sisi.
    await tx.proposals.update({
      where: { id: proposalId },
      data: {
        review_side: ReviewSide.PENDING,
        status: resolveProposalStatus({
          adminSide: proposal.admin_side,
          reviewSide: ReviewSide.PENDING,
          hasReviewer: true,
        }),
      },
    });
  });

  const facultyName = reviewer.Fakultas?.nama ?? null;
  const isSebidang =
    Boolean(proposal.faculty) &&
    normalizeFacultyNama(facultyName) ===
      normalizeFacultyNama(proposal.faculty);

  return {
    message: `Penugasan reviewer proposal "${proposal.title}" diubah menjadi "${reviewer.name}".`,
    data: {
      proposalId: proposal.id,
      status: resolveProposalStatus({
        adminSide: proposal.admin_side,
        reviewSide: ReviewSide.PENDING,
        hasReviewer: true,
      }),
      reviewer: {
        id: reviewer.id,
        name: reviewer.name,
        faculty: facultyName,
        is_sebidang: isSebidang,
      },
    },
  };
};

/**
 * Set / ganti / BERSIHKAN penugasan verifikator administrasi (PUT
 * /proposals/:id/admin-verifier) — tanpa menyentuh reviewer.
 *
 * - `verifierId` number → tugaskan (menimpa penugasan lama).
 * - `verifierId` null   → bersihkan (kembali ke antrean klaim bebas).
 *
 * Berlaku di status SUBMITTED / ADMIN_REVISION / ADMIN_VERIFIED.
 * Tidak boleh menimpa penugasan yang SEDANG dikerjakan (claimed).
 */
export const setAdminVerifierService = async (
  proposalId: number,
  verifierId: number | null,
  userId: number,
) => {
  const proposal = await prisma.proposals.findUnique({
    where: { id: proposalId },
    select: {
      id: true,
      title: true,
      status: true,
      lead_researcher_id: true,
      dosen_terlibat: true,
      nama_anggota: true,
      admin_verifier_id: true,
      admin_claimed_at: true,
    },
  });

  if (!proposal) {
    throw new HttpError("Proposal tidak ditemukan.", 404);
  }

  if (!PLOTTING_STATUSES.includes(proposal.status)) {
    throw new HttpError(
      `Penugasan verifikator hanya bisa diubah untuk status SUBMITTED, ADMIN_REVISION, REVISION, atau ADMIN_VERIFIED. Status saat ini: ${proposal.status}.`,
      409,
    );
  }

  if (verifierId !== null) {
    if (verifierId === proposal.admin_verifier_id) {
      throw new HttpError(
        "Verifikator tersebut sudah menjadi verifikator proposal ini.",
        409,
      );
    }
    // Penugasan lama sedang dikerjakan → jangan ditarik paksa.
    if (proposal.admin_claimed_at && proposal.admin_verifier_id) {
      throw new HttpError(
        "Proposal sedang dikerjakan verifikator lain — tunggu hingga selesai sebelum mengganti penugasan.",
        409,
      );
    }
    await assertAssignableAdminVerifier(proposal, verifierId);
  } else if (!proposal.admin_verifier_id) {
    throw new HttpError(
      "Proposal ini tidak memiliki penugasan verifikator untuk dilepas.",
      409,
    );
  }

  const updated = await prisma.proposals.update({
    where: { id: proposalId },
    data: {
      admin_verifier_id: verifierId,
      admin_claimed_at: null,
    },
    select: {
      id: true,
      status: true,
      admin_verifier_id: true,
      admin_verifier: { select: { id: true, name: true } },
    },
  });

  const verifierName =
    verifierId !== null ? updated.admin_verifier?.name ?? null : null;

  void recordAudit({
    userId,
    modul: "Proposal",
    aksi: verifierId !== null ? "ASSIGN_ADMIN_VERIFIER" : "CLEAR_ADMIN_VERIFIER",
    objek: `Penugasan verifikator administrasi proposal: ${proposal.title}`,
    objekId: proposalId,
    status: "SUCCESS",
  });

  return {
    message:
      verifierId !== null
        ? `Proposal "${proposal.title}" ditugaskan ke verifikator "${verifierName}".`
        : `Penugasan verifikator pada proposal "${proposal.title}" dibersihkan — kembali ke antrean klaim bebas.`,
    data: {
      proposalId: proposal.id,
      status: updated.status,
      adminVerifier:
        verifierId !== null && verifierName !== null
          ? { id: verifierId, name: verifierName }
          : null,
    },
  };
};

/**
 * Plotting massal — seragam untuk semua proposal yang dicentang:
 * 1 reviewer (pilihan admin, atau auto bila tidak diisi) + opsional
 * 1 verifikator administrasi yang sama.
 *
 * Status yang diizinkan: SUBMITTED / ADMIN_REVISION / REVISION /
 * ADMIN_VERIFIED. Status diturunkan dari sisi keputusan: plot saat
 * administrasi sudah LOLOS mendorong UNDER_REVIEW; selainnya status tetap
 * (kedua sisi bekerja paralel setelah plotting).
 *
 * Kombinasi beda-beda per proposal dilakukan lewat POST
 * /proposals/:id/plotting (per proposal), bukan endpoint ini.
 */
export const autoAssignReviewerService = async (
  proposalIds: number[],
  reviewerId?: number,
  adminVerifierId?: number,
) => {
  const successResults = [];
  const errorResults = [];

  // Plotting massal MANUAL: satu reviewer pilihan admin untuk semua
  // proposal. Divalidasi sekali di awal — bila reviewer tidak valid,
  // seluruh request ditolak (404) karena semua item pasti gagal.
  let fixedReviewer: {
    id: number;
    name: string;
    Fakultas: { nama: string } | null;
  } | null = null;
  if (reviewerId !== undefined) {
    const found = await prisma.users.findFirst({
      where: {
        id: reviewerId,
        is_active: true,
        roles: { roles: { in: ["REVIEWER", "REVIEWER_EKSTERNAL"] } },
      },
      select: {
        id: true,
        name: true,
        Fakultas: { select: { nama: true } },
      },
    });
    if (!found) {
      throw new HttpError(
        "Reviewer tidak ditemukan, tidak aktif, atau bukan reviewer/reviewer eksternal.",
        404,
      );
    }
    fixedReviewer = found;
  }

  // Verifikator administrasi massal: divalidasi sekali di awal (aktif +
  // role REVIEWER_ADMINISTRASI). Konflik kepentingan tetap diperiksa
  // per proposal di dalam loop.
  let fixedAdminVerifier: { id: number; name: string } | null = null;
  if (adminVerifierId !== undefined) {
    const found = await prisma.users.findFirst({
      where: {
        id: adminVerifierId,
        is_active: true,
        roles: { roles: { in: ["REVIEWER_ADMINISTRASI"] } },
      },
      select: { id: true, name: true },
    });
    if (!found) {
      throw new HttpError(
        "Verifikator administrasi tidak ditemukan, tidak aktif, atau bukan reviewer administrasi.",
        404,
      );
    }
    fixedAdminVerifier = found;
  }

  // Lakukan looping pada semua ID yang dikirimkan
  for (const proposalId of proposalIds) {
    try {
      // 1. Cek proposal
      const proposal = await prisma.proposals.findUnique({
        where: { id: proposalId },
      });

      if (!proposal) {
        throw new Error(`Proposal ID ${proposalId} tidak ditemukan.`);
      }

      // Cek "sudah terplot" mendahului cek status agar alasan gagal
      // paling relevan (sudah terplot → arahkan ke PUT). Berlaku untuk
      // jalur manual DAN auto — plot terpadu bisa terjadi di SUBMITTED.
      const alreadyPlotted = await prisma.proposalReviewers.findFirst({
        where: { proposal_id: proposalId },
        select: { id: true },
      });
      if (alreadyPlotted) {
        throw new Error(
          `Proposal ID ${proposalId} sudah terplot reviewer — gunakan ubah penugasan (PUT /proposals/:id/reviewer).`,
        );
      }

      if (!PLOTTING_STATUSES.includes(proposal.status)) {
        throw new Error(
          `Proposal ID ${proposalId} belum bisa diplot (status: ${proposal.status} — harus SUBMITTED, ADMIN_REVISION, REVISION, atau ADMIN_VERIFIED).`,
        );
      }

      // 2. Pilih reviewer — jalur manual (reviewerId diisi admin) atau auto.
      let selectedReviewer: { id: number; name: string };
      if (fixedReviewer) {
        // Konflik kepentingan DIBLOKIR per proposal (lintas fakultas boleh).
        const teamBlob = buildTeamNameBlob(proposal);
        if (fixedReviewer.id === proposal.lead_researcher_id) {
          throw new Error(
            `Konflik kepentingan: "${fixedReviewer.name}" adalah ketua peneliti pada proposal ini.`,
          );
        }
        if (isConflictOfInterest(teamBlob, fixedReviewer.name)) {
          throw new Error(
            `Konflik kepentingan: "${fixedReviewer.name}" tercatat sebagai anggota tim pada proposal ini.`,
          );
        }

        selectedReviewer = fixedReviewer;
      } else {
        if (!proposal.faculty) {
          throw new Error(
            `Proposal ID ${proposalId} tidak memiliki data fakultas.`,
          );
        }

        // Cari candidate reviewer aktif, sebidang, dan bukan ketua.
        // Pencocokan fakultas dinormalisasi (lihat normalizeFacultyNama):
        // proposal "Teknik" tetap cocok dengan master "Fakultas Teknik".
        const candidateReviewers = await prisma.users.findMany({
          where: {
            roles: { roles: { in: ["REVIEWER", "REVIEWER_EKSTERNAL"] } },
            id: { not: proposal.lead_researcher_id },
            is_active: true,
          },
          select: {
            id: true,
            name: true,
            Fakultas: { select: { nama: true } },
            _count: { select: { reviewers: true } },
          },
        });

        const proposalFaculty = normalizeFacultyNama(proposal.faculty);
        const sebidangReviewers = candidateReviewers.filter(
          (reviewer) =>
            normalizeFacultyNama(reviewer.Fakultas?.nama) === proposalFaculty,
        );

        if (sebidangReviewers.length === 0) {
          throw new Error(
            `Tidak ada reviewer tersedia untuk Fakultas ${proposal.faculty}.`,
          );
        }

        // Filter Konflik Kepentingan (Anggota tim)
        const dosenTerlibat = (proposal.dosen_terlibat || "").toLowerCase();
        const namaAnggota = (proposal.nama_anggota || "").toLowerCase();
        const allTeamNames = `${dosenTerlibat}\n${namaAnggota}`;

        const safeReviewers = sebidangReviewers.filter((reviewer) => {
          return !allTeamNames.includes(reviewer.name.toLowerCase());
        });

        if (safeReviewers.length === 0) {
          throw new Error(
            `Semua reviewer sebidang untuk Proposal ID ${proposalId} mengalami konflik kepentingan.`,
          );
        }

        // Urutkan beban kerja (Load Balancing)
        safeReviewers.sort((a, b) => a._count.reviewers - b._count.reviewers);
        selectedReviewer = safeReviewers[0];
      }

      // Verifikator administrasi (opsional, seragam untuk semua proposal):
      // COI diperiksa per proposal — tidak boleh ketua/anggota tim.
      if (fixedAdminVerifier) {
        if (fixedAdminVerifier.id === proposal.lead_researcher_id) {
          throw new Error(
            `Konflik kepentingan: "${fixedAdminVerifier.name}" adalah ketua peneliti pada proposal ini.`,
          );
        }
        if (
          isConflictOfInterest(buildTeamNameBlob(proposal), fixedAdminVerifier.name)
        ) {
          throw new Error(
            `Konflik kepentingan: "${fixedAdminVerifier.name}" tercatat sebagai anggota tim pada proposal ini.`,
          );
        }
        // Jangan menarik pekerjaan yang sedang dikerjakan verifikator lain.
        if (
          proposal.admin_claimed_at &&
          proposal.admin_verifier_id &&
          proposal.admin_verifier_id !== fixedAdminVerifier.id
        ) {
          throw new Error(
            `Proposal ID ${proposalId} sedang dikerjakan verifikator lain.`,
          );
        }
      }

      // 5. Eksekusi Database dalam Transaksi
      await prisma.$transaction(async (tx) => {
        await tx.proposalReviewers.create({
          data: {
            proposal_id: proposalId,
            reviewer_id: selectedReviewer.id,
          },
        });

        if (fixedAdminVerifier) {
          await tx.proposals.update({
            where: { id: proposalId },
            data: {
              admin_verifier_id: fixedAdminVerifier.id,
              admin_claimed_at: null,
            },
          });
        }

        // Review paralel: status diturunkan dari sisi keputusan — plot
        // reviewer saat administrasi sudah LOLOS langsung mendorong
        // UNDER_REVIEW; selainnya status tetap (penugasan tersimpan dulu,
        // kedua sisi bekerja paralel).
        const statusBaru = resolveProposalStatus({
          adminSide: proposal.admin_side,
          reviewSide: proposal.review_side,
          hasReviewer: true,
        });
        const statusBerubah = statusBaru !== proposal.status;

        const updatedProposal = statusBerubah
          ? await tx.proposals.update({
              where: { id: proposalId },
              data: { status: statusBaru },
            })
          : await tx.proposals.findUnique({
              where: { id: proposalId },
              select: { status: true },
            });

        const notifications: Prisma.NotificationsCreateManyInput[] = [
          {
            user_id: selectedReviewer.id,
            title: "Penugasan Review Proposal",
            message: `Sistem menugaskan Anda mereview proposal "${proposal.title}".`,
          },
        ];
        if (fixedAdminVerifier) {
          notifications.push({
            user_id: fixedAdminVerifier.id,
            title: "Penugasan Verifikasi Administrasi",
            message: `Admin LPPM menugaskan Anda memeriksa verifikasi administrasi proposal "${proposal.title}". Klaim proposal ini untuk mulai memeriksa.`,
          });
        }
        if (statusBerubah && statusBaru === ProposalStatus.UNDER_REVIEW) {
          notifications.push({
            user_id: proposal.lead_researcher_id,
            title: "Proposal Sedang Ditinjau",
            message: `Proposal Anda "${proposal.title}" sedang ditinjau.`,
          });
        }
        await tx.notifications.createMany({ data: notifications });

        return updatedProposal;
      });

      // Jika berhasil, masukkan ke daftar sukses
      successResults.push({
        proposalId,
        title: proposal.title,
        reviewerId: selectedReviewer.id,
        reviewerName: selectedReviewer.name,
        ...(fixedAdminVerifier
          ? {
              adminVerifierId: fixedAdminVerifier.id,
              adminVerifierName: fixedAdminVerifier.name,
            }
          : {}),
      });
    } catch (error: unknown) {
      // Jika terjadi error pada SATU proposal tertentu, masukkan ke daftar gagal, namun proses (loop) untuk proposal lainnya tetap lanjut.
      errorResults.push({
        proposalId,
        reason: error instanceof Error ? error.message : String(error),
      });
    }
  }

  // Mengembalikan hasil rekapan (Summary)
  return {
    message: `Proses penugasan selesai. ${successResults.length} berhasil, ${errorResults.length} gagal.`,
    data: {
      success: successResults,
      failed: errorResults,
    },
  };
};

const calculateTotalScore = (input: {
  score_perumusan: number;
  score_tinjauan: number;
  score_metode: number;
  score_anggaran: number;
  score_luaran: number;
}): number => {
  // Rata-rata terbobot — bobot sama dengan form reviewer (FE ReviewDetailPage):
  // perumusan 20%, tinjauan 20%, metode 25%, anggaran 15%, luaran 20% → skala 0–100
  const weighted =
    input.score_perumusan * 0.2 +
    input.score_tinjauan * 0.2 +
    input.score_metode * 0.25 +
    input.score_anggaran * 0.15 +
    input.score_luaran * 0.2;

  return Number(weighted.toFixed(1));
};

export const evaluateProposal = async (
  proposalId: number,
  reviewerId: number,
  input: EvaluateProposalInput,
) => {
  const proposal = await prisma.proposals.findUnique({
    where: { id: proposalId },
    select: {
      id: true,
      title: true,
      status: true,
      lead_researcher_id: true,
      admin_side: true,
      review_side: true,
    },
  });

  if (!proposal) {
    throw new HttpError("Proposal tidak ditemukan.", 404);
  }

  // Review paralel: reviewer hanya boleh menilai selama sisi review-nya
  // belum final (PENDING/REVISION) dan proposal tidak terminal.
  // APPROVED/REJECTED = keputusan final reviewer; ACCEPTED/REJECTED =
  // keputusan final Ketua LPPM. Tanpa guard ini reviewer bisa mengubah
  // keputusan final tanpa melalui Ketua LPPM.
  if (
    proposal.status === ProposalStatus.ACCEPTED ||
    proposal.status === ProposalStatus.REJECTED ||
    proposal.review_side === ReviewSide.APPROVED ||
    proposal.review_side === ReviewSide.REJECTED
  ) {
    throw new HttpError(
      proposal.review_side === ReviewSide.APPROVED
        ? "Proposal sudah direview dan menunggu keputusan akhir Ketua LPPM."
        : "Proposal sudah mendapatkan keputusan final dan tidak dapat direview ulang.",
      400,
    );
  }

  const assignment = await prisma.proposalReviewers.findFirst({
    where: {
      proposal_id: proposalId,
      reviewer_id: reviewerId,
    },
    select: { id: true },
  });

  if (!assignment) {
    throw new HttpError(
      "Anda tidak ditugaskan untuk mereview proposal ini.",
      403,
    );
  }

  const existingReview = await prisma.proposalReviews.findFirst({
    where: {
      proposal_id: proposalId,
      reviewer_id: reviewerId,
    },
  });

  if (input.is_draft) {
    const reviewStatus = existingReview?.status ?? ProposalStatus.UNDER_REVIEW;

    const draftData: Prisma.ProposalReviewsUncheckedCreateInput = {
      proposal_id: proposalId,
      reviewer_id: reviewerId,
      status: reviewStatus,
      notes: input.notes ?? existingReview?.notes ?? "",
      score_perumusan:
        input.score_perumusan ?? existingReview?.score_perumusan ?? null,
      score_tinjauan:
        input.score_tinjauan ?? existingReview?.score_tinjauan ?? null,
      score_metode: input.score_metode ?? existingReview?.score_metode ?? null,
      score_anggaran:
        input.score_anggaran ?? existingReview?.score_anggaran ?? null,
      score_luaran: input.score_luaran ?? existingReview?.score_luaran ?? null,
      catatan_perumusan:
        input.catatan_perumusan ?? existingReview?.catatan_perumusan ?? null,
      catatan_tinjauan:
        input.catatan_tinjauan ?? existingReview?.catatan_tinjauan ?? null,
      catatan_metode:
        input.catatan_metode ?? existingReview?.catatan_metode ?? null,
      catatan_anggaran:
        input.catatan_anggaran ?? existingReview?.catatan_anggaran ?? null,
      catatan_luaran:
        input.catatan_luaran ?? existingReview?.catatan_luaran ?? null,
      total_score:
        input.score_perumusan !== undefined &&
        input.score_tinjauan !== undefined &&
        input.score_metode !== undefined &&
        input.score_anggaran !== undefined &&
        input.score_luaran !== undefined
          ? calculateTotalScore({
              score_perumusan: input.score_perumusan,
              score_tinjauan: input.score_tinjauan,
              score_metode: input.score_metode,
              score_anggaran: input.score_anggaran,
              score_luaran: input.score_luaran,
            })
          : (existingReview?.total_score ?? null),
      kekuatan_proposal:
        input.kekuatan_proposal ?? existingReview?.kekuatan_proposal ?? null,
      kelemahan_proposal:
        input.kelemahan_proposal ?? existingReview?.kelemahan_proposal ?? null,
      rekomendasi_akhir:
        input.rekomendasi_akhir ?? existingReview?.rekomendasi_akhir ?? null,
    };

    const savedDraft = existingReview
      ? await prisma.proposalReviews.update({
          where: { id: existingReview.id },
          data: draftData,
        })
      : await prisma.proposalReviews.create({ data: draftData });

    return {
      message: "Draft penilaian berhasil disimpan.",
      data: savedDraft,
    };
  }

  // Review paralel: final hanya bila sisi review masih menunggu (PENDING).
  // Status tidak lagi jadi kunci — reviewer boleh menilai paralel saat
  // administrasi masih berjalan (status SUBMITTED/ADMIN_REVISION/REVISION).
  // REVISION = menunggu dosen submit perbaikan; nilai ulang setelah resubmit.
  if (proposal.review_side === ReviewSide.REVISION) {
    throw new HttpError(
      "Proposal sedang menunggu perbaikan dari dosen — nilai ulang setelah proposal disubmit kembali.",
      400,
    );
  }

  const finalTotalScore = calculateTotalScore({
    score_perumusan: input.score_perumusan,
    score_tinjauan: input.score_tinjauan,
    score_metode: input.score_metode,
    score_anggaran: input.score_anggaran,
    score_luaran: input.score_luaran,
  });

  // Review paralel: keputusan final menulis SISI review, bukan status
  // langsung. APPROVED = "Layak Didanai" (status REVIEW_DONE hanya bila
  // administrasi sudah LOLOS — selainnya menunggu); REJECTED = terminal;
  // REVISION_* = loop revisi dosen; tanpa decision sisi tidak berubah
  // (hanya skor yang tersimpan).
  const reviewSideBaru: ReviewSide =
    input.decision === "APPROVED"
      ? ReviewSide.APPROVED
      : input.decision === "REJECTED"
        ? ReviewSide.REJECTED
        : input.decision === "REVISION_MINOR" ||
            input.decision === "REVISION_MAJOR"
          ? ReviewSide.REVISION
          : proposal.review_side;

  const statusBaru = resolveProposalStatus({
    adminSide: proposal.admin_side,
    reviewSide: reviewSideBaru,
    hasReviewer: true,
  });

  const result = await prisma.$transaction(async (tx) => {
    const reviewData: Prisma.ProposalReviewsUncheckedCreateInput = {
      proposal_id: proposalId,
      reviewer_id: reviewerId,
      status: input.status,
      notes: input.notes ?? "",
      score_perumusan: input.score_perumusan,
      score_tinjauan: input.score_tinjauan,
      score_metode: input.score_metode,
      score_anggaran: input.score_anggaran,
      score_luaran: input.score_luaran,
      catatan_perumusan: input.catatan_perumusan ?? null,
      catatan_tinjauan: input.catatan_tinjauan ?? null,
      catatan_metode: input.catatan_metode ?? null,
      catatan_anggaran: input.catatan_anggaran ?? null,
      catatan_luaran: input.catatan_luaran ?? null,
      total_score: finalTotalScore,
      kekuatan_proposal: input.kekuatan_proposal,
      kelemahan_proposal: input.kelemahan_proposal,
      rekomendasi_akhir: input.rekomendasi_akhir,
      decision: input.decision ?? null,
      completed_at: new Date(),
      revision_deadline: input.revision_deadline ? new Date(input.revision_deadline) : null,
    };

    const review = existingReview
      ? await tx.proposalReviews.update({
          where: { id: existingReview.id },
          data: reviewData,
        })
      : await tx.proposalReviews.create({ data: reviewData });

    const updatedProposal = await tx.proposals.update({
      where: { id: proposalId },
      data: {
        status: statusBaru,
        review_side: reviewSideBaru,
      },
    });

    // Buat notifikasi untuk pemilik proposal
    let notifTitle = "Proposal Sudah Direview";
    let notifMessage = `Proposal "${proposal.title}" telah direview reviewer dengan hasil ${input.decision ?? "PENDING"}.`;

    if (statusBaru === ProposalStatus.REVIEW_DONE) {
      notifTitle = "Review Selesai — Menunggu Keputusan";
      notifMessage = `Proposal "${proposal.title}" telah direview dan direkomendasikan LAYAK DIDANAI. Keputusan akhir (diterima/tidak) menunggu persetujuan Ketua LPPM.`;
    } else if (input.decision === "REJECTED" || statusBaru === ProposalStatus.REJECTED) {
      notifTitle = "Proposal Ditolak";
      notifMessage = `Maaf, Proposal "${proposal.title}" telah ditolak oleh reviewer karena tidak layak didanai.`;
    } else if (input.decision === "REVISION_MINOR" || input.decision === "REVISION_MAJOR") {
      notifTitle = "Proposal Perlu Revisi";
      const revisionType = input.decision === "REVISION_MINOR" ? "kecil" : "besar";
      notifMessage = `Proposal "${proposal.title}" perlu revisi ${revisionType}. Silakan perbaiki sesuai dengan catatan reviewer.`;
    } else if (reviewSideBaru === ReviewSide.APPROVED) {
      // Review paralel: reviewer sudah APPROVED tapi administrasi belum LOLOS
      // → dosen menunggu verifikasi administrasi (keputusan review bertahan).
      notifTitle = "Review Selesai — Menunggu Verifikasi Administrasi";
      notifMessage = `Proposal "${proposal.title}" telah direview dan direkomendasikan LAYAK DIDANAI. Menunggu verifikasi administrasi selesai sebelum diteruskan ke Ketua LPPM.`;
    }

    await tx.notifications.create({
      data: {
        user_id: proposal.lead_researcher_id,
        title: notifTitle,
        message: notifMessage,
      },
    });

    // Catatan: pembuatan otomatis PengabdianProject + Milestones TIDAK dilakukan
    // di sini. Proyek hanya dibuat saat Ketua LPPM mengambil keputusan akhir
    // ACCEPTED melalui updateProposalStatus.

    return {
      review,
      proposal: updatedProposal,
    };
  });

  return {
    message: "Penilaian proposal berhasil disubmit.",
    data: result,
  };
};

export const getProposalReviews = async (proposalId: number) => {
  const proposal = await prisma.proposals.findUnique({
    where: { id: proposalId },
  });

  if (!proposal) {
    throw new HttpError("Proposal tidak ditemukan.", 404);
  }

  const reviews = await prisma.proposalReviews.findMany({
    where: { proposal_id: proposalId },
    orderBy: { created_at: "asc" },
    include: {
      reviewer: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return reviews;
};

// =============================================
// Verifikasi Administrasi (REVIEWER_ADMINISTRASI)
// Gate wajib sebelum proposal boleh di-plotting ke reviewer substansi.
// =============================================

const CHECKLIST_JENIS = "CHECKLIST_ADMINISTRASI";

/** Checklist kelengkapan aktif dari MasterReferensi (jenis CHECKLIST_ADMINISTRASI). */
export const getAdminVerificationChecklist = async () => {
  const items = await prisma.masterReferensi.findMany({
    where: { jenis: CHECKLIST_JENIS, is_aktif: true },
    orderBy: [{ urut: "asc" }, { nama: "asc" }],
    select: { id: true, nama: true, urut: true },
  });

  return items.map((item) => ({
    kode: String(item.id),
    label: item.nama,
    urut: item.urut,
  }));
};

/**
 * Filter antrean verifikasi administrasi (review paralel): sisi administrasi
 * belum final (PENDING/NEEDS_RESUBMIT) dan proposal tidak terminal.
 * Menggantikan ADMIN_QUEUE_STATUSES — proposal berstatus REVISION kini juga
 * masuk antrean: verifikator bekerja paralel dengan review ilmiah, dan
 * status UNDER_REVIEW/REVIEW_DONE/ADMIN_VERIFIED tersaring lewat sisi LOLOS.
 */
const adminQueueWhere: Prisma.proposalsWhereInput = {
  admin_side: { in: [AdminSide.PENDING, AdminSide.NEEDS_RESUBMIT] },
  status: {
    notIn: [
      ProposalStatus.DRAFT,
      ProposalStatus.ACCEPTED,
      ProposalStatus.REJECTED,
    ],
  },
};

const adminQueueSelect = {
  id: true,
  title: true,
  lead_researcher_id: true,
  faculty: true,
  funding_request_amount: true,
  status: true,
  admin_side: true,
  review_side: true,
  skema: true,
  proposal_file_path: true,
  rab_file_path: true,
  submitted_at: true,
  created_at: true,
  updated_at: true,
  admin_verifier_id: true,
  admin_claimed_at: true,
  admin_verifier: { select: { id: true, name: true } },
  user: { select: { name: true, nidn_nip: true } },
  adminVerifications: {
    orderBy: { created_at: "desc" as const },
    take: 1,
    select: {
      decision: true,
      catatan: true,
      created_at: true,
      verifier: { select: { name: true } },
    },
  },
} satisfies Prisma.proposalsSelect;

export const getAdminVerificationQueue = async ({
  page,
  search,
  skema,
  adminStatus,
  userId,
}: {
  page: number;
  search?: string;
  skema?: string;
  adminStatus?: "unclaimed" | "mine" | "all";
  userId: number;
}) => {
  const skip = (page - 1) * PROPOSALS_PER_PAGE;
  const skemaFilterNormalized = await normalizeSkemaSearch(skema);

  const andFilters: Prisma.proposalsWhereInput[] = [adminQueueWhere];

  if (skemaFilterNormalized) {
    andFilters.push({ skema: skemaFilterNormalized });
  }

  if (adminStatus === "unclaimed") {
    andFilters.push({ admin_verifier_id: null });
  } else if (adminStatus === "mine") {
    andFilters.push({ admin_verifier_id: userId });
  }

  const orFilters: Prisma.proposalsWhereInput[] = [];
  if (search) {
    orFilters.push(
      { title: { contains: search, mode: "insensitive" } },
      { faculty: { contains: search, mode: "insensitive" } },
      { nama_ketua: { contains: search, mode: "insensitive" } },
      { nidn_ketua: { contains: search, mode: "insensitive" } },
      { user: { is: { name: { contains: search, mode: "insensitive" } } } },
      {
        user: {
          is: { nidn_nip: { contains: search, mode: "insensitive" } },
        },
      },
    );

    const skemaFromSearch = await normalizeSkemaSearch(search);
    if (skemaFromSearch) {
      orFilters.push({ skema: skemaFromSearch });
    }
  }

  if (orFilters.length > 0) {
    andFilters.push({ OR: orFilters });
  }

  const whereClause: Prisma.proposalsWhereInput = { AND: andFilters };

  const [totalData, rawData] = await prisma.$transaction([
    prisma.proposals.count({ where: whereClause }),
    prisma.proposals.findMany({
      where: whereClause,
      select: adminQueueSelect,
      orderBy: { submitted_at: "asc" },
      skip,
      take: PROPOSALS_PER_PAGE,
    }),
  ]);

  const data = rawData.map(({ adminVerifications, ...proposal }) => ({
    ...proposal,
    latest_admin_verification: adminVerifications[0] ?? null,
    claimed_by_me: proposal.admin_verifier_id === userId,
  }));

  return {
    data,
    meta: {
      totalData,
      totalPages: Math.max(1, Math.ceil(totalData / PROPOSALS_PER_PAGE)),
      currentPage: page,
      limit: PROPOSALS_PER_PAGE,
    },
  };
};

export const getAdminVerificationStats = async (userId: number) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [antrean, belumDiklaim, diklaimSaya, revisi, lolosHariIni, totalLolos] =
    await prisma.$transaction([
      prisma.proposals.count({ where: adminQueueWhere }),
      prisma.proposals.count({
        where: {
          ...adminQueueWhere,
          admin_verifier_id: null,
        },
      }),
      prisma.proposals.count({
        where: {
          ...adminQueueWhere,
          admin_verifier_id: userId,
        },
      }),
      prisma.proposals.count({
        where: { status: ProposalStatus.ADMIN_REVISION },
      }),
      prisma.proposalAdminVerifications.count({
        where: {
          decision: AdminVerificationDecision.LOLOS,
          created_at: { gte: startOfDay },
        },
      }),
      prisma.proposalAdminVerifications.count({
        where: { decision: AdminVerificationDecision.LOLOS },
      }),
    ]);

  return {
    antrean,
    belum_diklaim: belumDiklaim,
    diklaim_saya: diklaimSaya,
    revisi,
    lolos_hari_ini: lolosHariIni,
    total_lolos: totalLolos,
  };
};

export const getAdminVerificationHistory = async ({
  page,
  userId,
  hanyaSaya,
}: {
  page: number;
  userId: number;
  hanyaSaya?: boolean;
}) => {
  const perPage = 10;
  const where: Prisma.ProposalAdminVerificationsWhereInput = hanyaSaya
    ? { verifier_id: userId }
    : {};

  const [totalData, data] = await prisma.$transaction([
    prisma.proposalAdminVerifications.count({ where }),
    prisma.proposalAdminVerifications.findMany({
      where,
      orderBy: { created_at: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      include: {
        proposal: { select: { id: true, title: true } },
        verifier: { select: { id: true, name: true } },
      },
    }),
  ]);

  return {
    data,
    meta: {
      totalData,
      totalPages: Math.max(1, Math.ceil(totalData / perPage)),
      currentPage: page,
      limit: perPage,
    },
  };
};

/** Pastikan proposal ada & masih di antrean verifikasi administrasi. */
const assertVerifiableProposal = async (proposalId: number) => {
  const proposal = await prisma.proposals.findUnique({
    where: { id: proposalId },
    select: {
      id: true,
      title: true,
      status: true,
      lead_researcher_id: true,
      admin_verifier_id: true,
      admin_claimed_at: true,
      admin_side: true,
      review_side: true,
    },
  });

  if (!proposal) {
    throw new HttpError("Proposal tidak ditemukan.", 404);
  }

  // Review paralel: verifikator boleh memeriksa selama sisi administrasi
  // belum final dan proposal tidak terminal. Guard lama berbasis
  // ADMIN_QUEUE_STATUSES diganti guard sisi — proposal berstatus REVISION
  // bisa diperiksa paralel dengan review ilmiah; proposal yang sudah LOLOS
  // tidak diminta cek ulang (kecuali dicabut via revoke).
  if (proposal.admin_side === AdminSide.LOLOS) {
    throw new HttpError(
      "Proposal sudah lolos verifikasi administrasi — tidak perlu diperiksa ulang.",
      409,
    );
  }
  if (
    proposal.status === ProposalStatus.DRAFT ||
    proposal.status === ProposalStatus.ACCEPTED ||
    proposal.status === ProposalStatus.REJECTED
  ) {
    throw new HttpError(
      `Proposal tidak berada di antrean verifikasi administrasi (status: ${proposal.status}).`,
      409,
    );
  }

  return proposal;
};

export const claimAdminVerification = async (
  proposalId: number,
  userId: number,
) => {
  const proposal = await assertVerifiableProposal(proposalId);

  // Ditugaskan ke orang lain → hanya verifikator bersangkutan yang boleh klaim.
  if (proposal.admin_verifier_id && proposal.admin_verifier_id !== userId) {
    throw new HttpError(
      "Proposal ini ditugaskan ke verifikator lain. Tunggu hingga selesai atau minta penugasan diubah.",
      409,
    );
  }

  // Ditugaskan ke saya tapi belum mulai (admin_claimed_at null) → lanjut klaim.
  // Baru "sudah Anda klaim" bila klaimnya memang sudah aktif.
  if (proposal.admin_verifier_id === userId && proposal.admin_claimed_at) {
    return {
      message: "Proposal ini sudah Anda klaim.",
      data: { proposalId, admin_verifier_id: userId },
    };
  }

  // Guard DB (aman dari dua klaim bersamaan): bebas diklaim ATAU sudah
  // ditugaskan kepada saya dan belum diklaim.
  const claimed = await prisma.proposals.updateMany({
    where: {
      id: proposalId,
      OR: [
        { admin_verifier_id: null },
        { admin_verifier_id: userId, admin_claimed_at: null },
      ],
    },
    data: { admin_verifier_id: userId, admin_claimed_at: new Date() },
  });

  if (claimed.count === 0) {
    throw new HttpError(
      "Proposal ini baru saja diklaim verifikator lain. Muat ulang antrean.",
      409,
    );
  }

  return {
    message: "Proposal berhasil diklaim. Selesaikan verifikasi atau lepaskan klaim.",
    data: { proposalId, admin_verifier_id: userId },
  };
};

export const releaseAdminVerificationClaim = async (
  proposalId: number,
  userId: number,
) => {
  await assertVerifiableProposal(proposalId);

  const released = await prisma.proposals.updateMany({
    where: { id: proposalId, admin_verifier_id: userId },
    data: { admin_verifier_id: null, admin_claimed_at: null },
  });

  if (released.count === 0) {
    throw new HttpError(
      "Klaim tidak ditemukan — proposal ini bukan milik Anda atau sudah dilepas.",
      409,
    );
  }

  return { message: "Klaim verifikasi dilepas." };
};

export const submitAdminVerification = async (
  proposalId: number,
  userId: number,
  input: AdminVerificationDecisionInput,
) => {
  const proposal = await assertVerifiableProposal(proposalId);

  if (proposal.admin_verifier_id && proposal.admin_verifier_id !== userId) {
    throw new HttpError(
      "Proposal ini sedang diverifikasi oleh verifikator lain.",
      409,
    );
  }

  const checklistMaster = await getAdminVerificationChecklist();
  const checkedMap = new Map(
    input.checklist.map((item) => [item.kode, item.checked]),
  );
  const belumLengkap = checklistMaster.filter(
    (item) => !checkedMap.get(item.kode),
  );

  const catatan = input.catatan?.trim() ?? "";

  if (input.keputusan === "LOLOS") {
    if (checklistMaster.length === 0) {
      throw new HttpError(
        "Checklist administrasi belum diatur. Hubungi Admin LPPM untuk mengisi Master Referensi jenis CHECKLIST_ADMINISTRASI.",
        400,
      );
    }

    if (belumLengkap.length > 0) {
      throw new HttpError(
        `Semua item checklist wajib dicentang sebelum Lolos Administrasi. Belum: ${belumLengkap
          .map((item) => item.label)
          .join("; ")}.`,
        400,
      );
    }
  }

  if (input.keputusan !== "LOLOS" && !catatan) {
    throw new HttpError(
      input.keputusan === "REVISI"
        ? "Catatan wajib diisi saat meminta revisi administrasi."
        : "Alasan wajib diisi saat menolak proposal.",
      400,
    );
  }

  const snapshot = checklistMaster.map((item) => ({
    kode: item.kode,
    label: item.label,
    checked: Boolean(checkedMap.get(item.kode)),
  }));

  // Keputusan administrasi tidak menghapus penugasan verifikator —
  // hanya klaimnya yang dilepas (admin_claimed_at → null):
  // - REVISI: penugasan MELEKAT → yang sama memeriksa ulang setelah
  //   dosen resubmit.
  // - LOLOS: penugasan jadi jejak "siapa yang memeriksa"; bila proposal
  //   ditarik kembali (revoke), verifikator yang sama yang mengecek lagi.
  // Review paralel: TOLAK TIDAK terminal — sama seperti REVISI, TOLAK hanya
  // menyuruh dosen resubmit (keputusan #1/#2). LOLOS = sisi final.
  const adminSideBaru: AdminSide =
    input.keputusan === "LOLOS"
      ? AdminSide.LOLOS
      : AdminSide.NEEDS_RESUBMIT;

  const decision =
    input.keputusan === "LOLOS"
      ? AdminVerificationDecision.LOLOS
      : input.keputusan === "REVISI"
        ? AdminVerificationDecision.REVISI
        : AdminVerificationDecision.TOLAK;

  const notif =
    input.keputusan === "LOLOS"
      ? {
          title: "Proposal Lolos Verifikasi Administrasi",
          message: `Proposal "${proposal.title}" lolos verifikasi administrasi LPPM.`,
        }
      : input.keputusan === "REVISI"
        ? {
            title: "Revisi Administrasi",
            message: `Proposal "${proposal.title}" perlu perbaikan administrasi. Catatan verifikator: ${catatan}`,
          }
        : {
            title: "Proposal Ditolak (Administrasi)",
            message: `Proposal "${proposal.title}" ditolak pada verifikasi administrasi dan dikembalikan untuk diperbaiki. Alasan: ${catatan} Silakan perbaiki berkas lalu submit ulang.`,
          };

  const updated = await prisma.$transaction(async (tx) => {
    // Review paralel: status agregat diturunkan dari kombinasi keputusan
    // administrasi × review ilmiah (resolveProposalStatus). LOLOS + reviewer
    // sudah terplot + review belum final → UNDER_REVIEW; LOLOS + review
    // APPROVED → REVIEW_DONE; REVISI/TOLAK → ADMIN_REVISION (tunggu resubmit).
    const sudahTerplot = await tx.proposalReviewers.findFirst({
      where: { proposal_id: proposalId },
      select: { id: true },
    });

    const result = await tx.proposals.update({
      where: { id: proposalId },
      data: {
        status: resolveProposalStatus({
          adminSide: adminSideBaru,
          reviewSide: proposal.review_side,
          hasReviewer: Boolean(sudahTerplot),
        }),
        admin_side: adminSideBaru,
        // Penugasan tetap melekat; hanya klaim yang dilepas agar
        // siklus berikutnya (revisi/resubmit) harus klaim ulang.
        admin_claimed_at: null,
      },
    });

    await tx.proposalAdminVerifications.create({
      data: {
        proposal_id: proposalId,
        verifier_id: userId,
        decision,
        catatan: catatan || null,
        checklist: snapshot as Prisma.InputJsonValue,
      },
    });

    await tx.notifications.create({
      data: {
        user_id: proposal.lead_researcher_id,
        title: notif.title,
        message: notif.message,
      },
    });

    return result;
  });

  void recordAudit({
    userId,
    modul: "Proposal",
    aksi: "VERIFY_ADMIN",
    objek: `Verifikasi administrasi proposal: ${proposal.title} (${input.keputusan})`,
    objekId: proposalId,
    status: "SUCCESS",
  });

  const pesan =
    input.keputusan === "LOLOS"
      ? "Proposal lolos verifikasi administrasi."
      : input.keputusan === "REVISI"
        ? "Proposal dikembalikan untuk revisi administrasi."
        : "Proposal ditolak pada tahap administrasi — dosen diminta memperbaiki dan submit ulang.";

  return {
    message: pesan,
    data: {
      proposal: updated,
      decision,
      checklist: snapshot,
    },
  };
};

/** Tarik kembali keputusan LOLOS verifikasi administrasi — hanya Ketua LPPM. */
export const revokeAdminVerification = async (
  proposalId: number,
  userId: number,
  catatan?: string,
) => {
  const proposal = await prisma.proposals.findUnique({
    where: { id: proposalId },
    select: {
      id: true,
      title: true,
      status: true,
      lead_researcher_id: true,
      admin_side: true,
      review_side: true,
    },
  });

  if (!proposal) {
    throw new HttpError("Proposal tidak ditemukan.", 404);
  }

  // Review paralel: penarikan berlaku selama sisi administrasi masih LOLOS
  // dan proposal tidak terminal — bisa dari UNDER_REVIEW maupun REVIEW_DONE.
  // Hasil review ilmiah TIDAK disentuh; hanya administrasi yang dibuka lagi.
  if (proposal.admin_side !== AdminSide.LOLOS) {
    throw new HttpError(
      `Penarikan hanya berlaku untuk proposal yang sudah lolos verifikasi administrasi (sekarang: ${proposal.status}).`,
      409,
    );
  }
  if (
    proposal.status === ProposalStatus.ACCEPTED ||
    proposal.status === ProposalStatus.REJECTED
  ) {
    throw new HttpError(
      "Proposal sudah mendapatkan keputusan final — verifikasi tidak dapat ditarik.",
      409,
    );
  }

  const alasan = catatan?.trim() ?? "";

  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.proposals.update({
      where: { id: proposalId },
      data: {
        // Sisi administrasi kembali menunggu pemeriksaan; sisi review
        // ilmiah tidak disentuh (keputusan reviewer tetap bertahan).
        // hasReviewer tidak relevan di sini: admin PENDING selalu jatuh ke
        // SUBMITTED/REVISION/REJECTED tanpa memandang ada-tidaknya reviewer.
        admin_side: AdminSide.PENDING,
        status: resolveProposalStatus({
          adminSide: AdminSide.PENDING,
          reviewSide: proposal.review_side,
          hasReviewer: false,
        }),
        // Penugasan verifikator MELEKAT — hanya klaim yang dilepas,
        // jadi verifikator yang sama mengecek ulang proposal ini.
        admin_claimed_at: null,
      },
    });

    await tx.proposalAdminVerifications.create({
      data: {
        proposal_id: proposalId,
        verifier_id: userId,
        decision: AdminVerificationDecision.TARIK_KEMBALI,
        catatan: alasan || null,
      },
    });

    await tx.notifications.create({
      data: {
        user_id: proposal.lead_researcher_id,
        title: "Verifikasi Administrasi Ditarik",
        message: `Verifikasi administrasi proposal "${proposal.title}" ditarik kembali oleh Ketua LPPM dan akan diperiksa ulang.${alasan ? ` Catatan: ${alasan}` : ""}`,
      },
    });

    return result;
  });

  void recordAudit({
    userId,
    modul: "Proposal",
    aksi: "REVOKE",
    objek: `Tarik verifikasi administrasi proposal: ${proposal.title}`,
    objekId: proposalId,
    status: "SUCCESS",
  });

  return {
    message:
      "Verifikasi administrasi ditarik. Proposal kembali ke antrean verifikasi.",
    data: updated,
  };
};
