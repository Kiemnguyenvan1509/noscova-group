import { NextResponse } from "next/server";
import { contactRecipients, createInquiry, getPayloadClient } from "@/lib/cms";

export const runtime = "nodejs";

/* Simple in-memory rate limit: 5 submissions / 10 min / IP (per server instance). */
const WINDOW = 10 * 60 * 1000;
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  // keep memory bounded: drop IPs whose last hit is outside the window
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] >= WINDOW) hits.delete(k);
  return recent.length > 5;
}

async function verifyTurnstile(token: string | undefined, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // not configured (development)
  if (!token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  const json = (await res.json().catch(() => ({}))) as { success?: boolean };
  return Boolean(json.success);
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  // Accept JSON (enhanced form) or a plain form POST (no-JS fallback → redirect back).
  const isForm = (req.headers.get("content-type") ?? "").includes("form");
  let body: Record<string, string>;
  try {
    const raw: unknown = isForm ? Object.fromEntries(await req.formData()) : await req.json();
    if (!raw || typeof raw !== "object") throw new Error("bad body");
    // keep only string values (files or JSON objects would break the checks below)
    body = Object.fromEntries(Object.entries(raw).filter(([, v]) => typeof v === "string")) as Record<string, string>;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const locale = body.locale === "vi" ? "vi" : "en";
  // relative on purpose: behind the reverse proxy req.url is the internal address
  const back = (ok: boolean) => new NextResponse(null, { status: 303, headers: { Location: `/${locale}/contact?sent=${ok ? 1 : 0}` } });
  const fail = (status: number, error: string) => (isForm ? back(false) : NextResponse.json({ ok: false, error }, { status }));

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (limited(ip)) return fail(429, "rate_limited");
  if (body.website) return isForm ? back(true) : NextResponse.json({ ok: true }); // honeypot: silently accept bots
  if (!(await verifyTurnstile(body["cf-turnstile-response"], ip))) return fail(403, "captcha");

  const email = String(body.email ?? "").trim();
  if (!body.name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !body.message?.trim()) return fail(422, "invalid");

  const data = {
    name: body.name.trim().slice(0, 120),
    company: (body.company ?? "").trim().slice(0, 160),
    email: email.slice(0, 160),
    phone: (body.phone ?? "").trim().slice(0, 40),
    interest: (body.interest ?? "").slice(0, 80),
    message: body.message.trim().slice(0, 5000),
    language: locale,
    status: "new",
  };

  try {
    await createInquiry(data);
  } catch (e) {
    console.error("[contact] could not save inquiry", e);
    return fail(500, "server");
  }

  // Notify the team (only when SMTP is configured)
  if (process.env.SMTP_HOST) {
    try {
      const to = await contactRecipients();
      const payload = await getPayloadClient();
      if (to.length) await payload.sendEmail({
        to,
        replyTo: data.email,
        subject: `[NOSCOVA] New inquiry — ${data.name}${data.company ? ` (${data.company})` : ""}`,
        html: `<h2>New website inquiry</h2>
          <p><b>Name:</b> ${esc(data.name)}<br/><b>Company:</b> ${esc(data.company)}<br/><b>Email:</b> ${esc(data.email)}<br/>
          <b>Phone:</b> ${esc(data.phone)}<br/><b>Interest:</b> ${esc(data.interest)}<br/><b>Language:</b> ${data.language}</p>
          <p style="white-space:pre-line">${esc(data.message)}</p>`,
      });
    } catch (e) {
      console.error("[contact] email notification failed", e);
    }
  }

  return isForm ? back(true) : NextResponse.json({ ok: true });
}
