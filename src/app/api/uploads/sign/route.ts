import { NextResponse } from "next/server";
import { ALLOWED_FORMATS, UPLOAD_FOLDER, cloudName, signParams } from "@/lib/cloudinary";
import { fail, rateLimited, requireUser } from "@/lib/http";

// Signs a direct browser-to-Cloudinary upload; the API secret never leaves the server.
export async function POST(req: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  if (rateLimited(req, "upload", 60, 60 * 60 * 1000)) return fail("Upload limit reached, try again later", 429);

  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName() || !apiKey || !apiSecret) return fail("Image uploads are not configured", 503);

  const params = { allowed_formats: ALLOWED_FORMATS, folder: UPLOAD_FOLDER, timestamp: Math.floor(Date.now() / 1000) };
  return NextResponse.json({ ...params, signature: signParams(params, apiSecret), apiKey, cloudName: cloudName() });
}
