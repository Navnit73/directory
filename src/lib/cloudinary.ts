import { createHash } from "node:crypto";

export const UPLOAD_FOLDER = "products";
export const ALLOWED_FORMATS = "png,jpg,jpeg,webp,gif"; // no svg: it can carry script

/** Cloudinary signature: sha1 of the sorted params joined as k=v&k=v, followed by the API secret. */
export function signParams(params: Record<string, string | number>, apiSecret: string): string {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(toSign + apiSecret).digest("hex");
}

export const cloudName = () => process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "";
