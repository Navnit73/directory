import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy - Take My Spot",
  description: "Privacy Policy and Data Protection guidelines for takemyspot.lol.",
};

export default function PrivacyPage() {
  const sections = [
    {
      num: "01",
      title: "Information We Collect",
      content: (
        <>
          <p>
            When you submit a project on <strong className="font-semibold text-zinc-900 dark:text-zinc-100">takemyspot.lol</strong>, we collect public details including your project title, description, category, website URL, and optional logo image URL.
          </p>
          <p>
            During checkout, our payment gateway processes payment details and provides us with transaction confirmation records, payment status, and contact email addresses strictly for verification and accounting purposes.
          </p>
        </>
      ),
    },
    {
      num: "02",
      title: "How Information Is Used",
      content: (
        <>
          <p>We use the collected information solely to:</p>
          <ul className="list-disc list-inside space-y-1.5 text-zinc-600 dark:text-zinc-400 pl-2">
            <li>Display your project listing and rank on the public leaderboard.</li>
            <li>Verify and record payment transactions against listings.</li>
            <li>Maintain site operational integrity, prevent fraud, and enforce platform rules.</li>
            <li>Respond to customer support requests and takedown inquiries.</li>
          </ul>
        </>
      ),
    },
    {
      num: "03",
      title: "Payment Processing & Third Parties",
      content: (
        <>
          <p>
            Payment processing is handled securely by Razorpay. We do not store credit card numbers, CVVs, or sensitive banking credentials on our servers.
          </p>
          <p>
            We do not sell, rent, or share personal user data with third-party marketers.
          </p>
        </>
      ),
    },
    {
      num: "04",
      title: "Analytics & Cookies",
      content: (
        <>
          <p>
            We use lightweight, privacy-focused session analytics to measure aggregate website traffic, live active visitors, and outbound listing clicks. These metrics help maintain fair rankings and platform statistics without tracking individual user browsing across external sites.
          </p>
        </>
      ),
    },
    {
      num: "05",
      title: "Data Security & Retention",
      content: (
        <>
          <p>
            We employ industry-standard technical measures, encrypted database connections, and secure API protocols to protect stored transaction and listing records.
          </p>
          <p>
            Listing and payment verification records are retained as long as the listing remains live on the Platform or as required by financial auditing regulations.
          </p>
        </>
      ),
    },
    {
      num: "06",
      title: "Your Rights & Contact",
      content: (
        <>
          <p>
            If you wish to update your public listing details or request the removal of a listing associated with a domain you own, please reach out to our team.
          </p>
          <p>
            For privacy inquiries or support, email{" "}
            <a
              href="mailto:support@takemyspot.lol"
              className="font-bold text-[#ff6b4a] underline underline-offset-2 hover:opacity-80 transition-opacity font-mono"
            >
              support@takemyspot.lol
            </a>{" "}
            or reach out to{" "}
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
            Privacy Policy
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 font-sans">
            Last updated: August 2026. Clear, transparent data handling practices.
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
