# TAKE MY SPOT — Product Requirements Document

**Domain:** takemyspot.lol
**Version:** 1.0 (MVP-focused)
**Status:** Draft for build

---

## 1. Executive Summary

**One sentence:** Take My Spot is a public leaderboard where anyone can pay to outbid whoever currently holds a ranked position, turning status-seeking into a self-sustaining viral loop.

**One paragraph:** Take My Spot lets people and projects claim a public rank by paying more than the current holder. Every time someone is outbid, they're notified and tempted to pay to reclaim their spot — and because ranks are public and shareable, every payment creates content that drives new visitors, some of whom become the next payer. The platform monetizes attention and ego rather than ads or subscriptions, and it works because the product *is* the marketing.

**Elevator pitch:** "It's a leaderboard where your rank is only as safe as your wallet. Pay more than the person above you, take their spot, they get notified, they either pay to take it back or watch you enjoy the view. Everyone shares their rank because rank is bragging rights. That sharing brings the next challenger. Repeat forever."

**Why users pay:** status, bragging rights, marketing exposure for their project/brand, competitive ego, humor/meme value, FOMO of losing a spot they already have.

**Why users share:** rank is inherently a comparison, achieving/losing a rank is an emotional spike (pride or indignation), and a share card is free promotion for their own website/profile.

**Why it can go viral:** the mechanic is self-explanatory in one glance, the "someone paid money to steal my spot" narrative is inherently funny and shareable, and every transaction produces a public artifact (a new #1) that's worth talking about.

**Primary value proposition:** A public, real-money-backed way to claim "I'm #1" — for founders, creators, and projects that want visibility and bragging rights.

**Secondary value proposition:** A built-in distribution channel — since ranks are indexable and shareable, a listing on Take My Spot is cheap, self-refreshing exposure.

**Target audience:** indie hackers, startup founders, content creators, developers, meme/internet-culture communities, side-project builders.

**Business model:** Direct payment to occupy or improve a leaderboard position (pay-to-rank), fees on each transaction, plus later featured placements and custom boards.

**Competitive advantage:** Not a clone — original mechanics (rank history, "outbid me" challenge links, streak/achievement layer), sharper brand voice, and a narrower initial niche chosen for virality and low moderation risk (see Section 12) rather than trying to be a general-purpose ranking utility.

---

## 2. Product Vision

- **Long-term vision:** Become the internet's default "prove it publicly" leaderboard — a lightweight, funny, competitive status layer that any community can spin up a board for.
- **Mission:** Turn ego and competitiveness into a viral distribution engine that's actually fun to participate in, not just watch.
- **What success looks like:** People screenshot their rank unprompted; "I got outbid on Take My Spot" becomes a recognizable in-joke; repeat paying users outbid each other for months.
- **What it should NOT become:** A gambling product, a pay-to-win popularity contest with no humor, a place with no moderation, or a bloated SaaS dashboard with 40 settings pages.
- **Brand personality:** internet-native, funny, a little cocky, minimal, fast, self-aware.
- **Product principles:**
 1. The mechanic must be understood in 5 seconds.
 2. Every payment must produce something shareable.
 3. Never let the product feel like gambling or investing.
 4. Ship the smallest possible loop before adding features.
 5. Moderation is a first-class feature, not an afterthought.

---

## 3. Target Users (Personas)

| Persona | Motivation | Goal | Pain Point | Why Pay | Why Share | Why Return | Conversion Blocker |
|---|---|---|---|---|---|---|---|
| A. Competitive user | Ego, winning | Hold #1 | Losing rank is annoying | To reclaim status | To brag | Gets outbid, wants revenge | Price feels arbitrary/unfair |
| B. Indie hacker/startup owner | Exposure, traffic | Get eyes on their product | Hard to get discovered | Marketing ROI vs ads | Free promo for their link | Wants to defend visibility | Unsure of traffic value |
| C. Creator | Personal brand, clout | Public proof of popularity | Hard to quantify influence | Cheap flex content | Content for their audience | Fans push them to reclaim rank | Needs to look "cool" not "paid" |
| D. Developer | Curiosity, novelty | Test/play with the mechanic | Nothing — low stakes | Small amount, for fun | It's a novel meme | Enjoys the game | May churn after one try |
| E. Website owner | Backlink/traffic | SEO + referral clicks | Traffic acquisition cost | Cheaper than ads | Drives to their own site | Rank drop = traffic drop | Needs clear traffic proof |
| F. Curious visitor | Entertainment | Understand the joke | N/A (non-paying) | Converts when provoked | Shares "look at this weird site" | Comes back to check drama | Never sees a reason to pay |
| G. Repeat participant | Rivalry, habit | Long-term feud/rank history | Costs escalate | Sunk cost + rivalry | Drama is contentworthy | Notified on every outbid | Price ceiling too high |

---

## 4. Core Product Loop

**Journey:** Visitor → discovers leaderboard → browses → sees #1 → views listing → clicks "Take My Spot" → signs up → creates listing → pays → becomes ranked → gets share card → shares → drives visitors → gets outbid → notified → returns → outbids back.

| Stage | UI | User Action | System Action | DB Action | Analytics Event | Drop-off Risk | Optimization |
|---|---|---|---|---|---|---|---|
| Discover | Homepage/leaderboard | Land on page | Render top ranks (cached) | Read `leaderboard_entries` | `page_view` | Doesn't understand mechanic | 5-second hero clarity |
| Browse | Leaderboard list | Scroll/filter | Serve paginated ranks | Read | `leaderboard_viewed` | Boring UI | Live "recently outbid" ticker |
| View listing | Listing page | Click a profile | Render listing detail | Read `listings` | `listing_viewed` | No clear CTA | Sticky "Take My Spot" button |
| CTA | Listing page | Click "Take My Spot" | Compute min bid | Read current top bid | `outbid_cta_clicked` | Price too high | Show live minimum instantly |
| Signup | Auth modal | Enter email/OAuth | Create session | Write `users` | `signup_started/completed` | Friction | Passwordless/OAuth only |
| Create listing | Form | Fill profile fields | Validate + moderate | Write `listings` | `listing_created` | Too many fields | 3-field minimum form |
| Pay | Checkout | Enter payment | Create payment intent | Write `payments` (pending) | `checkout_started` | Payment friction | One-click saved card |
| Confirm | Webhook → success screen | Wait for confirmation | Verify webhook, update rank | Write `payments`(success), `bids`, `leaderboard_entries` | `payment_completed`, `bid_success` | Webhook delay | Optimistic UI + background confirm |
| Rank update | Rank badge | See new position | Push notification to prior holder | Write `notifications` | `rank_changed` | N/A | Real-time badge animation |
| Share | Share screen | Click share | Generate OG card | Read cached card or generate | `share_clicked/completed` | Skips sharing | Pre-filled, funny copy |
| Return loop | Notification/email | Gets outbid | Send outbid notification | Write `notifications` | `outbid` | Ignores notification | Urgency-driven copy + 1-click rebid link |

---

## 5. Information Architecture

**Public**
```
/
/leaderboards
/leaderboard/[slug]
/profile/[username]
/listing/[id]
/how-it-works
/about
/pricing
/faq
/terms
/privacy
/contact
```

**Authenticated**
```
/dashboard
/dashboard/profile
/dashboard/listings
/dashboard/payments
/dashboard/notifications
/dashboard/settings
```

**Admin**
```
/admin
/admin/users
/admin/listings
/admin/payments
/admin/refunds
/admin/reports
/admin/leaderboards
/admin/analytics
/admin/audit-log
/admin/settings
```

**Modification:** Add `/listing/[id]/history` (public rank history — strong SEO + shareability) and `/l/[slug]` as a short redirect for share links (shorter URLs share better on X/WhatsApp). Merge `/dashboard/payments` and receipts into one view to reduce dashboard sprawl for MVP. Everything else matches the proposed structure because it cleanly separates public/indexable pages (growth engine) from private account management and admin control.

---

## 6. Homepage PRD

**Header:** Logo (wordmark only, no icon needed at MVP), nav: Leaderboards · How it works · Log in · [Take a Spot] button.

**Hero:**
```
TAKE MY SPOT
"Think you deserve #1?"
[See who's on top]   [Take a spot]
```
Below the fold within 5 seconds: a live, auto-scrolling mini leaderboard (top 5, current amounts, a "outbid" flash animation) so the mechanic is visually self-explanatory without reading copy.

**Sections, in order:**
1. Hero (above)
2. Live leaderboard preview (top 5 of the flagship board, real-time price)
3. Recent activity ticker ("Sam just outbid Alex for #2 — $41")
4. How it works (3 steps, icon + one line each: Claim a spot → Get outbid → Take it back)
5. Social proof (total paid out, total listings, "X people got outbid today")
6. Viral explainer ("Why does this exist?" — self-aware, funny copy)
7. Featured/interesting listings (editorial pick, not just top payers)
8. FAQ (collapsed accordion, 5–6 questions)
9. Footer (legal links, contact, category links for SEO)

---

## 7. Leaderboard System

**Ranking algorithm:** Rank = descending order of `current_amount` per leaderboard. Position is derived at read-time from a cached sorted set (Redis `ZSET`), not recalculated from SQL on every read.

**Bid amount & minimum increment:** Minimum increment is the greater of a flat amount (e.g. $1) or a percentage (e.g. 5%) of the current top amount — prevents someone from taking #1 for a symbolic $0.01 more forever, and prevents runaway pricing on cheap boards. Configurable per leaderboard by admins.

**Position calculation example:**
- Current #1 = $25, min increment rule = max($1, 5%) → $25 × 1.05 = $26.25 → rounded to $27 minimum ask.
- User pays $27 → becomes #1. Previous #1 pushed to #2 (or wherever their amount now ranks).

**Ties:** Ties broken by earliest `bid_created_at` timestamp (first to reach that amount wins the higher position) — deterministic, no randomness (randomness would resemble gambling — see Section 21).

**Multiple users at the same amount:** Not allowed for the top spot going forward — every new bid must strictly exceed the current top amount by the minimum increment; historical ties (from data migration/edge cases) are broken by timestamp as above.

**New listings:** Enter the board at $0 / unranked until their first bid; unranked listings are shown in a separate "new" section, not interleaved into the paid ranking, to avoid diluting the paid mechanic.

**Removing listings:** Soft-deleted (status = `removed`), immediately removed from the live leaderboard cache, history retained for audit/legal.

**Refunds:** A refunded payment reverts that specific bid; if it was the current top bid, rank recalculates to the next-highest valid bid. The refunded user's listing drops accordingly and they're notified.

**Chargebacks:** Same as refunds, but the account is flagged for manual review and future payments may require additional verification (see Section 35).

**Deleted accounts:** Listing becomes `removed`, rank recalculates. Public rank history keeps a "user removed" placeholder rather than deleting historical entries (integrity of the ledger).

**Banned users:** Listing immediately hidden and excluded from ranking recalculation; existing valid payments are not auto-refunded solely due to a ban (handled case-by-case by admin/support).

**Failed payments:** Never write a rank change until the payment provider confirms success via webhook — the checkout UI shows "pending" and does not claim the rank until confirmed.

**Currency:** MVP launches single-currency (USD) to avoid conversion/rounding disputes over "who technically paid more." Multi-currency deferred to Phase 2 with a normalized settlement currency for ranking comparisons.

**Race conditions / concurrent bids — the "$25 → $26 problem":**

Exact transaction flow when a user wants to take #1 currently at $25:
1. Client requests current minimum ask for the leaderboard (read from Redis cache, always re-validated server-side at checkout time — never trusted from client state).
2. Server creates a `bids` row with status `pending` and a payment intent with the exact amount **locked** at creation time, inside a DB transaction that takes a row-level lock (`SELECT ... FOR UPDATE`) on the leaderboard's current top entry.
3. If another request already holds that lock (simultaneous bid attempt), the second request is queued/rejected with "someone is already taking this spot — try again" rather than allowing two writers to both believe they've won.
4. Payment provider processes payment; webhook confirms success.
5. On confirmed webhook, server re-validates: is the paid amount still ≥ current top amount + increment? (In case another bid was confirmed first.) If yes, commit rank change atomically (update `leaderboard_entries`, insert `bids` row as `confirmed`, notify previous holder). If no (someone else won in the interim), the payment is **not** discarded — the user still becomes ranked at whatever position their amount now earns, and is clearly told they didn't reach #1 but did secure a rank (no silent money loss, no un-refunded "wasted" payment).
6. Idempotency: every payment intent carries an idempotency key; webhook handlers dedupe on `payment_events.event_id` (unique constraint) so a duplicated webhook delivery cannot double-apply a rank change.

**Two users attempt #1 at almost the same time — safe strategy:** Use Postgres row-level locking (`SELECT ... FOR UPDATE`) on the leaderboard row during the "reserve intent" step, combined with a `SERIALIZABLE` or `REPEATABLE READ` transaction for the final rank-commit step, plus idempotent webhook processing. This guarantees only one write commits per position per instant, and the loser's payment is *not* voided — they land at the next available position their bid supports.

---

## 8. Payment System

**Provider options:** Stripe, Paddle, Lemon Squeezy (merchant-of-record options reduce tax/VAT burden but add fees; Stripe gives more control but puts tax/compliance on you).

**Checkout:** Stripe Checkout (hosted) for MVP — fastest to ship, PCI scope minimized, supports saved cards for repeat rebidding.

**Webhooks:** All rank/state changes are triggered *only* by verified webhook events (`checkout.session.completed`, `charge.refunded`, `charge.dispute.created`), never by client-side "payment succeeded" redirects. Webhook signature verified against the provider's signing secret on every request.

**Payment confirmation:** UI shows "processing" until webhook lands (usually seconds); a background poll/websocket updates the UI once confirmed.

**Failed payments:** Bid row marked `failed`, no rank change, user shown a retry option.

**Refunds/chargebacks/disputes:** Handled via webhook events that trigger automatic rank recalculation (Section 7) and admin notification for manual review of the account.

**Fraud prevention:** Stripe Radar (or equivalent) rules, velocity checks on card/IP, block disposable-email signups from immediately making large bids.

**Duplicate payments / idempotency:** Idempotency keys on all payment-intent creation calls; webhook event IDs deduplicated at the DB layer.

**Reconciliation:** Nightly job comparing `payments` table totals against provider dashboard totals; discrepancies flagged to admin.

**Platform fees:** Take a flat percentage (e.g. 10–15%) of each payment as platform revenue; remainder is not paid out to anyone (no prize pool — see Section 21) but funds operations.

**Taxes:** Sales tax/VAT handling deferred to a merchant-of-record provider if feasible, given payments are for a "promotional placement service," not goods.

**Currency:** USD only at MVP.

**Receipts:** Auto-generated by the payment provider and emailed; no custom invoicing needed at MVP.

**⚠️ Payment-provider policy risk (explicit call-out):** Pay-to-rank/outbid mechanics can resemble models that some payment processors restrict or scrutinize (e.g., anything that could be construed as a raffle, auction-for-prize, or pay-to-win gambling adjacent product). **Before writing any checkout code, the business model must be validated directly against the current Acceptable Use / Prohibited Businesses terms of the chosen payment provider**, and ideally confirmed in writing with the provider's support/risk team. Do not assume Stripe, Paddle, or any processor permits this by default — the model should be framed and reviewed as a "public promotional listing / featured placement fee," not an auction or pay-to-win prize mechanic.

**If the provider rejects the model:** Have a fallback processor evaluated in parallel before launch (don't single-source this risk); reframe pricing language away from "bid/auction" toward "placement fee" if that materially changes provider classification; be prepared to delay launch rather than launch on a payment integration that gets suspended mid-growth (a mid-viral-spike account freeze would be catastrophic).

---

## 9. Business Model

| Model | Pricing | Advantages | Risks | Complexity | Expected Behavior |
|---|---|---|---|---|---|
| Pay to climb (primary) | Dynamic, market-set | Core viral loop, self-explanatory | Payment-provider risk (Sec. 8) | Low | Repeat competitive payments |
| Featured listings | Flat fee/week | Predictable revenue | Feels like ads, dilutes fairness | Low | One-time purchases by brands |
| Sponsored boards | Custom quote | High revenue per deal | Sales-heavy, not self-serve | High | B2B, infrequent |
| Premium/verified profiles | Flat monthly | Recurring revenue | Low urgency to buy | Low | Niche adoption |
| Category sponsorship | Custom quote | High revenue | Requires traffic first | Medium | Post-traction only |
| Time-limited boosts | Small flat fee | Impulse purchase | Can undercut core mechanic's meaning | Medium | Casual users |
| Custom leaderboard creation | Flat/monthly | New viral surfaces (communities bring own audience) | Moderation surface multiplies | Medium-High | Power users/communities |
| Brand campaigns | Custom quote | Big one-off revenue | Corporate, risks brand tone | High | Rare, late-stage |

**MVP recommendation:** Ship *only* the primary pay-to-climb mechanic on one flagship leaderboard. Every other monetization idea adds sales complexity or dilutes the core loop before it's even proven to work.

---

## 10. Viral Growth Engine

**Loop:** User pays → shares → visitor arrives → becomes a competitor → pays → original user outbid → notified → returns → repeats.

**Mechanisms:**
- **A. Share cards:** auto-generated image with rank, amount, and a taunt line.
- **B. OG images:** dynamically rendered per listing/rank state, cached by rank+amount hash.
- **C–E. X / Reddit / WhatsApp sharing:** one-tap share buttons with pre-filled, funny copy per channel.
- **F. Copy link:** short `/l/[slug]` URL.
- **G. Challenge links:** "Beat my $37" link that deep-links straight into the checkout flow for that spot.
- **H. Outbid-me links:** explicit call-to-action link a user can post themselves, inviting others to try.
- **I/J. Notifications (in-app/email):** sent the instant a user is outbid.
- **K. Public activity feed:** global "recent bids/outbids" ticker — content that updates itself.
- **L/M. Milestones/rank achievements:** "You held #1 for 48 hours" type badges.
- **N. Streaks:** consecutive days at a rank.
- **O. "You've been outbid" messaging:** urgent, funny, never shaming.

**Example viral messages:**
- "Someone just stole my #1 spot on Take My Spot 😂"
- "Think you can beat $37? [link]"
- "Currently #3. Come take my spot. [link]"
- "I paid real money to be #1 on a leaderboard nobody asked for. Worth it."

---

## 11. Competition Mechanics

**MVP:** Outbid notifications, current rank display, basic public bid history.
**Later (Phase 2+):** "Longest at #1," biggest single bid, most-outbid user, fastest climb, biggest comeback, streaks, full activity feed with filters.

Guardrail: mechanics should celebrate participation and cleverness, not shame losers — copy must stay affectionate/funny, never mocking, and no mechanic should imply a *guaranteed* return or prize (see Section 21).

---

## 12. Leaderboard Categories

Evaluated candidates: Top Websites, Top Startups, Top AI Projects, Top Developers, Top Creators, Top Indie Hackers, Top Side Projects, Most Interesting People, Most Interesting Domains.

**Recommendation: "Top Indie Projects / Side Projects."** Reasoning against the criteria:
- **Willingness to pay:** High — indie hackers already spend on ads/directories for exposure.
- **Viral potential:** High — this audience overlaps heavily with X/Reddit/Hacker News/Product Hunt communities that love meta, self-referential internet experiments.
- **Existing communities:** Strong (r/SideProject, Indie Hackers, Product Hunt, X build-in-public crowd).
- **Shareability:** High — builders routinely share metrics/wins publicly already.
- **Competition:** Naturally competitive culture (launch counts, revenue screenshots).
- **SEO potential:** Good — "top indie projects" / "[project] ranking" have real search intent.
- **Low moderation risk:** Much lower than "Most Interesting People" (which risks becoming a popularity-contest-about-humans, harassment-prone) or general "Top Websites" (attracts spam/affiliate junk).

Start with one flagship category; expand only after the loop is validated.

---

## 13. Profile / Listing System

**Fields:** username, display name, avatar, short description (≤160 chars), website URL, up to 3 social links, category, location (optional), image, verification status (later), current rank (derived), current amount (derived), rank history (derived), time at #1 (derived), outbid count (derived).

**Validation/rules:**
- Username: 3–20 chars, alphanumeric + hyphen, unique, reserved-word blocklist (admin, api, etc.), one change allowed per 30 days.
- Description: plain text only, profanity filter, link stripped out of body text (links only allowed in the dedicated website field).
- Website/social links: must pass URL format validation + an automated safe-URL check (Section 20) before the listing goes live.
- Image: max 5MB, JPEG/PNG/WebP only, server-side re-encoded (strip EXIF/metadata), moderated (automated + spot-check) before publish.
- Editing: description/image/links editable anytime; edits to a *live, ranked* listing are queued for re-moderation without pulling the listing down (to avoid abuse of edit-after-approval).
- Deletion: soft delete; frees the username after a cooldown period; rank history retained per Section 7.

---

## 14. Outbid Flow

**Screen 1 — Listing view:**
```
#1
John
$37
[ TAKE MY SPOT — $38 ]
```

**Screen 2 — Checkout:** Amount shown is locked and read-only (server-computed minimum), payment method selection (saved card or new), a one-line reminder: "You're paying to take John's #1 spot. This is a placement fee, not a bet."

**Screen 3 — Processing:** Optimistic "Confirming your payment…" state with spinner; no rank claimed yet.

**Screen 4 — Confirmation:** "You're #1! 🎉" with current amount, and immediate prompt to generate/share the card.

**Screen 5 — Share screen:** Pre-rendered OG card, three one-tap share buttons (X, Reddit, copy link), and a dismiss option.

Behind the scenes: rank update → previous owner notification fires the moment the webhook confirms (Section 7/8).

---

## 15. Notification System

| Notification | Essential (MVP)? | Channels |
|---|---|---|
| Outbid | Yes | Email + in-app |
| New rank achieved | Yes | In-app |
| Payment success | Yes | Email (via provider receipt) + in-app |
| Listing approved | Yes | Email + in-app |
| Listing rejected | Yes | Email |
| Refund | Yes | Email |
| Chargeback | No (admin-only alert) | Internal |
| Milestone | No (Phase 2) | In-app |
| Someone viewing your listing | No (Phase 2, optional, privacy-sensitive) | In-app |

Browser push notifications deferred — adds complexity for marginal MVP benefit.

---

## 16. Share / Social Card System

- **Dimensions:** 1200×630 (standard OG size).
- **Typography:** bold display numerals for rank/amount, brand wordmark, high contrast for small mobile previews.
- **Data shown:** rank, amount, username, one-line taunt copy variant (rotated randomly from a curated pool — not user-generated, to keep moderation simple).
- **Generation:** server-side rendering (e.g., an HTML/CSS-to-image service or headless browser) triggered on rank change, not on every request.
- **Caching:** cached by a hash of (listing id + rank + amount); regenerated only when that combination changes.
- **URL structure:** `/api/og/listing/[id].png`.
- **Social previews:** proper `og:image`, `og:title`, `og:description`, and `twitter:card=summary_large_image` meta tags on every listing/leaderboard page.

---

## 17. SEO Strategy

- **Indexable pages:** leaderboard pages, individual listing pages, category pages.
- **Programmatic SEO:** each listing page templated with dynamic title/description reflecting live rank — but only for listings with real, moderated content (never auto-generate pages for empty/unranked entries) to avoid thin-content penalties.
- **Internal linking:** leaderboard pages link to every listing; listing pages link back to the leaderboard and to "nearby" ranks.
- **Metadata examples:**
 - `"Top Indie Projects — Live Ranking | Take My Spot"`
 - `"John — #3 on Take My Spot"`
- **Canonicals:** each listing has one canonical URL regardless of query params/sorting.
- **Sitemap:** dynamically generated, split by category, updated on a schedule (not per rank change, to limit crawl churn).
- **Robots.txt:** disallow admin/dashboard/checkout paths; allow all public leaderboard/listing paths.
- **Structured data:** `ItemList` schema for leaderboard pages, `ProfilePage`/`Person`/`Organization` schema where applicable.
- **Avoiding thin pages:** don't generate a page per bid or per historical rank snapshot — only one canonical page per listing, with history as a section, not separate URLs; require a minimum content threshold (description + link) before a listing is indexable at all.

---

## 18. Discoverability

Trending boards (by bid velocity), trending users (fastest rank movement in 24h), recent bids feed, biggest bids of all time, recently-outbid users (drama = engagement), fastest risers, longest #1 holders. Surfaced on the homepage and a dedicated `/leaderboards` explore view.

---

## 19. Admin Dashboard

**Sections:** user management, listing management, leaderboard management, payment monitoring, refunds, chargebacks, reports queue, bans, content moderation, fraud flags, analytics, audit logs, featured listings, manual rank correction (with mandatory audit-logged reason).

**Roles:**
- **Super admin:** full access including payments/refunds/manual rank overrides.
- **Moderator:** content review, bans, reports queue — no payment/financial access.
- **Support:** read-only user/payment lookup to answer support tickets, cannot take destructive actions.

---

## 20. Moderation & Abuse

**Threats:** spam, scam/phishing links, malware links, adult/illegal content, impersonation, fake identities, trademark abuse, harassment, manipulation, payment fraud/chargebacks, bot/automated bidding, self-outbidding, multi-accounting, money-laundering patterns, malicious URLs.

**Defenses:**
- Reporting button on every listing.
- Automated URL/domain reputation checks (e.g., Google Safe Browsing API) before a listing's link goes live, re-checked periodically.
- Rate limits on listing creation and bid attempts per account/IP.
- Email + light identity verification before first payment.
- Payment verification tied to the account (card fingerprinting to flag repeat abuse across "different" accounts).
- Manual moderation queue for flagged/reported content.
- Bans with a documented appeals path.
- Full audit trail on every moderation action (who/when/why).

**Self-outbidding / bot bidding:** flag accounts that only ever bid against themselves or bid at inhuman speed/frequency; require manual review before payout eligibility on any future revenue-share features.

---

## 21. Trust & Safety

Take My Spot must never resemble gambling or an investment vehicle:
- **No cash prizes** — paying money buys a public placement, nothing else.
- **No payout based on "winning"** — there is no prize pool.
- **No randomness in outcomes** — rank is 100% deterministic based on amount paid (Section 7), never chance-based.
- **No betting pool** — money paid funds the platform, not other users.
- **No guaranteed financial return** — marketing copy must never imply paying will make the user money; framing is always "visibility/status," never "investment."

**Recommendation:** Have this framing and the Terms of Service reviewed by a qualified attorney before launch, specifically to confirm the model is not classified as a game of chance, sweepstake, or unregistered financial product in the jurisdictions of operation.

---

## 22. Security

- **Authentication:** OAuth (Google/GitHub) + magic-link email; passwords optional/avoided at MVP to reduce attack surface.
- **Authorization:** role-based checks server-side on every admin/dashboard route; never trust client-side role flags.
- **CSRF:** SameSite cookies + CSRF tokens on state-changing forms.
- **XSS:** strict output encoding, sanitize all user-submitted text (description fields) with an allowlist sanitizer.
- **SQL injection:** parameterized queries / ORM only, no raw string concatenation.
- **Rate limiting:** per-IP and per-account limits on auth, bid attempts, listing creation, and report submission.
- **Webhook verification:** signature verification on every incoming payment webhook, reject anything unsigned/invalid.
- **Payment security:** no card data ever touches your servers (hosted checkout only).
- **Input/URL validation:** strict schema validation on every API input; outbound link checks to prevent SSRF when the server ever fetches a user-submitted URL (e.g., for link previews).
- **Image upload security:** re-encode all uploads server-side, strip metadata, block SVG uploads (XSS vector), scan for known malware signatures.
- **Account takeover prevention:** email verification, session invalidation on password/email change, alerts on new-device login.
- **Admin security:** admin routes behind a separate auth check, IP allowlisting optional, mandatory audit logging.
- **Session security:** short-lived, httpOnly, secure cookies; refresh tokens rotated.
- **Secrets management:** environment-based secret storage (e.g., AWS Secrets Manager), never committed to source.

---

## 23. Database Design (PostgreSQL)

**users**
| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |
| email | text | no | — | unique index |
| auth_provider | text | no | — | |
| status | text | no | 'active' | active/banned/deleted; indexed |
| created_at | timestamptz | no | now() | |

**profiles**
| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |
| user_id | uuid | no | — | FK → users.id, unique |
| username | text | no | — | unique index |
| display_name | text | no | — | |
| avatar_url | text | yes | null | |
| description | text | yes | null | |
| created_at | timestamptz | no | now() | |

**listings**
| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |
| profile_id | uuid | no | — | FK → profiles.id |
| category_id | uuid | no | — | FK → categories.id, indexed |
| website_url | text | yes | null | |
| status | text | no | 'pending' | pending/live/removed/banned; indexed |
| current_amount | numeric(10,2) | no | 0 | indexed (with category_id) |
| created_at | timestamptz | no | now() | |

**leaderboards**
| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |
| slug | text | no | — | unique index |
| name | text | no | — | |
| min_increment_flat | numeric(10,2) | no | 1.00 | |
| min_increment_pct | numeric(5,4) | no | 0.05 | |

**leaderboard_entries**
| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |
| leaderboard_id | uuid | no | — | FK, indexed |
| listing_id | uuid | no | — | FK, unique per leaderboard |
| current_amount | numeric(10,2) | no | 0 | composite index (leaderboard_id, current_amount desc) |
| rank_cache | int | yes | null | denormalized, refreshed async |

**bids**
| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |
| listing_id | uuid | no | — | FK, indexed |
| amount | numeric(10,2) | no | — | |
| status | text | no | 'pending' | pending/confirmed/failed/refunded |
| payment_id | uuid | yes | null | FK → payments.id |
| created_at | timestamptz | no | now() | indexed (for ties) |

**payments**
| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |
| user_id | uuid | no | — | FK, indexed |
| provider_intent_id | text | no | — | unique index (idempotency) |
| amount | numeric(10,2) | no | — | |
| status | text | no | 'pending' | pending/succeeded/failed/refunded/disputed |
| created_at | timestamptz | no | now() | |

**payment_events**
| Column | Type | Nullable | Default | Notes |
|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |
| event_id | text | no | — | unique index (webhook dedup) |
| payment_id | uuid | yes | null | FK |
| type | text | no | — | |
| raw_payload | jsonb | no | — | |
| received_at | timestamptz | no | now() | |

**notifications, shares, reports, moderation_actions, admin_users, audit_logs, categories, referrals** — standard structures with `id`, relevant FKs, `type`/`status` enums, `created_at`, and indexes on the FK + `created_at` for feed queries.

**Key indexes:** `(leaderboard_id, current_amount DESC)` on `leaderboard_entries` for instant top-N reads; unique index on `payment_events.event_id` for webhook idempotency; unique index on `profiles.username`.

---

## 24. Ranking Data Model

**Recommendation: hybrid.** Store `current_amount` on `leaderboard_entries` as the source of truth (never compute rank live from full bid history — too slow at scale). Maintain a Redis `ZSET` per leaderboard as a fast read cache, rebuilt from Postgres on write and used for all public-facing rank reads. Full bid history stored in `bids` for auditability, rank history displayed as a derived read (grouped by day) rather than a separately stored "snapshot" table at MVP.

---

## 25. API Design

| Endpoint | Purpose | Auth | Rate Limit |
|---|---|---|---|
| `POST /api/listings` | Create a listing | Required | 5/day/user |
| `GET /api/leaderboards` | List all boards | None | Standard |
| `GET /api/leaderboards/:slug` | Get one board's ranked entries | None | Standard |
| `POST /api/bids` | Reserve a bid intent (pre-payment) | Required | 10/min/user |
| `POST /api/checkout` | Create payment session | Required | 10/min/user |
| `POST /api/webhooks/payment` | Provider webhook receiver | Signature-verified | N/A |
| `GET /api/profile/:username` | Public profile | None | Standard |
| `POST /api/reports` | Report a listing | Required | 20/day/user |
| `POST /api/share` | Log a share event / get card URL | Optional | Standard |

Example — `POST /api/bids`:
```json
// Request
{ "listing_id": "uuid" }

// Response
{ "minimum_amount": 27.00, "leaderboard_id": "uuid", "expires_in": 120 }
```
Validation: listing must be `live`/not banned; errors: `409 spot_already_taken`, `422 listing_not_found`, `429 rate_limited`.

---

## 26. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js + React + TypeScript | SSR/ISR for SEO-critical leaderboard pages, one codebase |
| Backend | Next.js API routes / Node.js | Avoids a second service at MVP |
| Database | PostgreSQL | Strong transactional guarantees for the bid/rank race conditions in Section 7 |
| Cache | Redis | Fast leaderboard reads, rate limiting, session/idempotency keys |
| Queue | Redis-backed queue (e.g., BullMQ) | Webhook processing, notification sending, OG image generation |
| Payments | Stripe Checkout | Fastest to ship, strong webhook model — pending policy validation (Sec. 8) |
| Email | Resend or Postmark | Simple transactional email API |
| Storage | S3 / Cloudflare R2 | Avatar/image uploads |
| Analytics | PostHog or Amplitude | Event tracking (Section 28) |
| Monitoring | Better Uptime / Grafana Cloud | Uptime + basic metrics |
| Error tracking | Sentry | Standard |
| Image generation | `@vercel/og` or Satori | Fast OG image rendering, cacheable |
| Deployment | Vercel (frontend) + managed Postgres (e.g., Supabase/RDS) + Cloudflare (DNS/CDN) | Minimal ops burden for a small team |

Do not introduce a separate microservice, Kubernetes, or a message broker beyond Redis at MVP — unnecessary for expected initial load.

---

## 27. Performance & Scalability

| Scale | Key measures |
|---|---|
| 100 concurrent | Basic caching, single DB instance — no special work needed |
| 1,000 concurrent | Redis leaderboard cache (avoid hitting Postgres per page view), CDN for static assets |
| 10,000 concurrent | Edge-cached leaderboard pages (ISR with short revalidate window), queue-based webhook processing so payment spikes don't block requests, connection pooling (PgBouncer) |
| 100,000 concurrent | Read replicas for Postgres, rate-limit aggressively at the edge (Cloudflare), pre-render top leaderboard pages statically with on-demand revalidation, autoscale API layer |

**Implement immediately:** Redis cache for leaderboard reads, DB row-locking for bid safety, basic rate limiting, CDN for static/OG assets.
**Only after traction:** read replicas, multi-region, advanced bot detection infra, dedicated queue workers beyond a single background process.

---

## 28. Analytics — Event Tracking Plan

| Event | Key Properties |
|---|---|
| `page_view` | path, referrer, device |
| `signup_started` / `signup_completed` | method (oauth/email) |
| `listing_created` | category_id, has_website |
| `checkout_started` | listing_id, amount |
| `payment_completed` | listing_id, amount, is_repeat_payer |
| `bid_success` / `bid_failed` | listing_id, amount, reason (if failed) |
| `outbid` | listing_id, previous_amount, new_amount |
| `share_clicked` / `share_completed` | channel, listing_id |
| `referral_visit` / `referral_signup` / `referral_payment` | referrer_id |
| `listing_viewed` | listing_id, source |
| `outbid_cta_clicked` | listing_id, displayed_min_amount |

---

## 29. North Star Metric

**North Star: Weekly paying participants (unique users completing a paid bid in the last 7 days).** This single metric captures whether the core loop — pay to rank — is actually recurring, which is the entire thesis of the product.

- **Activation metric:** % of signups who complete a first paid bid within 24 hours.
- **Conversion rate:** visitor → paid bid.
- **Revenue metrics:** total GMV, platform fee revenue, ARPPU.
- **Viral coefficient (K-factor):** invites/shares generated per paying user × conversion rate of those shares.
- **Retention:** % of paying users who pay again within 30 days.
- **Repeat payment rate:** average number of paid bids per user per month.
- **Average bid size.**
- **Time to first bid** (from signup).
- **% of paying users who share** their rank at least once.

Each matters because they isolate different failure modes: low activation = onboarding problem; low K-factor = the sharing mechanic isn't working; low repeat rate = the "outbid and return" loop isn't compelling enough.

---

## 30. Funnel

Visitor → Leaderboard view → Listing view → CTA click → Signup → Checkout → Payment → Share → Referral → Repeat payment.

**Hypothetical early benchmarks (not guarantees):**
- Visitor → Leaderboard view: ~70%
- Leaderboard view → Listing view: ~25%
- Listing view → CTA click: ~10%
- CTA click → Signup: ~40%
- Signup → Checkout started: ~50%
- Checkout → Payment completed: ~70%
- Payment → Share: ~30%
- Share → Referral visit (per share): variable, treat as a hypothesis to be measured, not assumed.

---

## 31. MVP Scope

**MUST HAVE (P0):**
- One flagship leaderboard/category
- Signup (OAuth/magic link)
- Create listing (minimal fields)
- View leaderboard + listing pages (public, indexable)
- Take My Spot checkout (Stripe Checkout)
- Verified webhook → rank update → previous holder notification (email)
- Share card generation + share buttons
- Basic moderation queue + report button
- Basic admin: ban user, remove listing, view payments

**SHOULD HAVE (P1):**
- Rank history view
- Recent activity feed
- Refund handling UI in dashboard
- Rate limiting on abuse vectors

**NICE TO HAVE (P2):**
- Multiple leaderboards
- Badges/achievements
- Trending page
- Referral tracking

**DO NOT BUILD YET (P3):**
- Multi-currency
- Custom user-created leaderboards
- Sponsored/brand campaigns
- Verification badges
- Public API
- Browser push notifications

---

## 32. Phase 2

Multiple leaderboards, user-created leaderboards, referral system with tracked attribution, advanced profile fields, verification badges, premium listing tier, trending/discovery system, deeper gamification, expanded social sharing (more platforms, richer OG variants), public read API, embeddable leaderboard widget for other sites.

---

## 33. Phase 3

Sponsored leaderboards, brand campaign packages, creator-specific leaderboards, custom private competitions for communities, public write API/partner integrations, white-label boards for other companies, on-platform advertising, formal partnerships with communities (Indie Hackers, Product Hunt, etc.).

---

## 34. Edge Cases (50+)

1. Two simultaneous bids for the same spot
2. Payment succeeds but webhook delayed
3. Webhook delivered twice
4. Payment fails after optimistic rank update was shown client-side
5. Chargeback after weeks of holding a rank
6. Refund requested by user with no clear reason
7. User deletes account while holding #1
8. User is banned while holding #1
9. Listing deleted mid-checkout by its owner
10. Payment provider outage during peak traffic
11. Database outage during a bid transaction
12. Redis cache outage (fallback to DB reads)
13. Email provider outage (notification queued/retried)
14. User changes username after sharing old link
15. User changes website URL to something malicious post-approval
16. User attempts to outbid themselves to appear competitive
17. User creates multiple accounts to fake a bidding war
18. Negative or zero payment amount submitted
19. Currency rounding disputes (deferred by USD-only MVP)
20. Browser closes mid-checkout
21. User refreshes payment confirmation page repeatedly
22. Duplicate webhook for the same event_id
23. Outbid notification email bounces
24. OG image generation fails/times out
25. User bids exact minimum amount at the same millisecond as another
26. Listing approved, then reported and needs retroactive removal
27. Admin manually corrects rank — audit trail required
28. User's payment method expires mid-subscription-style repeat use (n/a for one-off but relevant if saved cards fail)
29. Fraudulent card used, payment reversed after rank already granted
30. Bot script attempting rapid sequential bids
31. User attempts to claim a reserved/blocked username
32. Image upload contains malicious embedded script (SVG)
33. User submits a URL that redirects to malware after approval
34. Spike in traffic crashes leaderboard read path
35. Two categories accidentally created with the same slug
36. Listing with identical content to another (impersonation attempt)
37. User disputes a bid amount they claim was a mistake
38. Rate limit falsely triggered for a legitimate power user
39. Admin account compromised
40. Webhook signature verification key rotated without redeploy
41. User attempts SQL/script injection via description field
42. Listing text contains another user's trademark
43. Minor/underage user signs up (age-gating/ToS enforcement)
44. User requests full data deletion (GDPR-style) while actively ranked
45. Leaderboard has zero listings (empty state)
46. Category with only one listing (rank #1 by default, still show min-bid mechanic)
47. Payment succeeds in test mode leaking into production data
48. Timezone mismatch in "time at #1" calculations
49. User's rank history page requested for a deleted listing
50. Simultaneous refund and new bid on the same listing
51. Share card requested for a listing that was just banned
52. Notification queue backs up during a traffic spike, delaying outbid alerts

---

## 35. Fraud Prevention

- IP-based velocity checks (many bids from one IP in a short window).
- Device fingerprinting signals to correlate accounts.
- Payment fingerprints (card fingerprint reuse across "different" accounts).
- Account age weighting — brand-new accounts attempting large bids get extra scrutiny, not automatic blocks.
- Velocity limits on bid frequency per account.
- Detection of repeated multi-card use from a single identity.
- Pattern detection for self-bidding (same person effectively bidding against themselves).
- Behavioral/bot detection (bid timing too fast/regular to be human) flagged for review, not auto-banned, to avoid false positives on legitimate power users.

Balance note: friction should scale with risk signals, not apply uniformly — a first-time $5 bid shouldn't face the same scrutiny as a new account attempting a $500 bid.

---

## 36. Legal / Policy Requirements (Needs Professional Review)

- Terms of Service
- Privacy Policy
- Refund Policy
- Payment provider's business-model terms (Section 8)
- Consumer protection law compliance
- Paid-placement/advertising disclosure requirements
- Trademark complaint process (DMCA-style takedown flow)
- Copyright (user-submitted images/content)
- Defamation risk in usernames/descriptions
- User-generated content liability
- Age restrictions (minimum age to hold an account / make payments)
- Tax/VAT/GST obligations by jurisdiction
- Classification risk as a gambling/contest/sweepstakes product

*(This PRD does not provide legal conclusions — each item above requires qualified legal counsel before launch.)*

---

## 37. Branding

- **Positioning:** "The internet's most honest leaderboard — pay more, rank higher, no pretending otherwise."
- **Tagline options:** "Take my spot." / "Pay more. Climb higher." / "How long can you stay #1?"
- **Voice:** dry, confident, a little cheeky, never corporate.
- **Tone:** playful even when explaining serious things (refunds, moderation) — clarity first, humor second.
- **Color direction:** high-contrast, one bold accent color (e.g., an electric/neon tone) against near-black or off-white — meme-native, not "startup gradient."
- **Typography:** a bold grotesk/display face for numbers and rank, clean sans-serif for body copy.
- **Logo concept:** wordmark-first, no illustrative icon needed — leans into internet-native simplicity.
- **Button language:** "Take My Spot," "Steal This Spot," "Claim #1" — never generic "Submit"/"Buy Now."
- **Error message style:** honest and funny, e.g., "Someone beat you to it by $2. Rude." rather than a generic error code.
- **Notification style:** short, punchy, first-person-adjacent, e.g., "You've been outbid. Rude, right?"

---

## 38. UI/UX Design System

- **Layout:** single-column leaderboard rows on mobile, card grid on desktop.
- **Cards:** rank badge, avatar, name, amount, CTA — minimal, no clutter.
- **Leaderboard rows:** rank number prominent, subtle animation on rank change.
- **Buttons:** one primary style (bold fill), one secondary (outline) — no more than two button styles system-wide.
- **Badges:** small, colored pills for achievements/streaks.
- **Rank indicators:** up/down arrows with color coding, animated on live change.
- **Animations:** short, snappy (150–250ms), used for rank changes and outbid alerts — never gratuitous.
- **Toasts:** used for outbid alerts and payment confirmations.
- **Modals:** used for checkout and share screens only — avoid modal overuse elsewhere.
- **Checkout UI:** single-screen, amount locked and clearly explained.
- **Mobile UX:** primary experience (see Section 39).
- **Dark mode:** default theme is dark (fits brand personality); light mode as a toggle.

---

## 39. Mobile Experience

Because most traffic will arrive from shared social links, **mobile is the primary platform, not a secondary consideration.**

- **One-handed usage:** primary CTA always reachable in the thumb zone (bottom-anchored sticky "Take My Spot" button).
- **Fast leaderboard browsing:** infinite-scroll list, no heavy pagination taps.
- **Share buttons:** native share sheet integration (`navigator.share`) where available, falling back to platform-specific buttons.
- **Payment:** Stripe Checkout's mobile-optimized flow, autofill-friendly.
- **Outbid action:** minimum tap-to-checkout distance — ideally 2 taps from listing view to checkout.

Tablet/desktop scale up the same layout with a multi-column grid; no divergent feature set across devices.

---

## 40. Email Design (Example Copy)

1. **Welcome:** "You're in. Go claim a spot before someone else does. [Browse the board]"
2. **Payment confirmation:** "Payment received — $38. You're now ranked #1. Here's your card to flex it. [Get my share card]"
3. **You are #1:** "You did it. You're #1. How long can you hold it? [View your rank]"
4. **You have been outbid:** "Someone just paid $41 to take your spot. Rude. [Take it back]"
5. **Your rank changed:** "You're now #4 — someone above you got outbid too. Movement everywhere. [See the board]"
6. **Listing approved:** "Your listing is live and ready to rank. [View your listing]"
7. **Refund:** "Your payment of $X has been refunded. Your rank has been adjusted accordingly. [Details]"
8. **Security alert:** "New login to your account from a new device. Wasn't you? [Secure your account]"

---

## 41. Launch Strategy

- **Phase 1 — Seed the leaderboard:** Founders/team manually populate the flagship board with 15–20 real, interesting indie projects (with permission) so it's never empty at first visit.
- **Phase 2 — Soft launch:** Share with a small group of builder friends/communities for private feedback and first real bidding wars.
- **Phase 3 — Reddit/X/communities:** Share the story ("I built a website where people pay to steal each other's leaderboard spot") authentically, not as an ad.
- **Phase 4 — Product Hunt:** Launch once the board already has visible activity/history to show, not on day one.
- **Phase 5 — Content/SEO:** Publish "behind the build" posts, rank-history recaps, and let indexed listing pages compound organically.

**First 100 users:** direct outreach to indie hacker communities + personal network, seeded listings, a genuinely funny launch post.
**First 1,000 users:** Product Hunt launch + organic sharing loop kicking in from the first 100's outbid notifications and share cards.

---

## 42. Viral Launch Campaign Ideas

1. "Who can stay #1 for 24 hours straight?" challenge post.
2. "I built a website where you pay real money to steal someone else's internet ranking."
3. "The most pointlessly competitive leaderboard on the internet."
4. "Can anyone beat $100 for a spot that does literally nothing?"
5. Live "rank war" thread — tracking one hotly contested spot in real time.
6. "Outbid the founder" — team puts their own project at #1 and dares people to take it.
7. Weekly "biggest bid of the week" recap post.
8. "I got outbid 4 times in one day and I regret nothing" personal story post.
9. A countdown post before a category "opens" for the first time.
10. Community-specific boards teased before Phase 2 launch ("indie hackers only — coming soon").

---

## 43. Product Hunt Strategy

- **Headline:** "Take My Spot — pay to steal someone's leaderboard rank"
- **Tagline:** "Think you deserve #1? Prove it."
- **Description:** Focus on the mechanic and the humor, not feature lists — explain the loop in 2–3 sentences.
- **Maker comment:** honest origin story — why this was built, what's funny/interesting about it, invite people to go get outbid.
- **Launch assets:** a short screen-recording GIF of an actual outbid happening, the share card design, a couple of real early rank-war screenshots.
- **Launch day strategy:** seed early upvotes from genuine users who already participated, respond to every comment personally, post a "someone just took #1 mid-launch" update during the day.

---

## 44. Reddit Strategy

**Relevant communities:** r/SideProject, r/InternetIsBeautiful, r/startups (careful, self-promo rules vary), niche indie-hacker subreddits.

**Avoiding spam:** never post the same templated pitch across subreddits, always read and follow each subreddit's self-promotion rules, participate genuinely before posting, disclose that you're the builder.

**Authentic discussion angles (not ads):**
- "I built the dumbest, most addictive leaderboard mechanic — would love feedback."
- "Would you ever pay real money just to rank #1 on something meaningless? I tested it."
- Asking for critique on the fairness of the pricing mechanic itself, inviting debate rather than just promotion.

---

## 45. X / Social Strategy

- **Launch post:** "I built a website where you pay to steal someone's #1 spot. It's called Take My Spot. [link]"
- **Outbid post:** "Someone just paid $41 to take my spot back. This is now personal."
- **#1 post:** "Currently #1 on Take My Spot. Come try me. [link]"
- **Funny post:** "Spent $12 to be #7 on a leaderboard that does nothing. No regrets."
- **Milestone post:** "Held #1 for 3 days straight. Someone please end this."
- **Screenshot post:** sharing the rank-change animation/share card image directly.

---

## 46. Referral System

**Design:** "Invite someone who outbids you" (badge for provoking real competition, not just any invite) and "bring 3 paying users → profile badge."

**Recommendation:** Skip monetary referral rewards at MVP — they add fraud surface (fake referral chains) and payment complexity disproportionate to their benefit before the core loop is validated. A non-monetary badge/status reward captures most of the motivational value at near-zero build cost; revisit cash-based referrals only in Phase 2+ once fraud tooling exists.

---

## 47. Gamification

**Badges/achievements:** Longest #1, Biggest Bid, Most Outbid (worn as a badge of honor, framed positively), Fastest Climber, Early Adopter, Founder Badge (first N users).

**Guardrail:** mechanics should reward participation and good humor about losing, never punish or publicly shame — e.g., "Most Outbid" should read as a badge of being a good sport/frequent competitor, not a mark of failure. Avoid any mechanic that pressures repeated spending framed as "you'll lose your status forever if you don't pay now" — urgency is fine, manipulation isn't.

---

## 48. Success Criteria (Hypotheses, Not Guarantees)

- 1,000 unique visitors in the first week
- 100 registrations
- 20 paying users
- ≥5% visitor-to-signup rate
- ≥2% visitor-to-payment rate
- ≥20% of paying users share their rank
- Evidence of repeat bidding (same user paying more than once)

These are initial hypotheses to validate the concept, not committed targets.

---

## 49. Failure Conditions

**A. Working:** Repeat payments from the same users, organic shares without prompting, unsolicited social posts referencing the product, rising visitor-to-payment conversion week over week.

**B. Needs repositioning:** High visitor traffic but near-zero payment conversion (mechanic isn't compelling enough or price friction is wrong); sharing happens but doesn't convert visitors (targeting the wrong audience/category).

**C. Should be abandoned:** No organic sharing at all even from paying users; consistent inability to get even novelty/curiosity payments despite decent traffic; payment provider risk making the model unsustainable with no viable fallback processor.

---

## 50. Development Plan

**Day 1:** Project scaffold (Next.js/TS/Postgres/Redis), auth (OAuth/magic link), DB schema + migrations, category + flagship leaderboard seeded.

**Day 2:** Listing creation flow + validation + moderation queue skeleton, public leaderboard + listing pages (SSR/ISR), basic homepage.

**Day 3:** Bid reservation logic with row-locking, Stripe Checkout integration, webhook handler with idempotency, rank-update transaction logic.

**Day 4:** Notifications (outbid email), OG share card generation + share buttons, activity feed, basic admin (ban/remove/view payments).

**Day 5:** Security pass (rate limiting, input validation, webhook signature checks), SEO metadata/sitemap, mobile QA pass, deploy + smoke test, launch prep.

---

## 51. Testing Plan

- **Unit tests:** rank calculation logic, minimum-increment computation, validation rules.
- **Integration tests:** full bid → payment → rank-update flow, notification dispatch.
- **Payment tests:** Stripe test-mode flows including failure/decline scenarios.
- **Webhook tests:** duplicate delivery, out-of-order delivery, invalid signature rejection.
- **Race-condition tests:** simulate concurrent bids on the same listing, assert only one commits per position with no lost payments.
- **Security tests:** basic penetration checks (XSS, CSRF, SSRF on URL fields, auth bypass attempts on admin routes).
- **Load tests:** simulate traffic spikes on leaderboard read paths and checkout endpoint.
- **Mobile tests:** manual pass on iOS Safari/Android Chrome for checkout and share flows.
- **SEO tests:** validate structured data, meta tags, sitemap generation, and canonical URLs.

---

## 52. QA Checklist (Launch-Ready)

- [ ] Leaderboard loads correctly under cache-cold and cache-warm conditions
- [ ] Bid race-condition test passes under concurrent load
- [ ] Webhook signature verification rejects invalid payloads
- [ ] Duplicate webhook delivery does not double-apply a rank change
- [ ] Refund correctly reverts rank
- [ ] Banned user's listing disappears from public leaderboard immediately
- [ ] Share card renders correctly on X/WhatsApp/Reddit previews
- [ ] Mobile checkout flow completes in ≤2 taps from listing view
- [ ] Rate limits confirmed on bid/report/listing-creation endpoints
- [ ] Legal pages (ToS, Privacy, Refund Policy) reviewed and published
- [ ] Payment provider's business-model terms explicitly validated
- [ ] Admin ban/remove/refund actions all write to audit log
- [ ] Sitemap and robots.txt correctly exclude private/admin routes

---

## 53. Final Recommendation

**Is this worth building?** Yes, as a scoped experiment — the core mechanic is cheap to build, inherently self-marketing, and testable within days, which makes it a low-risk way to find out if people will actually pay for public status.

**Which audience should launch first?** Indie hackers/side-project builders (Section 12) — highest combination of willingness to pay, existing shareable culture, and manageable moderation risk.

**Biggest risk:** Payment-provider policy rejection or suspension of the business model mid-growth (Section 8) — this alone could kill momentum at the worst possible moment (peak virality). A close second risk: the loop generates curiosity but not repeat payment, meaning it's a one-time novelty rather than a sustained competitive habit.

**Biggest growth opportunity:** The self-generating content loop — every payment produces a shareable, funny artifact, meaning marketing cost per acquired visitor can approach zero if the mechanic resonates.

**What should NOT be built:** Any monetary referral system, multi-currency support, custom user-created leaderboards, or sponsored/brand deals before the core loop is proven — all of these add complexity that only matters after retention is demonstrated.

**What should be tested first:** Whether real strangers (not just friends) will pay to outbid someone they don't know, on one single flagship category, before any additional feature is built.

**What would make this defensible long-term:** Accumulated rank history and community reputation data (a listing's track record becomes social proof unique to the platform), plus brand/voice — the mechanic itself is not defensible (anyone can copy an auction leaderboard), but the personality, existing user rivalries, and historical data are.

---

## FINAL — BUILD THIS FIRST (Smallest Validatable MVP)

The absolute minimum to test "will people pay to take someone else's spot":

1. One leaderboard, one category, seeded with ~15 real listings.
2. Simple listing creation (username, description, website, image).
3. Public leaderboard + listing pages (no auth required to view).
4. "Take My Spot" button → Stripe Checkout with a server-computed minimum amount.
5. Webhook-verified payment → atomic rank update with row-level locking.
6. Email notification to the previous #1 holder when outbid.
7. One shareable OG image per listing, auto-updating on rank change.
8. A single report/flag button and a manual admin ban/remove action.

Everything else in this PRD — categories, gamification, referrals, multiple boards — comes only after this loop demonstrably produces real, repeat, unprompted payments from strangers.
