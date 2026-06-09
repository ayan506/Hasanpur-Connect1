import { db } from "@workspace/db";
import { businessMilestonesTable, businessesTable, enquiriesTable, reviewsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { sendEmail } from "./send-email";

const MILESTONE_EMAILS: Record<string, { subject: string; body: (biz: string, url: string) => string }> = {
  first_approved: {
    subject: "🎉 Your business is now live!",
    body: (biz, url) => `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
      <h2 style="color:#ea5c29">🎉 Congratulations! Your business is live on Hasanpur Connect</h2>
      <p>Great news! <strong>${biz}</strong> has been approved and is now visible to thousands of people in Hasanpur.</p>
      <p><a href="${url}" style="background:#ea5c29;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600">View Your Listing →</a></p>
      <p style="color:#6b7280;font-size:13px;margin-top:20px">Share your listing with your customers and ask them to leave a review!</p>
    </div>`,
  },
  views_100: {
    subject: "🔥 100 people viewed your business!",
    body: (biz, url) => `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
      <h2 style="color:#ea5c29">🔥 You hit 100 views!</h2>
      <p><strong>${biz}</strong> has been viewed 100 times on Hasanpur Connect. People are discovering you!</p>
      <p><a href="${url}" style="background:#ea5c29;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600">View Your Listing →</a></p>
    </div>`,
  },
  views_500: {
    subject: "🚀 500 views milestone reached!",
    body: (biz, url) => `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
      <h2 style="color:#ea5c29">🚀 500 Views!</h2>
      <p><strong>${biz}</strong> has reached 500 total views on Hasanpur Connect. You're growing fast!</p>
      <p><a href="${url}" style="background:#ea5c29;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600">View Your Listing →</a></p>
    </div>`,
  },
  first_enquiry: {
    subject: "📩 Someone is interested in your business!",
    body: (biz, url) => `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
      <h2 style="color:#ea5c29">📩 First Enquiry Received!</h2>
      <p>Someone sent their first enquiry to <strong>${biz}</strong> on Hasanpur Connect. Log in to your dashboard to see who's interested!</p>
      <p><a href="${url}/dashboard" style="background:#ea5c29;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600">View Enquiry →</a></p>
    </div>`,
  },
  first_review: {
    subject: "⭐ You got your first review!",
    body: (biz, url) => `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
      <h2 style="color:#ea5c29">⭐ First Review!</h2>
      <p><strong>${biz}</strong> just received its first customer review on Hasanpur Connect. Reviews help build trust!</p>
      <p><a href="${url}" style="background:#ea5c29;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600">View Your Listing →</a></p>
    </div>`,
  },
  days_30: {
    subject: "📅 1 month on Hasanpur Connect!",
    body: (biz, url) => `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
      <h2 style="color:#ea5c29">📅 1 Month Live!</h2>
      <p>Congratulations! <strong>${biz}</strong> has been live on Hasanpur Connect for 30 days. Thank you for being part of our community!</p>
      <p><a href="${url}/dashboard" style="background:#ea5c29;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600">View Your Dashboard →</a></p>
    </div>`,
  },
};

async function isMilestoneAlreadySent(businessId: number, milestoneKey: string): Promise<boolean> {
  const rows = await db
    .select({ id: businessMilestonesTable.id })
    .from(businessMilestonesTable)
    .where(and(
      eq(businessMilestonesTable.businessId, businessId),
      eq(businessMilestonesTable.milestoneKey, milestoneKey),
    ))
    .limit(1);
  return rows.length > 0;
}

async function recordAndSendMilestone(
  businessId: number,
  milestoneKey: string,
  ownerEmail: string,
  businessName: string,
): Promise<void> {
  const alreadySent = await isMilestoneAlreadySent(businessId, milestoneKey);
  if (alreadySent) return;

  await db.insert(businessMilestonesTable).values({ businessId, milestoneKey });

  const config = MILESTONE_EMAILS[milestoneKey];
  if (!config) return;

  const siteUrl = process.env.SITE_URL ?? "";
  const listingUrl = `${siteUrl}/business/${businessName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  await sendEmail({
    to: ownerEmail,
    subject: config.subject,
    html: config.body(businessName, listingUrl),
  });
}

export async function checkViewMilestones(businessId: number): Promise<void> {
  const [biz] = await db
    .select({ viewCount: businessesTable.viewCount, ownerEmail: businessesTable.ownerEmail, name: businessesTable.name })
    .from(businessesTable)
    .where(eq(businessesTable.id, businessId));
  if (!biz?.ownerEmail) return;

  const viewCount = biz.viewCount ?? 0;
  if (viewCount >= 100) {
    await recordAndSendMilestone(businessId, "views_100", biz.ownerEmail, biz.name);
  }
  if (viewCount >= 500) {
    await recordAndSendMilestone(businessId, "views_500", biz.ownerEmail, biz.name);
  }
}

export async function checkEnquiryMilestone(businessId: number): Promise<void> {
  const [biz] = await db
    .select({ ownerEmail: businessesTable.ownerEmail, name: businessesTable.name })
    .from(businessesTable)
    .where(eq(businessesTable.id, businessId));
  if (!biz?.ownerEmail) return;

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(enquiriesTable)
    .where(eq(enquiriesTable.businessId, businessId));

  if (total >= 1) {
    await recordAndSendMilestone(businessId, "first_enquiry", biz.ownerEmail, biz.name);
  }
}

export async function checkReviewMilestone(businessId: number): Promise<void> {
  const [biz] = await db
    .select({ ownerEmail: businessesTable.ownerEmail, name: businessesTable.name })
    .from(businessesTable)
    .where(eq(businessesTable.id, businessId));
  if (!biz?.ownerEmail) return;

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(reviewsTable)
    .where(and(eq(reviewsTable.businessId, businessId), eq(reviewsTable.status, "approved")));

  if (total >= 1) {
    await recordAndSendMilestone(businessId, "first_review", biz.ownerEmail, biz.name);
  }
}

export async function checkApprovalMilestone(businessId: number): Promise<void> {
  const [biz] = await db
    .select({ ownerEmail: businessesTable.ownerEmail, name: businessesTable.name })
    .from(businessesTable)
    .where(eq(businessesTable.id, businessId));
  if (!biz?.ownerEmail) return;
  await recordAndSendMilestone(businessId, "first_approved", biz.ownerEmail, biz.name);
}

export async function check30DayMilestones(): Promise<void> {
  // Run hourly — finds all businesses approved 30 days ago that haven't got the milestone yet
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const candidates = await db
    .select({ id: businessesTable.id, ownerEmail: businessesTable.ownerEmail, name: businessesTable.name, createdAt: businessesTable.createdAt })
    .from(businessesTable)
    .where(eq(businessesTable.status, "approved"));

  for (const biz of candidates) {
    if (!biz.ownerEmail || !biz.createdAt) continue;
    if (biz.createdAt <= thirtyDaysAgo) {
      await recordAndSendMilestone(biz.id, "days_30", biz.ownerEmail, biz.name);
    }
  }
}
