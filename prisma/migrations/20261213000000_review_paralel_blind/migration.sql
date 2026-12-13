-- ============================================================
-- Review paralel + buta identitas — dua sisi keputusan independen
--
-- Idempoten: aman dijalankan berulang (dipakai lewat `prisma db execute`).
-- Berisi:
--   1) Enum sisi AdminSide & ReviewSide
--   2) Kolom admin_side & review_side pada proposals (default PENDING)
--   3) Backfill sisi dari riwayat keputusan (aturan konsumsi via submitted_at)
--
-- Aturan backfill (sematch dengan resolveProposalStatus di kode):
--   admin_side  : keputusan terakhir LOLOS → LOLOS;
--                 REVISI/TOLAK setelah submit terakhir → NEEDS_RESUBMIT;
--                 selainnya (termasuk TARIK_KEMBALI & sudah resubmit) → PENDING.
--   review_side : APPROVED → APPROVED (bertahan lintas resubmit);
--                 REJECTED → REJECTED;
--                 REVISION_* setelah submit terakhir → REVISION;
--                 REVISION_* sebelum resubmit (sudah basi) → PENDING.
--   status TIDAK disentuh — baris legacy (mis. REJECTED hasil TOLAK lama)
--   tetap terminal; guard antrean admin juga mengecek status non-terminal.
-- ============================================================

-- 1) Enum sisi keputusan
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'AdminSide') THEN
    CREATE TYPE "AdminSide" AS ENUM ('PENDING', 'NEEDS_RESUBMIT', 'LOLOS');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ReviewSide') THEN
    CREATE TYPE "ReviewSide" AS ENUM ('PENDING', 'REVISION', 'APPROVED', 'REJECTED');
  END IF;
END $$;

-- 2) Kolom sisi pada proposals
ALTER TABLE "proposals" ADD COLUMN IF NOT EXISTS "admin_side" "AdminSide" NOT NULL DEFAULT 'PENDING';
ALTER TABLE "proposals" ADD COLUMN IF NOT EXISTS "review_side" "ReviewSide" NOT NULL DEFAULT 'PENDING';

-- 3a) Backfill admin_side dari riwayat verifikasi administrasi terakhir
UPDATE "proposals" p
SET "admin_side" = CASE
  WHEN v."decision" = 'LOLOS' THEN 'LOLOS'::"AdminSide"
  WHEN v."decision" IN ('REVISI', 'TOLAK')
       AND v."created_at" >= COALESCE(p."submitted_at", p."created_at")
    THEN 'NEEDS_RESUBMIT'::"AdminSide"
  ELSE 'PENDING'::"AdminSide"
END
FROM (
  SELECT DISTINCT ON ("proposal_id") "proposal_id", "decision", "created_at"
  FROM "ProposalAdminVerifications"
  ORDER BY "proposal_id", "created_at" DESC, "id" DESC
) v
WHERE p."id" = v."proposal_id"
  AND p."admin_side" = 'PENDING';

-- 3b) Backfill review_side dari review final terakhir
UPDATE "proposals" p
SET "review_side" = CASE
  WHEN r."decision" = 'APPROVED' THEN 'APPROVED'::"ReviewSide"
  WHEN r."decision" = 'REJECTED' THEN 'REJECTED'::"ReviewSide"
  WHEN r."decision" IN ('REVISION_MINOR', 'REVISION_MAJOR')
       AND COALESCE(r."completed_at", r."created_at")
           >= COALESCE(p."submitted_at", p."created_at")
    THEN 'REVISION'::"ReviewSide"
  ELSE 'PENDING'::"ReviewSide"
END
FROM (
  SELECT DISTINCT ON ("proposal_id")
    "proposal_id", "decision", "completed_at", "created_at"
  FROM "ProposalReviews"
  WHERE "decision" IS NOT NULL
  ORDER BY "proposal_id", COALESCE("completed_at", "created_at") DESC, "id" DESC
) r
WHERE p."id" = r."proposal_id"
  AND p."review_side" = 'PENDING';
