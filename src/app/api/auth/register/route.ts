import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createSessionToken } from "@/lib/auth";
import { sendWelcomeEmail } from "@/lib/resend";

export async function POST(req: Request) {
  try {
    const { email, name, username, displayName, bio, websiteUrl } = await req.json();

    if (!email || !username || !displayName) {
      return NextResponse.json(
        { error: "Email, username, and display name are required." },
        { status: 400 }
      );
    }

    const cleanUsername = username.toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (cleanUsername.length < 3) {
      return NextResponse.json(
        { error: "Username must be at least 3 alphanumeric characters." },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please log in." },
        { status: 400 }
      );
    }

    const existingProfile = await prisma.profile.findUnique({
      where: { username: cleanUsername },
    });
    if (existingProfile) {
      return NextResponse.json(
        { error: "Username is already taken. Please choose another." },
        { status: 400 }
      );
    }

    const user = await prisma.user.create({
      data: {
        email,
        name: name || displayName,
        profile: {
          create: {
            username: cleanUsername,
            displayName,
            bio: bio || null,
            websiteUrl: websiteUrl || null,
          },
        },
      },
      include: {
        profile: true,
      },
    });

    // Send welcome email asynchronously
    sendWelcomeEmail(user.email, user.profile?.displayName || user.name || "Builder");

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      username: user.profile!.username,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        profile: user.profile,
      },
    });

    response.cookies.set("tms_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });

    return response;
  } catch (error) {
    console.error("Register API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
