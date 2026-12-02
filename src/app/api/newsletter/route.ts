import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { query } from "@/lib/db/pg";
import { enforceRateLimit } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  const limited = enforceRateLimit(req, "newsletter", 5, 60 * 60 * 1000);
  if (limited) return limited;

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }

  let added: boolean;
  try {
    const inserted = await query<{ email: string }>(
      `INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING RETURNING email`,
      [email]
    );
    added = inserted.length > 0;
  } catch (err) {
    console.error("[newsletter] could not save subscription", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (added && apiKey) {
    try {
      const resend = new Resend(apiKey);
      const { error } = await resend.emails.send({
        from: process.env.RESEND_FROM ?? "BAE <noreply@bae.band>",
        to: process.env.RESEND_NOTIFY_TO ?? "info@bae.band",
        subject: "New BAE newsletter signup",
        text: `New subscriber: ${email}`,
      });
      if (error) console.error("[newsletter] signup notification failed", error.name);
    } catch (err) {
      console.error("[newsletter] signup notification failed", err);
    }
  }

  return NextResponse.json({ ok: true });
}
