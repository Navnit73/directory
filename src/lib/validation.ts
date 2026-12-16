// Input validation at the trust boundary. Pure, so it is unit tested (tests/*.test.ts).
import { CATEGORIES, PLATFORMS, PRICING, type PricingValue } from "./catalog.ts";

export type ProductInput = {
  name: string;
  tagline: string;
  description: string;
  websiteUrl: string;
  logoUrl: string;
  screenshots: string[];
  categorySlug: string;
  tags: string[];
  platforms: string[];
  pricing: PricingValue;
};

type Result<T> = { ok: true; data: T } | { ok: false; error: string };

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export function normalizeWebUrl(raw: unknown): string | null {
  let s = str(raw);
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!u.hostname.includes(".") || u.username || u.password) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/** Only images uploaded to our own Cloudinary account are accepted. */
export function isOwnImageUrl(url: unknown, cloudName: string): url is string {
  return (
    typeof url === "string" &&
    !!cloudName &&
    url.startsWith(`https://res.cloudinary.com/${cloudName}/image/upload/`) &&
    url.length < 500 &&
    !/[\s"'<>]/.test(url)
  );
}

export function validateProduct(body: unknown, cloudName: string): Result<ProductInput> {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const name = str(b.name);
  const tagline = str(b.tagline);
  const description = str(b.description);

  if (name.length < 2 || name.length > 60) return { ok: false, error: "Name must be 2 to 60 characters" };
  if (tagline.length < 10 || tagline.length > 90) return { ok: false, error: "Tagline must be 10 to 90 characters" };
  if (description.length < 50 || description.length > 3000)
    return { ok: false, error: "Description must be 50 to 3000 characters" };

  const websiteUrl = normalizeWebUrl(b.websiteUrl);
  if (!websiteUrl) return { ok: false, error: "Enter a valid website URL" };

  if (!isOwnImageUrl(b.logoUrl, cloudName)) return { ok: false, error: "Upload a logo" };

  const shots = Array.isArray(b.screenshots) ? b.screenshots : [];
  if (shots.length < 1 || shots.length > 6) return { ok: false, error: "Add 1 to 6 screenshots" };
  if (!shots.every((s) => isOwnImageUrl(s, cloudName))) return { ok: false, error: "Screenshots must be uploaded here" };

  const categorySlug = str(b.categorySlug);
  if (!CATEGORIES.some((c) => c.slug === categorySlug)) return { ok: false, error: "Pick a category" };

  const rawTags = Array.isArray(b.tags) ? b.tags : [];
  const tags = [...new Set(rawTags.map((t) => str(t).toLowerCase().replace(/\s+/g, "-")).filter(Boolean))];
  if (tags.length > 5) return { ok: false, error: "Use at most 5 tags" };
  if (!tags.every((t) => /^[a-z0-9][a-z0-9-]{0,23}$/.test(t)))
    return { ok: false, error: "Tags use letters, numbers and dashes, up to 24 characters" };

  const rawPlatforms = Array.isArray(b.platforms) ? b.platforms : [];
  const platforms = [...new Set(rawPlatforms.map(str))];
  if (platforms.length < 1 || !platforms.every((p) => PLATFORMS.some((x) => x.value === p)))
    return { ok: false, error: "Pick at least one platform" };

  const pricing = str(b.pricing) as PricingValue;
  if (!PRICING.some((p) => p.value === pricing)) return { ok: false, error: "Pick a pricing model" };

  return {
    ok: true,
    data: { name, tagline, description, websiteUrl, logoUrl: b.logoUrl as string, screenshots: shots as string[], categorySlug, tags, platforms, pricing },
  };
}

export function validateSignup(body: unknown): Result<{ email: string; name: string; username: string; password: string }> {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const email = str(b.email).toLowerCase();
  const name = str(b.name);
  const username = str(b.username).toLowerCase();
  const password = typeof b.password === "string" ? b.password : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return { ok: false, error: "Enter a valid email" };
  if (name.length < 1 || name.length > 60) return { ok: false, error: "Enter your name" };
  if (!/^[a-z0-9_]{3,24}$/.test(username)) return { ok: false, error: "Username: 3 to 24 letters, numbers or underscores" };
  if (password.length < 8 || password.length > 128) return { ok: false, error: "Password must be at least 8 characters" };
  return { ok: true, data: { email, name, username, password } };
}

/** Only same-site paths; "//x" and "/\\x" are read by browsers as other hosts. */
export function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return "/";
  try {
    const u = new URL(raw, "http://same.invalid");
    return u.host === "same.invalid" ? u.pathname + u.search : "/";
  } catch {
    return "/";
  }
}
