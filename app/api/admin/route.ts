import { NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_COOKIE, adminIsConfigured, createAdminSession, verifyAdminSession, verifyCredentials } from "@/lib/admin-auth";
import { contentSchema, PortfolioStorageNotConfiguredError, readPortfolioContent, savePortfolioContent } from "@/lib/portfolio-content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const loginSchema = z.object({ action: z.literal("login"), username: z.string().min(1).max(120), password: z.string().min(1).max(300) });
const actionSchema = z.discriminatedUnion("action", [loginSchema, z.object({ action: z.literal("logout") }), z.object({ action: z.literal("save"), content: contentSchema })]);
const recentLogins = new Map<string, number[]>();

function isSameOrigin(request: Request) {
  const originHeader = request.headers.get("origin");
  if (!originHeader) return false;
  try {
    const origin = new URL(originHeader);
    const requestUrl = new URL(request.url);
    const forwardedHosts = request.headers.get("x-forwarded-host")?.split(",").map((value) => value.trim()).filter(Boolean) || [];
    const hosts = new Set([request.headers.get("host"), ...forwardedHosts].filter((value): value is string => Boolean(value)).map((value) => value.toLowerCase()));
    const forwardedProtocols = request.headers.get("x-forwarded-proto")?.split(",").map((value) => value.trim().toLowerCase()).filter(Boolean) || [];
    const protocols = new Set([requestUrl.protocol.slice(0, -1).toLowerCase(), ...forwardedProtocols]);
    return hosts.has(origin.host.toLowerCase()) && protocols.has(origin.protocol.slice(0, -1).toLowerCase());
  } catch {
    return false;
  }
}

function authed(request: Request) {
  const token = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${ADMIN_COOKIE}=`))?.slice(ADMIN_COOKIE.length + 1);
  return verifyAdminSession(token ? decodeURIComponent(token) : undefined);
}

export async function GET(request: Request) {
  if (!adminIsConfigured()) return NextResponse.json({ error: "Admin setup is incomplete. Configure the ADMIN_* variables on the server." }, { status: 503 });
  if (!authed(request)) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  return NextResponse.json(await readPortfolioContent(), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Request origin rejected." }, { status: 403 });
  if (!adminIsConfigured()) return NextResponse.json({ error: "Admin setup is incomplete. Configure the ADMIN_* variables on the server." }, { status: 503 });
  let raw: unknown;
  try { raw = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const parsed = actionSchema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "Check the submitted fields and try again." }, { status: 400 });

  if (parsed.data.action === "login") {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const recent = (recentLogins.get(ip) || []).filter((time) => now - time < 15 * 60_000);
    if (recent.length >= 8) return NextResponse.json({ error: "Too many sign-in attempts. Try again in 15 minutes." }, { status: 429 });
    recent.push(now); recentLogins.set(ip, recent);
    if (!verifyCredentials(parsed.data.username, parsed.data.password)) return NextResponse.json({ error: "Username or password is incorrect." }, { status: 401 });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE, createAdminSession(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 8 * 60 * 60 });
    return response;
  }

  if (parsed.data.action === "logout") {
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
    return response;
  }

  if (!authed(request)) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  try { return NextResponse.json(await savePortfolioContent(parsed.data.content), { headers: { "Cache-Control": "no-store" } }); }
  catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "The content did not pass validation." }, { status: 400 });
    if (error instanceof PortfolioStorageNotConfiguredError) return NextResponse.json({ error: error.message }, { status: 503 });
    return NextResponse.json({ error: "Could not save content. Check server file permissions." }, { status: 500 });
  }
}
