import "server-only";

import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "ahmed_portfolio_admin";
const sessionHours = 8;

export function adminIsConfigured() {
  return Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD && process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 32);
}

export function verifyCredentials(username: string, password: string) {
  const expectedUser = process.env.ADMIN_USERNAME || "";
  const expectedPassword = process.env.ADMIN_PASSWORD || "";
  const safeCompare = (a: string, b: string) => {
    const aa = Buffer.from(a); const bb = Buffer.from(b);
    return aa.length === bb.length && timingSafeEqual(aa, bb);
  };
  const userMatches = safeCompare(username, expectedUser);
  const actual = scryptSync(password, process.env.ADMIN_SESSION_SECRET || "admin-not-configured", 32);
  const expected = scryptSync(expectedPassword, process.env.ADMIN_SESSION_SECRET || "admin-not-configured", 32);
  return adminIsConfigured() && userMatches && timingSafeEqual(actual, expected);
}

export function createAdminSession() {
  const expiresAt = Math.floor(Date.now() / 1000) + sessionHours * 60 * 60;
  const payload = `${expiresAt}.${randomBytes(16).toString("hex")}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyAdminSession(token?: string) {
  if (!adminIsConfigured() || !token) return false;
  const lastDot = token.lastIndexOf(".");
  const payload = token.slice(0, lastDot);
  const signature = token.slice(lastDot + 1);
  if (!payload || !signature || !/^[0-9]+\.[a-f0-9]{32}$/.test(payload)) return false;
  const expected = Buffer.from(sign(payload)); const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;
  return Number(payload.split(".", 1)[0]) > Math.floor(Date.now() / 1000);
}

function sign(payload: string) {
  return createHmac("sha256", process.env.ADMIN_SESSION_SECRET || "").update(payload).digest("hex");
}
