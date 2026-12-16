import { prisma } from "../src/lib/db";

const SEED_PROJECTS = [
  { name: "SuperDesign AI", category: "ai-tools", desc: "Instant AI UI component generator for web developers.", url: "https://superdesign.ai", clicks: 48 },
  { name: "CodePilot Pro", category: "developer-tools", desc: "AI pair programmer trained on custom codebases.", url: "https://codepilot.dev", clicks: 42 },
  { name: "LaunchTrack", category: "saas-startups", desc: "Real-time Product Hunt analytics & competitor tracker.", url: "https://launchtrack.io", clicks: 39 },
  { name: "SEOPulse", category: "marketing-seo", desc: "Automated programmatic SEO engine for Next.js.", url: "https://seopulse.co", clicks: 35 },
  { name: "FastForm", category: "developer-tools", desc: "Ultra-fast headless form backend with zero setup.", url: "https://fastform.io", clicks: 31 },
  { name: "PixelCraft", category: "design-creative", desc: "AI vector graphic & logo creator for indie founders.", url: "https://pixelcraft.design", clicks: 29 },
  { name: "CryptoSheet", category: "crypto-web3", desc: "Live DeFi portfolio tracking directly inside Google Sheets.", url: "https://cryptosheet.app", clicks: 27 },
  { name: "AppForge", category: "mobile-apps", desc: "Build cross-platform mobile apps using plain Markdown.", url: "https://appforge.dev", clicks: 25 },
  { name: "VoiceFlow AI", category: "ai-tools", desc: "Realistic AI text-to-speech for videos and podcasts.", url: "https://voiceflow.ai", clicks: 24 },
  { name: "CleanDB", category: "developer-tools", desc: "Instant serverless Postgres database branch manager.", url: "https://cleandb.io", clicks: 23 },
  { name: "LeadFlow B2B", category: "saas-startups", desc: "AI outbound lead enrichment and automated follow-ups.", url: "https://leadflow.net", clicks: 22 },
  { name: "IconKit", category: "design-creative", desc: "3D animated icons for web apps and landing pages.", url: "https://iconkit.co", clicks: 20 },
  { name: "ChainGuard", category: "crypto-web3", desc: "Smart contract security audit simulator.", url: "https://chainguard.eth", clicks: 19 },
  { name: "BioLink VIP", category: "top-indie-projects", desc: "High-converting bio link page for creators & builders.", url: "https://biolink.vip", clicks: 18 },
  { name: "SwiftCopy", category: "marketing-seo", desc: "AI landing page copy generator optimized for conversions.", url: "https://swiftcopy.io", clicks: 17 },
  { name: "MobilePulse", category: "mobile-apps", desc: "In-app user feedback & survey widget for iOS apps.", url: "https://mobilepulse.app", clicks: 16 },
  { name: "QuerySnap", category: "developer-tools", desc: "Visual SQL query builder and schema diagram maker.", url: "https://querysnap.com", clicks: 15 },
  { name: "BrandMatrix", category: "marketing-seo", desc: "Social listening and brand mention monitoring tool.", url: "https://brandmatrix.io", clicks: 14 },
  { name: "DesignTokens", category: "design-creative", desc: "Sync Figma variables to CSS & Tailwind tokens automatically.", url: "https://designtokens.dev", clicks: 14 },
  { name: "AgentBox", category: "ai-tools", desc: "Autonomous AI web scraper and researcher.", url: "https://agentbox.ai", clicks: 13 },
  { name: "StripeAlerts", category: "saas-startups", desc: "Instant Telegram & Slack notifications for MRR growth.", url: "https://stripealerts.com", clicks: 13 },
  { name: "SubNotify", category: "saas-startups", desc: "SaaS churn prevention & automated dunning emails.", url: "https://subnotify.io", clicks: 12 },
  { name: "DocuCraft AI", category: "ai-tools", desc: "Chat with your PDF documents and research papers.", url: "https://docucraft.ai", clicks: 12 },
  { name: "TokenStats", category: "crypto-web3", desc: "Real-time Solana & Ethereum token analytics.", url: "https://tokenstats.io", clicks: 11 },
  { name: "MockupStudio", category: "design-creative", desc: "3D device mockups generator for app screenshots.", url: "https://mockupstudio.app", clicks: 11 },
  { name: "FeedbackNest", category: "top-indie-projects", desc: "Public feature request roadmap and voting board.", url: "https://feedbacknest.co", clicks: 10 },
  { name: "DebugHQ", category: "developer-tools", desc: "Distributed error logging and stack trace visualizer.", url: "https://debughq.dev", clicks: 10 },
  { name: "GrammarAI", category: "ai-tools", desc: "AI writing assistant for blog posts and emails.", url: "https://grammarai.co", clicks: 9 },
  { name: "StatPulse", category: "top-indie-projects", desc: "Privacy-focused lightweight web analytics.", url: "https://statpulse.net", clicks: 9 },
  { name: "VibeCode", category: "developer-tools", desc: "Collaborative code editor with real-time audio chat.", url: "https://vibecode.dev", clicks: 8 },
  { name: "DeployCat", category: "developer-tools", desc: "One-click Docker container deployment platform.", url: "https://deploycat.io", clicks: 8 },
  { name: "RenderCraft", category: "design-creative", desc: "Cloud GPU rendering engine for 3D artists.", url: "https://rendercraft.com", clicks: 8 },
  { name: "PromptBase AI", category: "ai-tools", desc: "Marketplace for high-quality LLM prompts.", url: "https://promptbase.ai", clicks: 7 },
  { name: "ChangelogApp", category: "saas-startups", desc: "Embeddable product update changelog widget.", url: "https://changelogapp.io", clicks: 7 },
  { name: "SEOAuditor", category: "marketing-seo", desc: "On-page SEO diagnostic crawler for websites.", url: "https://seoauditor.dev", clicks: 7 },
  { name: "AppIconMaker", category: "mobile-apps", desc: "Generate App Store & Play Store icon assets instantly.", url: "https://appiconmaker.co", clicks: 6 },
  { name: "TaskHive", category: "top-indie-projects", desc: "Minimalist Kanban project manager for solo founders.", url: "https://taskhive.app", clicks: 6 },
  { name: "MailBlast", category: "marketing-seo", desc: "Transactional email provider for SaaS developers.", url: "https://mailblast.io", clicks: 6 },
  { name: "VaultKey", category: "crypto-web3", desc: "Multi-signature hardware wallet manager.", url: "https://vaultkey.io", clicks: 5 },
  { name: "SiteShot", category: "developer-tools", desc: "Automated screenshot API for web developers.", url: "https://siteshot.dev", clicks: 5 },
  { name: "ComponentUI", category: "developer-tools", desc: "Copy-paste React & Tailwind CSS component library.", url: "https://componentui.com", clicks: 5 },
  { name: "FontRadar", category: "design-creative", desc: "Identify fonts on any website with one click.", url: "https://fontradar.co", clicks: 5 },
  { name: "InvoiceKit", category: "saas-startups", desc: "PDF invoice generator for freelancers & agencies.", url: "https://invoicekit.io", clicks: 4 },
  { name: "ClipMagic", category: "ai-tools", desc: "AI video shortener for TikTok and YouTube Shorts.", url: "https://clipmagic.ai", clicks: 4 },
  { name: "LinkVault", category: "top-indie-projects", desc: "Secure custom short links with custom domains.", url: "https://linkvault.co", clicks: 4 },
  { name: "CodeMetrics", category: "developer-tools", desc: "Git repository activity and team velocity metrics.", url: "https://codemetrics.dev", clicks: 4 },
  { name: "ColorBlend", category: "design-creative", desc: "AI color palette generator for UI designers.", url: "https://colorblend.io", clicks: 3 },
  { name: "FormPulse", category: "saas-startups", desc: "Conversational multi-step lead capture forms.", url: "https://formpulse.app", clicks: 3 },
  { name: "AdScope", category: "marketing-seo", desc: "Competitor Facebook & Google ad strategy tracker.", url: "https://adscope.io", clicks: 3 },
  { name: "PushSync", category: "mobile-apps", desc: "Web push notifications engine for Progressive Web Apps.", url: "https://pushsync.dev", clicks: 3 },
  { name: "NicheFinder", category: "marketing-seo", desc: "AI market research tool for low-competition niches.", url: "https://nichefinder.co", clicks: 3 },
  { name: "CloudLogs", category: "developer-tools", desc: "Serverless log aggregation and real-time alerts.", url: "https://cloudlogs.io", clicks: 2 },
  { name: "SubTrack", category: "top-indie-projects", desc: "Personal subscription tracking & expense calculator.", url: "https://subtrack.app", clicks: 2 },
  { name: "DraftMaster", category: "ai-tools", desc: "AI blog writer with built-in plagiarism check.", url: "https://draftmaster.ai", clicks: 2 },
  { name: "DexTracker", category: "crypto-web3", desc: "Real-time decentralized exchange liquidity monitor.", url: "https://dextracker.io", clicks: 2 },
  { name: "AssetHub", category: "design-creative", desc: "Royalty-free 3D illustrations for landing pages.", url: "https://assethub.design", clicks: 2 },
  { name: "PingGuard", category: "developer-tools", desc: "Website uptime monitoring with 30-second checks.", url: "https://pingguard.io", clicks: 1 },
  { name: "LeadScout", category: "saas-startups", desc: "B2B contact email finder for sales outreach.", url: "https://leadscout.co", clicks: 1 },
  { name: "AppStats", category: "mobile-apps", desc: "App Store keywords rank tracker.", url: "https://appstats.dev", clicks: 1 },
  { name: "HeroGen", category: "design-creative", desc: "Generate stunning website hero sections automatically.", url: "https://herogen.design", clicks: 1 },
];

async function main() {
  console.log("Seeding 60 realistic listings for takemyspot.lol...");

  // 1. Get or Create Default Leaderboard
  let leaderboard = await prisma.leaderboard.findFirst();
  if (!leaderboard) {
    leaderboard = await prisma.leaderboard.create({
      data: {
        slug: "flagship",
        name: "Main Leaderboard",
        minIncrementFlat: 100.0,
        minIncrementPct: 0.05,
      },
    });
  }

  // 2. Fetch all existing categories or create defaults
  const categorySlugs = [
    "top-indie-projects",
    "developer-tools",
    "ai-tools",
    "design-creative",
    "saas-startups",
    "crypto-web3",
    "marketing-seo",
    "mobile-apps",
  ];

  const categoryMap: Record<string, string> = {};
  for (const slug of categorySlugs) {
    let cat = await prisma.category.findUnique({ where: { slug } });
    if (!cat) {
      cat = await prisma.category.create({
        data: {
          slug,
          name: slug
            .split("-")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" "),
        },
      });
    }
    categoryMap[slug] = cat.id;
  }

  // 3. Create 60 listings with descending bid amounts starting from $60 down to $1
  for (let i = 0; i < SEED_PROJECTS.length; i++) {
    const proj = SEED_PROJECTS[i];
    const currentBid = Math.max(1, 60 - i);

    const domain = proj.url.replace("https://", "");
    const email = `maker_${i + 1}@${domain}`;
    const username = proj.name.toLowerCase().replace(/[^a-z0-9]/g, "");

    // Create User
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        name: proj.name,
      },
    });

    // Create Profile
    const profile = await prisma.profile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        username: `${username}_${i + 1}`,
        displayName: proj.name,
        websiteUrl: proj.url,
        avatarUrl: `https://unavatar.io/${domain}?fallback=https://api.dicebear.com/7.x/bottts/svg?seed=${username}`,
      },
    });

    const categoryId = categoryMap[proj.category] || categoryMap["top-indie-projects"];

    // Create Listing
    const listing = await prisma.listing.create({
      data: {
        profileId: profile.id,
        categoryId,
        title: proj.name,
        description: proj.desc,
        websiteUrl: proj.url,
        currentAmount: currentBid,
        clicks: proj.clicks,
        status: "LIVE",
      },
    });

    // Create LeaderboardEntry
    await prisma.leaderboardEntry.create({
      data: {
        leaderboardId: leaderboard.id,
        listingId: listing.id,
        currentAmount: currentBid,
        rankCache: i + 1,
      },
    });

    // Create Bid record
    const payment = await prisma.payment.create({
      data: {
        userId: user.id,
        razorpayOrderId: `order_seed_${i + 1}_${Date.now()}`,
        razorpayPaymentId: `pay_seed_${i + 1}_${Date.now()}`,
        amount: currentBid,
        currency: "USD",
        status: "SUCCEEDED",
      },
    });

    await prisma.bid.create({
      data: {
        listingId: listing.id,
        amount: currentBid,
        status: "CONFIRMED",
        paymentId: payment.id,
        createdAt: new Date(Date.now() - (i + 1) * 3600 * 1000),
      },
    });
  }

  console.log("Successfully seeded 60 project listings into the database!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
