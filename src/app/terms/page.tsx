import type { Metadata } from "next";
import { Prose } from "@/components/Prose";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms" };

export default function Terms() {
  return (
    <Prose title="Terms of service" updated="16 December 2026">
      <section>
        <h2>The service</h2>
        <p>{SITE.name} lists software products submitted by their makers. Visitors can browse, search and upvote products. Makers can submit products for a free scheduled launch or pay for an instant launch.</p>
      </section>
      <section>
        <h2>Accounts</h2>
        <p>You need an account to submit or upvote. Keep your password private; you are responsible for activity on your account. One person, one account. Upvotes from fake or coordinated accounts are removed.</p>
      </section>
      <section>
        <h2>Submissions</h2>
        <p>You may only submit products you build or are authorised to represent. Every submission is reviewed and may be rejected or removed, including after launch, if it is misleading, unlawful, unsafe, spam, or not a real product. You keep ownership of your content and give us permission to display it, including your logo and screenshots, on the site and in promotion of the listing.</p>
      </section>
      <section>
        <h2>Launch scheduling</h2>
        <p>Free launches are booked on a day at least 30 days in the future, subject to a daily slot limit. Instant launches go live on the day they are approved. Launch days run from 00:00 to 23:59 UTC.</p>
      </section>
      <section>
        <h2>Payments and refunds</h2>
        <p>Instant launches are paid through Dodo Payments, which acts as merchant of record. A paid launch buys priority review and launch on approval, not a guaranteed ranking or a guaranteed approval. If a paid submission is rejected before launch, contact us for a refund.</p>
      </section>
      <section>
        <h2>Liability</h2>
        <p>Products listed here are made by third parties. We do not endorse them and are not responsible for them. The service is provided as is, without warranties, to the extent the law allows.</p>
      </section>
    </Prose>
  );
}
