import { Resend } from "resend";
import { SITE } from "./site";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function send(to: string, subject: string, lines: string[], link?: { href: string; label: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[email skipped: RESEND_API_KEY not set] ${to}: ${subject}`);
    return;
  }
  const html = `<div style="font-family:system-ui,sans-serif;color:#1c1917;max-width:520px">
${lines.map((l) => `<p style="font-size:15px;line-height:1.5">${esc(l)}</p>`).join("")}
${link ? `<p><a href="${esc(link.href)}" style="display:inline-block;background:#1c1917;color:#fff;padding:10px 16px;border-radius:4px;text-decoration:none">${esc(link.label)}</a></p>` : ""}
<p style="font-size:13px;color:#78716c">${esc(SITE.name)}</p></div>`;
  try {
    await new Resend(key).emails.send({
      from: process.env.EMAIL_FROM || `${SITE.name} <noreply@example.com>`,
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error("Email send failed", err); // email is best effort; never fail the request over it
  }
}

const day = (d: Date) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });

export const emails = {
  submitted: (to: string, product: string) =>
    send(to, `${product} is in review`, [`Thanks for submitting ${product}. We review every product before it launches and will email you once it is approved.`]),
  approved: (to: string, product: string, slug: string, launchDate: Date) =>
    send(to, `${product} is approved`, [`${product} launches on ${day(launchDate)} (UTC). Share the link with your users on launch day to collect upvotes.`], {
      href: `${SITE.url}/products/${slug}`,
      label: "View your launch",
    }),
  rejected: (to: string, product: string, reason: string) =>
    send(to, `${product} was not approved`, [`${product} was not approved for launch.`, `Reason: ${reason}`, "You can edit it from your dashboard and submit it again."], {
      href: `${SITE.url}/dashboard`,
      label: "Open dashboard",
    }),
  paused: (to: string, product: string) =>
    send(to, `${product} is paused`, [`We could not find the link to ${SITE.name} on your website, so ${product} is hidden for now.`, "Add the link back to your footer and it is listed again after our next check."], {
      href: `${SITE.url}/dashboard`,
      label: "See the link to add",
    }),
  paymentReceived: (to: string, product: string) =>
    send(to, `Payment received for ${product}`, [`Your instant launch for ${product} is paid. It moves to the front of the review queue and launches the day it is approved.`]),
};
