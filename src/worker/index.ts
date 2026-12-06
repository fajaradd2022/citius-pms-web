/**
 * Worker latar Citius PMS (PRD §13.1 "Antrian job: pg-boss"). Jalankan: `npm run worker`.
 * - Jadwal cron lewat pg-boss (tersimpan di PostgreSQL, aman untuk banyak instance).
 * - Antrean WA & webhook dibaca dari tabel outbox setiap 5 detik.
 */
import { PgBoss } from "pg-boss";
import { cardDueReminders, creditRollover, dailyDigest, housekeeping, processOutbox, processWebhooks, slaTick } from "@/server/jobs";

const TZ = "Asia/Jakarta";
const JOBS: { name: string; cron: string; run: () => Promise<unknown> }[] = [
  { name: "sla-tick", cron: "* * * * *", run: () => slaTick() },
  { name: "card-due", cron: "0 8 * * 1-5", run: () => cardDueReminders() },
  { name: "daily-digest", cron: "0 8 * * 1-5", run: () => dailyDigest() },
  { name: "credit-rollover", cron: "10 0 * * *", run: () => creditRollover() },
  { name: "housekeeping", cron: "30 2 * * *", run: () => housekeeping() },
];

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diisi");
  const boss = new PgBoss({ connectionString: url, schema: "pgboss" });
  boss.on("error", (e) => console.error("[pg-boss]", e));
  await boss.start();

  for (const job of JOBS) {
    await boss.createQueue(job.name);
    await boss.schedule(job.name, job.cron, null, { tz: TZ });
    await boss.work(job.name, async () => {
      const t = Date.now();
      await job.run();
      if (job.name !== "sla-tick") console.log(`[job] ${job.name} selesai ${Date.now() - t}ms`);
    });
  }

  let busy = false;
  const loop = setInterval(async () => {
    if (busy) return;
    busy = true;
    try {
      await processOutbox();
      await processWebhooks();
    } catch (e) {
      console.error("[outbox]", e);
    } finally {
      busy = false;
    }
  }, 5_000);

  console.log(`✓ Worker jalan (WA: ${process.env.WAHA_URL ? process.env.WAHA_URL : "dry-run"})`);
  const shutdown = async () => {
    clearInterval(loop);
    await boss.stop();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
