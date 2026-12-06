import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";

export const runtime = "nodejs";
const schema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.email().max(254),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(500).optional(),
});
const recent = new Map<string, number[]>();

export async function POST(request: Request) {
  let raw: unknown;
  try { raw = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "Please check the name, email, and message fields." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ ok: true });
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const timestamps = (recent.get(forwarded) || []).filter((x) => now - x < 60_000);
  if (timestamps.length >= 4) return NextResponse.json({ error: "Please wait a minute before sending another message." }, { status: 429 });
  timestamps.push(now); recent.set(forwarded, timestamps);
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, CONTACT_TO, CONTACT_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD || !CONTACT_TO || !CONTACT_FROM) {
    return NextResponse.json({ error: "Contact email is not configured yet. Please use the email link instead." }, { status: 503 });
  }
  const transporter = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT || 587), secure: Number(SMTP_PORT) === 465, auth: { user: SMTP_USER, pass: SMTP_PASSWORD } });
  try {
    await transporter.sendMail({ from: CONTACT_FROM, to: CONTACT_TO, replyTo: parsed.data.email, subject: `Portfolio message from ${parsed.data.name}`, text: `From: ${parsed.data.name} <${parsed.data.email}>\n\n${parsed.data.message}` });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Message delivery failed. Please try the email link instead." }, { status: 502 });
  }
}
