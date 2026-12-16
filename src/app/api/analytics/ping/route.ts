import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

function parseBrowser(ua: string): string {
  if (!ua) return "Chrome";
  if (ua.includes("Twitter") || ua.includes("x.com")) return "X / Twitter In-App";
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Edg")) return "Edge";
  if (ua.includes("Safari") && !ua.includes("Chrome")) return "Safari / iOS";
  return "Chrome";
}

function parseCountry(req: Request): string {
  const cfCountry = req.headers.get("cf-ipcountry");
  if (cfCountry && cfCountry.length === 2) return cfCountry.toUpperCase();
  return "US";
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const sessionId = body.sessionId || "anonymous";
    const path = body.path || "/";
    const rawReferrer = body.referrer || req.headers.get("referer") || "Direct";
    const userAgent = req.headers.get("user-agent") || "";

    const browser = parseBrowser(userAgent);
    const country = parseCountry(req);
    const now = new Date();

    let referrer = "Direct";
    if (rawReferrer && rawReferrer !== "Direct") {
      if (rawReferrer.includes("google")) referrer = "Organic Search";
      else if (rawReferrer.includes("t.co") || rawReferrer.includes("twitter") || rawReferrer.includes("x.com")) referrer = "Organic Social (X/Twitter)";
      else referrer = "Referrals";
    }

    // 1. Record PageView event
    await prisma.pageView.create({
      data: {
        sessionId,
        path,
        referrer,
        country,
        browser,
      },
    });

    // 2. Upsert active VisitorSession heartbeat
    await prisma.visitorSession.upsert({
      where: { sessionId },
      update: {
        lastSeen: now,
        referrer,
        country,
        browser,
      },
      create: {
        sessionId,
        lastSeen: now,
        referrer,
        country,
        browser,
      },
    });

    // 3. Get actual DB live statistics
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const onlineVisitors = await prisma.visitorSession.count({
      where: {
        lastSeen: { gte: fiveMinutesAgo },
      },
    });

    const totalVisitors = await prisma.pageView.count();

    return NextResponse.json({
      success: true,
      onlineVisitors,
      totalVisitors,
    });
  } catch (error) {
    console.error("Analytics ping error:", error);
    return NextResponse.json({ error: "Failed to record analytics" }, { status: 500 });
  }
}
