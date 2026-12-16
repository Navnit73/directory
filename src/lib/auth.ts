import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./db";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "takemyspot_jwt_super_secret_key_2026_change_in_prod"
);

export interface SessionPayload {
  userId: string;
  email: string;
  role: "USER" | "ADMIN";
  username: string;
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(JWT_SECRET);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as SessionPayload;
  } catch (error) {
    return null;
  }
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("tms_session")?.value;

  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      profile: true,
    },
  });

  return user;
}

/**
 * Gets the current logged-in user or seamlessly creates a guest user account
 * without requiring explicit registration or signup forms.
 */
export async function getOrCreateGuestUser(email?: string) {
  let currentUser = await getCurrentUser();
  if (currentUser) return currentUser;

  // Create an anonymous guest user automatically
  const timestamp = Date.now();
  const randomHex = Math.random().toString(36).substring(2, 8);
  const guestEmail = email || `guest_${timestamp}_${randomHex}@takemyspot.lol`;
  const guestUsername = `spot_${randomHex}`;
  const guestName = `Challenger ${randomHex}`;

  const guestUser = await prisma.user.create({
    data: {
      email: guestEmail,
      name: guestName,
      role: "USER",
      profile: {
        create: {
          username: guestUsername,
          displayName: guestName,
          bio: "Independent Challenger",
        },
      },
    },
    include: {
      profile: true,
    },
  });

  try {
    const token = await createSessionToken({
      userId: guestUser.id,
      email: guestUser.email,
      role: "USER",
      username: guestUsername,
    });

    const cookieStore = await cookies();
    cookieStore.set("tms_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
  } catch (err) {
    console.error("Failed to set guest session cookie:", err);
  }

  return guestUser;
}
