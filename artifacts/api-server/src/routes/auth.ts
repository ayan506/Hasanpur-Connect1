import { Router } from "express";
import { db } from "@workspace/db";
import { adminSessionsTable, adminLoginHistoryTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { verifyAdminCredentials, generateSessionToken, generateId, hashPassword, verifyPassword } from "../lib/auth";
import { requireAdminAuth } from "../middlewares/adminAuth";
import { sendEmail } from "../email/send-email";

const router = Router();

const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;

router.post("/admin/login", async (req, res) => {
  const { username, password, masterKey } = req.body;
  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.socket.remoteAddress || "";
  const userAgent = req.headers["user-agent"] || "";

  const success = verifyAdminCredentials(username || "", password || "", masterKey || "");

  const historyId = generateId();
  if (success) {
    const token = generateSessionToken();
    const sessionId = generateId();
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

    await db.insert(adminSessionsTable).values({
      id: sessionId,
      token,
      ipAddress: ip,
      userAgent,
      expiresAt,
    });

    await db.insert(adminLoginHistoryTable).values({
      id: historyId,
      ipAddress: ip,
      userAgent,
      success: true,
      sessionToken: token,
    });

    // Email #8 — Admin login alert
    if (process.env.ADMIN_EMAIL) {
      const loginTime = new Date().toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "full",
        timeStyle: "short",
      });
      sendEmail({
        to: process.env.ADMIN_EMAIL,
        subject: `New admin login detected`,
        html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
          <h2 style="color:#ea5c29">New Admin Login Detected</h2>
          <p>A successful login to the Hasanpur Connect admin panel was recorded.</p>
          <table style="width:100%;border-collapse:collapse;margin:12px 0">
            <tr><td style="padding:8px;font-weight:600;border:1px solid #e5e7eb">Time (IST)</td><td style="padding:8px;border:1px solid #e5e7eb">${loginTime}</td></tr>
            <tr><td style="padding:8px;font-weight:600;border:1px solid #e5e7eb">IP Address</td><td style="padding:8px;border:1px solid #e5e7eb">${ip || "Unknown"}</td></tr>
            <tr><td style="padding:8px;font-weight:600;border:1px solid #e5e7eb">Browser / Device</td><td style="padding:8px;border:1px solid #e5e7eb">${userAgent || "Unknown"}</td></tr>
          </table>
          <p style="color:#dc2626;font-size:13px">If this was not you, please revoke this session immediately from the admin panel.</p>
        </div>`,
      }).catch(() => {});
    }

    return res.json({ token, expiresAt: expiresAt.toISOString() });
  } else {
    await db.insert(adminLoginHistoryTable).values({
      id: historyId,
      ipAddress: ip,
      userAgent,
      success: false,
    });
    return res.status(401).json({ error: "Invalid credentials" });
  }
});

router.post("/admin/logout", requireAdminAuth, async (req, res) => {
  const token = req.headers["x-admin-token"] as string;
  await db.update(adminSessionsTable).set({ isRevoked: true }).where(eq(adminSessionsTable.token, token));
  return res.json({ ok: true });
});

router.get("/admin/sessions", requireAdminAuth, async (_req, res) => {
  const sessions = await db.select().from(adminSessionsTable)
    .where(eq(adminSessionsTable.isRevoked, false))
    .orderBy(desc(adminSessionsTable.createdAt));
  return res.json(sessions.map((s) => ({
    ...s,
    createdAt: s.createdAt?.toISOString(),
    expiresAt: s.expiresAt?.toISOString(),
  })));
});

router.delete("/admin/sessions/:id", requireAdminAuth, async (req, res) => {
  await db.update(adminSessionsTable).set({ isRevoked: true }).where(eq(adminSessionsTable.id, String(req.params.id)));
  return res.json({ ok: true });
});

router.get("/admin/login-history", requireAdminAuth, async (_req, res) => {
  const history = await db.select().from(adminLoginHistoryTable)
    .orderBy(desc(adminLoginHistoryTable.createdAt))
    .limit(100);
  return res.json(history.map((h) => ({ ...h, createdAt: h.createdAt?.toISOString() })));
});

router.get("/admin/verify", requireAdminAuth, async (_req, res) => {
  return res.json({ ok: true });
});

// POST /api/auth/register-owner — create account with hashed password
router.post("/auth/register-owner", async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: "email and password are required" });
  if (typeof password !== "string" || password.length < 6)
    return res.status(400).json({ error: "Password must be at least 6 characters" });

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    const user = existing[0];
    if (user.passwordHash) {
      return res.status(409).json({ error: "An account with this email already exists. Please log in." });
    }
    // Existing account with no password — set the password now
    const passwordHash = await hashPassword(password);
    const [updated] = await db.update(usersTable)
      .set({ passwordHash, name: name ?? user.name })
      .where(eq(usersTable.id, user.id))
      .returning();
    return res.json({ id: updated.id, email: updated.email, name: updated.name, role: updated.role });
  }

  const passwordHash = await hashPassword(password);
  const [user] = await db.insert(usersTable).values({
    id: generateId(),
    email,
    name: name ?? null,
    role: "business_owner",
    passwordHash,
  }).returning();
  return res.status(201).json({ id: user.id, email: user.email, name: user.name, role: user.role });
});

// POST /api/auth/login — verify email + password
router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user) return res.status(401).json({ error: "Invalid email or password" });
  if (user.isSuspended) return res.status(403).json({ error: "Your account has been suspended. Please contact support." });
  if (!user.passwordHash) return res.status(403).json({ error: "no_password" });

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: "Invalid email or password" });

  return res.json({ id: user.id, email: user.email, name: user.name, role: user.role });
});

export default router;
