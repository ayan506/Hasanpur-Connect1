import crypto from "crypto";

const MASTER_KEY = "7777000077";

export function verifyAdminCredentials(
  username: string,
  password: string,
  masterKey: string,
): boolean {
  const expectedUsername = process.env.ADMIN_USERNAME || "admin";
  const expectedPassword = process.env.ADMIN_PASSWORD || "admin123";
  return (
    username === expectedUsername &&
    password === expectedPassword &&
    masterKey === MASTER_KEY
  );
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function generateId(): string {
  return crypto.randomUUID();
}
