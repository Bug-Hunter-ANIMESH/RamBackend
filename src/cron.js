import cron from "node-cron";
import { db } from "./db.js";
import { tasks } from "./schema.js";
import { lt } from "drizzle-orm";

export function startCleanupJob(cutoffDays = 10) {
  // Run once daily at 03:00
  cron.schedule("0 3 * * *", async () => {
    try {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - cutoffDays);
      const cutoffStr = cutoff.toISOString().split("T")[0];

      const result = await db.delete(tasks).where(lt(tasks.date, cutoffStr));
      console.log(`[cleanup] deleted tasks older than ${cutoffStr}`, result);
    } catch (err) {
      console.error("[cleanup] error", err);
    }
  });

  console.log("✅ Cleanup job scheduled (daily at 03:00)");
}
