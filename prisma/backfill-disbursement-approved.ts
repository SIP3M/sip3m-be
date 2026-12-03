import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { ProposalStatus, StatusPencairanDana } from "../src/generated/prisma/enums";

const prisma = new PrismaClient();

/** Tambahkan flag `--execute` untuk benar-benar menulis ke database. */
const isExecute = process.argv.includes("--execute");

/**
 * Opsional: `--by=<userId>` untuk mencatat `disbursement_approved_by`.
 * Default: null (kolom nullable — "Disetujui Oleh" tampil "-").
 * Cari user KETUA_LPPM via tabel `users` bila ingin mengisinya.
 */
const byArg = process.argv.find((a) => a.startsWith("--by="));
const approvedBy = byArg ? Number(byArg.slice("--by=".length)) : null;

if (byArg && (!Number.isInteger(approvedBy) || (approvedBy as number) <= 0)) {
  console.error("Flag --by harus berupa angka bulat positif, contoh: --by=1");
  process.exit(1);
}

/**
 * Backfill sekali jalan: proyek dari proposal yang sudah ACCEPTED tapi
 * `disbursement_status` masih MENUNGGU_PERSETUJUAN (dihasilkan sebelum fitur
 * "satu kali approve") → disetujui otomatis supaya bisa langsung dicairkan.
 *
 * Jalankan dry-run dulu (hanya membaca, TIDAK menulis apa pun):
 *   npx ts-node -r dotenv/config prisma/backfill-disbursement-approved.ts
 *
 * Setelah hasil dry-run disetujui, eksekusi dengan:
 *   npx ts-node -r dotenv/config prisma/backfill-disbursement-approved.ts --execute
 *
 * Tambahkan pengatur pengesahan (opsional):
 *   ... --execute --by=1
 */
async function main() {
  const pendingProjects = await prisma.pengabdianProjects.findMany({
    where: {
      disbursement_status: StatusPencairanDana.MENUNGGU_PERSETUJUAN,
      proposal: { status: ProposalStatus.ACCEPTED },
    },
    select: {
      id: true,
      project_code: true,
      title: true,
      proposal: { select: { id: true, status: true } },
    },
    orderBy: { id: "asc" },
  });

  if (pendingProjects.length === 0) {
    console.log(
      "Tidak ada proyek ACCEPTED dengan status pencairan MENUNGGU_PERSETUJUAN. Tidak ada yang perlu di-backfill.",
    );
    return;
  }

  console.log(
    `${isExecute ? "🚀 EKSEKUSI" : "🔍 DRY RUN (tidak ada data yang diubah)"} — backfill pencairan satu kali approve`,
  );
  console.log(`Total ${pendingProjects.length} proyek akan disetujui anggarannya.\n`);

  for (const project of pendingProjects) {
    console.log(
      `  - [${project.id}] ${project.project_code ?? "-"} | ${project.title ?? "-"} (proposal #${project.proposal.id} ${project.proposal.status})`,
    );
  }

  if (!isExecute) {
    console.log(
      "\nDry-run selesai. Jalankan ulang dengan --execute untuk menulis perubahan.",
    );
    return;
  }

  const now = new Date();
  const result = await prisma.pengabdianProjects.updateMany({
    where: {
      disbursement_status: StatusPencairanDana.MENUNGGU_PERSETUJUAN,
      proposal: { status: ProposalStatus.ACCEPTED },
    },
    data: {
      disbursement_status: StatusPencairanDana.DISETUJUI,
      disbursement_approved_at: now,
      disbursement_approved_by: approvedBy,
    },
  });

  console.log(
    `\n✅ Eksekusi selesai: ${result.count} proyek disetujui anggarannya (disbursement_status = DISETUJUI).`,
  );
  if (approvedBy === null) {
    console.log(
      "   Catatan: disbursement_approved_by dikosongkan (tidak ada --by=<userId>).",
    );
  }
}

main()
  .catch((error) => {
    console.error("❌ Backfill gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
