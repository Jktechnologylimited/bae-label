import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { enforceRateLimit } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  // Unauthenticated endpoint that sends mail — without this it is an open
  // relay into the site owner's inbox.
  const limited = enforceRateLimit(req, "contact", 5, 60 * 60 * 1000);
  if (limited) return limited;

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const subject = typeof body?.subject === "string" ? body.subject.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!name || !email || !subject || !message) {
    return NextResponse.json({ error: "All fields are required." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }
  if (name.length > 120 || email.length > 254 || subject.length > 200 || message.length > 5000) {
    return NextResponse.json({ error: "That message is too long — please shorten it and try again." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "The contact form is temporarily unavailable." }, { status: 503 });
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM ?? "BAE <noreply@bae.band>",
      to: process.env.RESEND_NOTIFY_TO ?? "info@bae.band",
      replyTo: email,
      subject: `[BAE Contact] ${subject}`,
      text: `From: ${name} <${email}>\n\n${message}`,
    });

    if (error) {
      console.error("[contact] email provider rejected the message", error.name);
      return NextResponse.json({ error: "We couldn't send your message. Please try again later." }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact] error", err);
    return NextResponse.json({ error: "We couldn't send your message. Please try again later." }, { status: 502 });
  }
}
