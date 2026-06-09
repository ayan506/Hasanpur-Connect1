import { db } from "@workspace/db";
import { businessesTable, enquiriesTable, reviewsTable, categoriesTable } from "@workspace/db";
import { eq, sql, gte, desc } from "drizzle-orm";
import { sendEmail } from "./send-email";

const REPORT_KEY = "weekly_report_last_sent";
const reportSentDates = new Map<string, Date>();

export async function sendWeeklyReportIfDue(): Promise<void> {
  if (!process.env.ADMIN_EMAIL) return;

  const now = new Date();
  // IST = UTC+5:30
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istNow = new Date(now.getTime() + istOffsetMs);
  const dayOfWeek = istNow.getUTCDay(); // 1 = Monday
  const hourIST = istNow.getUTCHours();

  if (dayOfWeek !== 1 || hourIST !== 8) return;

  // Deduplicate: only send once per Monday
  const todayKey = istNow.toISOString().slice(0, 10);
  const lastSent = reportSentDates.get(REPORT_KEY);
  if (lastSent) {
    const lastKey = new Date(lastSent.getTime() + istOffsetMs).toISOString().slice(0, 10);
    if (lastKey === todayKey) return;
  }

  try {
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [{ total: totalViews }] = await db
      .select({ total: sql<number>`coalesce(sum(view_count),0)::int` })
      .from(businessesTable);

    const [{ total: newListings }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(businessesTable)
      .where(gte(businessesTable.createdAt, sevenDaysAgo));

    const [{ total: pendingApprovals }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(businessesTable)
      .where(eq(businessesTable.status, "pending"));

    const [{ total: totalEnquiries }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(enquiriesTable)
      .where(gte(enquiriesTable.createdAt, sevenDaysAgo));

    const catStats = await db
      .select({ categoryId: businessesTable.categoryId, count: sql<number>`count(*)::int` })
      .from(businessesTable)
      .where(eq(businessesTable.status, "approved"))
      .groupBy(businessesTable.categoryId)
      .orderBy(sql`count(*) desc`)
      .limit(1);

    const cats = await db.select().from(categoriesTable);
    const catMap = new Map(cats.map((c) => [c.id, c.name]));
    const topCategory = catStats[0] ? (catMap.get(catStats[0].categoryId) ?? "N/A") : "N/A";

    const dateFrom = sevenDaysAgo.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    const dateTo = now.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

    const siteUrl = process.env.SITE_URL ?? "";
    const html = `
<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
  <h2 style="color:#ea5c29">📅 Weekly Report — ${dateFrom} to ${dateTo}</h2>
  <table style="width:100%;border-collapse:collapse;margin:16px 0">
    <tr style="background:#f9f5f2">
      <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600">Metric</td>
      <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600">This Week</td>
    </tr>
    <tr>
      <td style="padding:10px 14px;border:1px solid #e5e7eb">Total Views (all time)</td>
      <td style="padding:10px 14px;border:1px solid #e5e7eb">${totalViews}</td>
    </tr>
    <tr style="background:#f9f5f2">
      <td style="padding:10px 14px;border:1px solid #e5e7eb">New Enquiries</td>
      <td style="padding:10px 14px;border:1px solid #e5e7eb">${totalEnquiries}</td>
    </tr>
    <tr>
      <td style="padding:10px 14px;border:1px solid #e5e7eb">New Listings Submitted</td>
      <td style="padding:10px 14px;border:1px solid #e5e7eb">${newListings}</td>
    </tr>
    <tr style="background:#f9f5f2">
      <td style="padding:10px 14px;border:1px solid #e5e7eb">Pending Approvals</td>
      <td style="padding:10px 14px;border:1px solid #e5e7eb"><strong style="color:#d97706">${pendingApprovals}</strong></td>
    </tr>
    <tr>
      <td style="padding:10px 14px;border:1px solid #e5e7eb">Top Category</td>
      <td style="padding:10px 14px;border:1px solid #e5e7eb">${topCategory}</td>
    </tr>
  </table>
  ${pendingApprovals > 0 ? `<p style="background:#fef3c7;border:1px solid #fcd34d;padding:12px;border-radius:6px">⚠️ <strong>${pendingApprovals} listing(s) awaiting approval.</strong> <a href="${siteUrl}/admin" style="color:#ea5c29">Review in Admin Panel →</a></p>` : ""}
  <p style="margin-top:24px"><a href="${siteUrl}/admin" style="background:#ea5c29;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600">Open Admin Panel</a></p>
  <p style="color:#9ca3af;font-size:12px;margin-top:24px">Hasanpur Connect · Weekly automated report</p>
</div>`;

    await sendEmail({
      to: process.env.ADMIN_EMAIL,
      subject: `📅 Weekly Report — ${dateFrom} to ${dateTo}`,
      html,
    });

    reportSentDates.set(REPORT_KEY, now);
  } catch (err) {
    console.error("Weekly report failed:", err);
  }
}

export function startWeeklyCron(): void {
  // Check every hour if it's time to send weekly report
  setInterval(() => {
    sendWeeklyReportIfDue().catch((e) => console.error("Weekly cron error:", e));
  }, 60 * 60 * 1000);

  // Also check on startup
  sendWeeklyReportIfDue().catch((e) => console.error("Weekly cron startup check error:", e));
}
