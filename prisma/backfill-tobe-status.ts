import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { ProposalStatus, ReviewSide } from "../src/generated/prisma/enums";

const prisma = new PrismaClient();

const hasDryRunFlag = process.argv.includes("--dry-run");
const hasExecuteFlag = process.argv.includes("--execute");

if (hasDryRunFlag && hasExecuteFlag) {
  console.error("Gunakan salah satu flag saja: --dry-run atau --execute.");
  process.exit(1);
}

const isExecute = hasExecuteFlag && !hasDryRunFlag;

/**
 * Backfill idempoten To-Be alur penelitian:
 * Proposal non-terminal yang sudah mendapat `review_side = APPROVED` dari
 * reviewer ilmiah namun statusnya masih tertahan (mis. SUBMITTED /
 * ADMIN_REVISION / UNDER_REVIEW / ADMIN_VERIFIED / REVISION) disinkronkan
 * ke `REVIEW_DONE` agar langsung masuk tahap keputusan Ketua LPPM.
 *
 * Cek tanpa mengubah database (--dry-run):
 *   npx ts-node -r dotenv/config prisma/backfill-tobe-status.ts --dry-run
 *
 * Eksekusi ke database:
 *   npx ts-node -r dotenv/config prisma/backfill-tobe-status.ts --execute
 */
async function main() {
  const candidates = await prisma.proposals.findMany({
    where: {
      review_side: ReviewSide.APPROVED,
      status: {
        notIn: [
          ProposalStatus.DRAFT,
          ProposalStatus.REVIEW_DONE,
          ProposalStatus.ACCEPTED,
          ProposalStatus.REJECTED,
        ],
      },
    },
    select: {
      id: true,
      title: true,
      status: true,
      admin_side: true,
      review_side: true,
      admin_verifier_id: true,
    },
    orderBy: { id: "asc" },
  });

  if (candidates.length === 0) {
    console.log(
      "Tidak ada proposal non-terminal dengan review_side = APPROVED di luar status REVIEW_DONE. Database sudah sinkron.",
    );
    return;
  }

  console.log(
    `${isExecute ? "EKSEKUSI" : "DRY RUN (tidak ada data yang diubah)"} — backfill status REVIEW_DONE untuk review_side = APPROVED`,
  );
  console.log(`Total ${candidates.length} proposal terdampak:\n`);

  for (const item of candidates) {
    console.log(
      `  - [${item.id}] ${item.title} | status: ${item.status} -> REVIEW_DONE (admin_side: ${item.admin_side}, admin_verifier_id: ${item.admin_verifier_id ?? "null"})`,
    );
  }

  if (!isExecute) {
    console.log(
      "\nDry-run selesai. Jalankan ulang dengan --execute untuk menulis perubahan.",
    );
    return;
  }

  const result = await prisma.proposals.updateMany({
    where: {
      id: { in: candidates.map((item) => item.id) },
      review_side: ReviewSide.APPROVED,
      status: {
        notIn: [
          ProposalStatus.DRAFT,
          ProposalStatus.REVIEW_DONE,
          ProposalStatus.ACCEPTED,
          ProposalStatus.REJECTED,
        ],
      },
    },
    data: { status: ProposalStatus.REVIEW_DONE },
  });

  console.log(
    `\nEksekusi selesai: ${result.count} proposal diperbarui ke status REVIEW_DONE.`,
  );
}

main()
  .catch((error) => {
    console.error("Backfill gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
