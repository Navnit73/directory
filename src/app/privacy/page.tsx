import type { Metadata } from "next";
import { Prose } from "@/components/Prose";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <Prose title="Privacy policy" updated="16 December 2026">
      <section>
        <h2>What we collect</h2>
        <p>Your name, username, email address and a hashed password when you create an account; the products you submit; your upvotes; and how many times product links are clicked, counted without identifying you.</p>
      </section>
      <section>
        <h2>Payments</h2>
        <p>Payments are processed by Dodo Payments. We never see or store your card details; we keep the payment reference, amount and status.</p>
      </section>
      <section>
        <h2>Processors</h2>
        <p>Images are stored with Cloudinary, transactional email is sent through Resend, and payments are handled by Dodo Payments. Each receives only what it needs to do that job.</p>
      </section>
      <section>
        <h2>Cookies</h2>
        <p>{SITE.name} uses one cookie, to keep you signed in. There are no advertising or tracking cookies.</p>
      </section>
      <section>
        <h2>Your choices</h2>
        <p>You can delete your products from your dashboard at any time. To delete your account or get a copy of your data, contact us and we will handle it within 30 days.</p>
      </section>
    </Prose>
  );
}
