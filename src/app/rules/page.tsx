import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import Link from "next/link";

export default function RulesPage() {
  const steps = [
    {
      num: "01",
      title: "Rank is total paid",
      content: (
        <>
          <p>
            Every payment a listing makes is added to that listing's running total. Rank is that total, highest first. It is{" "}
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">cumulative</strong>, not last-payment-wins — a product that paid $10.00 five times sits at $50.00, not $10.00.
          </p>
          <p>
            Ties are broken by who got there first. If two listings hold the same total, the one whose first payment landed earlier ranks higher.
          </p>
          <p>
            There is no quality score, no editorial pick, no engagement signal and no algorithm. The order of this page is the order of the money.
          </p>
        </>
      ),
    },
    {
      num: "02",
      title: "One listing per domain",
      content: (
        <>
          <p>
            A listing is a domain. Links are normalized before anything is charged — the scheme is filled in,{" "}
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">www.</strong> is dropped, and query strings and fragments are stripped — and the resulting hostname is the identity.
          </p>
          <p>
            Paying for a domain that is already on the board adds to the row it already has. You cannot buy the same site two rows, and you cannot split a total across duplicates.
          </p>
          <p>
            Link shorteners, IP addresses and anything that is not http or https are rejected. A listing has to show where it actually goes.
          </p>
        </>
      ),
    },
    {
      num: "03",
      title: "Taking a row",
      content: (
        <>
          <p>
            To pass a row you must end up strictly above it — at least $1.00 more than its total. The board prints the exact number next to every row and recalculates it on every render, against whatever your domain has already paid.
          </p>
          <p>
            You do not have to aim at #1. Paying less still puts you on the board, in the position your total buys.
          </p>
        </>
      ),
    },
    {
      num: "04",
      title: "Amounts",
      content: (
        <>
          <p>
            Every payment starts at $1.00, whether it is a new listing or a top-up. A single payment is capped at $50,000.00.
          </p>
          <p>
            The amount that counts toward rank is the amount you actually paid — the number on the button, the number on your receipt — read back from the payment webhook and never from your browser.
          </p>
          <p>
            That figure is gross. Tax is inside it, not added to it, so two listings that paid the same amount hold the same total no matter what the tax rate was where they paid it. Where you live cannot cost you a row.
          </p>
        </>
      ),
    },
    {
      num: "05",
      title: "No refunds",
      content: (
        <>
          <p>
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
              Payments are final. There are no refunds, ever — not for being passed, not for changing your mind, not for pasting the wrong link, not if the site shuts down.
            </strong>
          </p>
          <p>
            Being passed by a product that paid more is the mechanic working as intended, not a fault.
          </p>
        </>
      ),
    },
    {
      num: "06",
      title: "What a paid row is and is not",
      content: (
        <>
          <p>
            A paid row buys placement on this page and the clicks that come with it. That is the entire product.
          </p>
          <p>
            It is not an endorsement, a review, a security assessment or a recommendation, and nothing here is tested. Outbound links carry{" "}
            <strong className="font-mono text-[#ff6b4a]">rel="nofollow noopener"</strong> and the click redirect sends no referrer, so a paid row passes no ranking signal to a search engine. Anyone selling that is selling something we do not offer.
          </p>
        </>
      ),
    },
    {
      num: "07",
      title: "Takedowns",
      content: (
        <>
          <p>
            Listings can be hidden at our discretion, without notice and without a refund: malware, phishing, scams, illegal content, hateful content, impersonation of another product, or anything that puts the payment processor at risk.
          </p>
          <p>
            Some domains are blocked outright and can never be listed. A payment that lands on a blocked domain is recorded and traced to the email that made it — and still does not appear on the board.
          </p>
          <p>
            A hidden listing stops appearing on the board, stops counting toward anyone else's rank, and its click link starts returning a 404. The money is not returned.
          </p>
        </>
      ),
    },
    {
      num: "08",
      title: "Identity and contact",
      content: (
        <>
          <p>
            There are no accounts. Identity is the domain plus the email used at checkout, and that email is recorded against the listing so a payment can always be traced back to whoever made it.
          </p>
          <p>
            If somebody listed a site you own and you want it gone, mail the address on the checkout receipt. It gets hidden. It does not get refunded.
          </p>
        </>
      ),
    },
    {
      num: "09",
      title: "No guarantees",
      content: (
        <>
          <p>
            This is a status game with a price tag. It is provided as-is, with no promise of uptime, traffic, clicks, conversions, attention or continued existence. Buying a rank buys a row on this page and nothing else.
          </p>
        </>
      ),
    },
    {
      num: "10",
      title: "Digital Advertising & Service Classification",
      content: (
        <>
          <p>
            takemyspot.lol is a digital directory and featured promotional showcase for web products and creators. All transactions on this Platform are strictly for <strong className="font-semibold text-zinc-900 dark:text-zinc-100">digital advertising space and web directory placement</strong>.
          </p>
          <p>
            The Platform does not conduct gambling, wagering, lotteries, cash prize distributions, or financial investment products of any kind.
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
            Rules
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 font-sans">
            Short, because there is only one mechanic.
          </p>
        </div>

        {/* Minimal Clean Document List */}
        <div className="space-y-0 divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
          {steps.map((step) => (
            <section key={step.num} className="py-8 first:pt-0 last:pb-0 space-y-3">
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
                <span className="text-[#ff6b4a] font-mono font-bold">{step.num}</span>
                <span>{step.title}</span>
              </h2>

              <div className="space-y-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-sans">
                {step.content}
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
