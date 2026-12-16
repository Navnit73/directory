import { SITE } from "./site.ts";

const bareHost = (u: string) => new URL(u).host.replace(/^www\./, "");

/** True if the HTML has an <a> to `target`'s host without nofollow/ugc/sponsored. */
export function hasDofollowLink(html: string, target: string): boolean {
  const host = bareHost(target);
  for (const [tag] of html.matchAll(/<a\b[^>]*>/gi)) {
    const href = /\bhref\s*=\s*["']?([^"'\s>]+)/i.exec(tag)?.[1];
    if (!href) continue;
    try {
      if (bareHost(href) !== host) continue;
    } catch {
      continue; // relative or malformed href
    }
    const rel = /\brel\s*=\s*["']?([^"'>]+)/i.exec(tag)?.[1] ?? "";
    if (!/\b(nofollow|ugc|sponsored)\b/i.test(rel)) return true;
  }
  return false;
}

/** true/false when the page was read; null when it could not be reached (don't punish a blip). */
// shortcut: reads server HTML only, so a link injected by client-side JS is not seen; use a headless browser if makers hit this.
export async function checkBacklink(websiteUrl: string): Promise<boolean | null> {
  try {
    const res = await fetch(websiteUrl, { signal: AbortSignal.timeout(10_000), headers: { "user-agent": `${SITE.name} backlink check` } });
    if (!res.ok) return null;
    return hasDofollowLink((await res.text()).slice(0, 3_000_000), SITE.url);
  } catch {
    return null;
  }
}

export const backlinkSnippet = () => `<a href="${SITE.url}">Featured on ${SITE.name}</a>`;
