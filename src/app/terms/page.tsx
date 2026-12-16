import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service - Take My Spot",
  description: "Terms of Service and Conditions for using takemyspot.lol.",
};

export default function TermsPage() {
  const sections = [
    {
      num: "01",
      title: "Acceptance of Terms",
      content: (
        <>
          <p>
            By accessing or using <strong className="font-semibold text-zinc-900 dark:text-zinc-100">takemyspot.lol</strong> ("the Platform"), 
            you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you must not use the Platform or submit any promotional listings.
          </p>
        </>
      ),
    },
    {
      num: "02",
      title: "Service Description & Ranking Mechanics",
      content: (
        <>
          <p>
            takemyspot.lol provides a competitive, pay-to-rank promotional showcase leaderboard for digital products, projects, and creators.
          </p>
          <p>
            Listing positions are ordered strictly by the cumulative total amount paid for each domain. Positions are recalculated dynamically upon receipt of confirmed payments. The Platform does not guarantee traffic, clicks, sales, search engine optimization benefits, or specific conversion rates.
          </p>
        </>
      ),
    },
    {
      num: "03",
      title: "Payments & Strict No-Refund Policy",
      content: (
        <>
          <p>
            All payments processed on the Platform are completed securely via our payment processor (Razorpay). 
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100"> All payments are final, non-refundable, and non-reversible.</strong>
          </p>
          <p>
            Being outranked by another project placement is an inherent design mechanic of the Platform and does not entitle any user to a refund or compensation.
          </p>
        </>
      ),
    },
    {
      num: "04",
      title: "Content Guidelines & Takedown Policy",
      content: (
        <>
          <p>
            Users are strictly prohibited from submitting listings that link to malware, phishing, fraudulent schemes, illegal materials, hate speech, explicit content, or copyright-infringing assets.
          </p>
          <p>
            We reserve the right to modify, suspend, or permanently remove any listing at our sole discretion without prior notice or refund if it violates these standards or poses legal or security risks.
          </p>
        </>
      ),
    },
    {
      num: "05",
      title: "Intellectual Property & Ownership",
      content: (
        <>
          <p>
            You retain all rights to your project title, branding, and domain name. By submitting a listing, you grant takemyspot.lol a non-exclusive, worldwide license to display your project title, description, favicon, image, and domain link on our public leaderboard and promotional materials.
          </p>
        </>
      ),
    },
    {
      num: "06",
      title: "Limitation of Liability",
      content: (
        <>
          <p>
            The Platform is provided on an "as-is" and "as-available" basis without warranties of any kind. Under no circumstances shall takemyspot.lol or its operators be liable for indirect, incidental, or consequential damages arising from site downtime, payment processing errors, or loss of traffic.
          </p>
        </>
      ),
    },
    {
      num: "07",
      title: "Legal Service Classification & Advertising Compliance",
      content: (
        <>
          <p>
            takemyspot.lol operates strictly as a <strong className="font-semibold text-zinc-900 dark:text-zinc-100">digital advertising directory and promotional software showcase</strong>.
          </p>
          <p>
            All fees collected on this Platform are non-refundable service charges for digital website placement and directory indexing. The Platform explicitly does not offer gambling, wagering, betting, lotteries, games of chance, financial yield, or cash prize returns of any nature.
          </p>
        </>
      ),
    },
    {
      num: "08",
      title: "Modifications & Contact",
      content: (
        <>
          <p>
            We reserve the right to update these Terms of Service at any time. Continued use of the Platform after changes are published constitutes acceptance of the modified terms.
          </p>
          <p>
            For questions or support regarding these Terms, please email{" "}
            <a
              href="mailto:support@takemyspot.lol"
              className="font-bold text-[#ff6b4a] underline underline-offset-2 hover:opacity-80 transition-opacity font-mono"
            >
              support@takemyspot.lol
            </a>{" "}
            or contact{" "}
            <a
              href="https://x.com/supermansandy1m"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#ff6b4a] underline underline-offset-2 hover:opacity-80 transition-opacity font-mono"
            >
              @supermansandy1m on X (Twitter)
            </a>.
          </p>
        </>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0c0c0e] text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors">
      <Navbar />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16">
        {/* Page Header */}
        <div className="mb-10 space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Terms of Service
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 font-sans">
            Last updated: August 2026. Please read carefully before using takemyspot.lol.
          </p>
        </div>

        {/* Document Sections */}
        <div className="space-y-0 divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
          {sections.map((sec) => (
            <section key={sec.num} className="py-8 first:pt-0 last:pb-0 space-y-3">
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
                <span className="text-[#ff6b4a] font-mono font-bold">{sec.num}</span>
                <span>{sec.title}</span>
              </h2>

              <div className="space-y-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-sans">
                {sec.content}
              </div>
            </section>
          ))}
        </div>

        {/* Back Link */}
        <div className="pt-12 border-t border-zinc-200/80 dark:border-zinc-800/80 mt-12">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-zinc-500 hover:text-[#ff6b4a] dark:text-zinc-400 dark:hover:text-[#ff6b4a] transition-colors font-mono"
          >
            ← Back to the board
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
