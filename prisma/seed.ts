import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL || "postgresql://postgres@127.0.0.1:5432/takemyspot?schema=public";
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  // Clean existing tables
  await prisma.notification.deleteMany();
  await prisma.bid.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.leaderboardEntry.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.category.deleteMany();
  await prisma.leaderboard.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();

  // Create Flagship Leaderboard & Category
  const category = await prisma.category.create({
    data: {
      slug: "indie-projects",
      name: "Top Indie Projects",
      description: "The most competitive leaderboard for indie hackers, side projects, and tools.",
    },
  });

  const leaderboard = await prisma.leaderboard.create({
    data: {
      slug: "flagship",
      name: "Top Indie Projects Flagship",
      minIncrementFlat: 1, // $1
      minIncrementPct: 0.05, // 5%
    },
  });

  // Sample Projects Data for initial leaderboard in USD ($)
  const projectsData = [
    {
      email: "alex@takemyspot.lol",
      name: "Alex Rivera",
      username: "alexrivera",
      displayName: "Alex R.",
      title: "DevPulse AI",
      description: "AI-powered developer productivity telemetry & code review bot.",
      websiteUrl: "https://devpulse.ai",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80",
      amount: 14018, // #1
      bio: "Serial builder. Built 12 products in 12 months.",
    },
    {
      email: "sarah@takemyspot.lol",
      name: "Sarah Chen",
      username: "sarahchen",
      displayName: "Sarah Chen",
      title: "ShipFast Boilerplate",
      description: "The ultimate Next.js boilerplate to launch micro-SaaS apps in 24 hours.",
      websiteUrl: "https://shipfast.tech",
      avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80",
      amount: 13005, // #2
      bio: "Indie hacker. Helping builders launch faster.",
    },
    {
      email: "vikram@takemyspot.lol",
      name: "Vikram Sharma",
      username: "vikramsharma",
      displayName: "Vikram S.",
      title: "FormSnap Studio",
      description: "Beautiful embeddable micro-forms with instant Webhook analytics.",
      websiteUrl: "https://formsnap.dev",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80",
      amount: 12716, // #3
      bio: "Full-stack enthusiast & OSS contributor.",
    },
    {
      email: "elena@takemyspot.lol",
      name: "Elena Rostova",
      username: "elenarostova",
      displayName: "Elena R.",
      title: "IconCraft Studio",
      description: "Programmatic SVG icon generator for modern minimalist web UI.",
      websiteUrl: "https://iconcraft.io",
      avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1522542550221-31fd19575a2d?w=600&auto=format&fit=crop&q=80",
      amount: 12711, // #4
      bio: "Designer turned code tinkerer.",
    },
    {
      email: "david@takemyspot.lol",
      name: "David Miller",
      username: "davidm",
      displayName: "David Miller",
      title: "CronWatch Dog",
      description: "Zero-latency cron job monitoring & instant PagerDuty alerts.",
      websiteUrl: "https://cronwatch.dog",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80",
      amount: 9990,
      bio: "DevOps & SRE wizard.",
    },
    {
      email: "priya@takemyspot.lol",
      name: "Priya Patel",
      username: "priyapatel",
      displayName: "Priya Patel",
      title: "PromptVault AI",
      description: "Collaborative prompt engineering hub for engineering teams.",
      websiteUrl: "https://promptvault.ai",
      avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80",
      amount: 8500,
      bio: "AI researcher & product creator.",
    },
    {
      email: "marcus@takemyspot.lol",
      name: "Marcus Vance",
      username: "marcusv",
      displayName: "Marcus Vance",
      title: "TypeFlow Notes",
      description: "Distraction-free Markdown editor with bidirectional backlinks.",
      websiteUrl: "https://typeflow.app",
      avatarUrl: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&auto=format&fit=crop&q=80",
      amount: 7130,
      bio: "Obsessed with PKM and smooth typography.",
    },
    {
      email: "hannah@takemyspot.lol",
      name: "Hannah Schmidt",
      username: "hannahschmidt",
      displayName: "Hannah S.",
      title: "ColorPalette.lol",
      description: "Generates high-contrast accessible WCAG 3.0 color palettes.",
      websiteUrl: "https://colorpalette.lol",
      avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=600&auto=format&fit=crop&q=80",
      amount: 6130,
      bio: "UI engineer advocating for digital accessibility.",
    },
    {
      email: "liam@takemyspot.lol",
      name: "Liam O'Connor",
      username: "liamoc",
      displayName: "Liam O'Connor",
      title: "API Mock Engine",
      description: "Instant mock GraphQL & REST APIs generated from typescript types.",
      websiteUrl: "https://apimock.engine",
      avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80",
      amount: 5130,
      bio: "Backend architect.",
    },
    {
      email: "aisha@takemyspot.lol",
      name: "Aisha Khan",
      username: "aishakhan",
      displayName: "Aisha Khan",
      title: "FeedPulse Widgets",
      description: "Embed customer testimonials & social proof popups in 2 lines.",
      websiteUrl: "https://feedpulse.widgets",
      avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80",
      amount: 4500,
      bio: "Growth Hacker & SaaS builder.",
    },
    {
      email: "kenji@takemyspot.lol",
      name: "Kenji Sato",
      username: "kenjisato",
      displayName: "Kenji Sato",
      title: "PixelCraft Engine",
      description: "Low-poly 3D canvas generator for modern interactive landing pages.",
      websiteUrl: "https://pixelcraft.engine",
      avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80",
      amount: 3200,
      bio: "WebGL artist & creative developer.",
    },
    {
      email: "tanya@takemyspot.lol",
      name: "Tanya Morozov",
      username: "tanyamorozov",
      displayName: "Tanya M.",
      title: "DocuSign alternative (FreeSign)",
      description: "Open-source legally binding e-signature tool for indie creators.",
      websiteUrl: "https://freesign.open",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1450133064473-71024230f91b?w=600&auto=format&fit=crop&q=80",
      amount: 2100,
      bio: "Privacy advocate & OSS maintainer.",
    },
    {
      email: "carlos@takemyspot.lol",
      name: "Carlos Mendez",
      username: "carlosmendez",
      displayName: "Carlos M.",
      title: "SEO Keyword Radar",
      description: "Real-time Google search console anomaly detector and keyword tracker.",
      websiteUrl: "https://seoradar.app",
      avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=600&auto=format&fit=crop&q=80",
      amount: 1500,
      bio: "SEO nerd turning queries into MRR.",
    },
    {
      email: "chloe@takemyspot.lol",
      name: "Chloe Bennett",
      username: "chloebennett",
      displayName: "Chloe B.",
      title: "Subscribers.lol",
      description: "Newsletter analytics dashboard built for Substack and Beehiiv creators.",
      websiteUrl: "https://subscribers.lol",
      avatarUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&auto=format&fit=crop&q=80",
      amount: 900,
      bio: "Creator economy builder.",
    },
    {
      email: "admin@takemyspot.lol",
      name: "TakeMySpot Team",
      username: "takemyspot",
      displayName: "Takemyspot Official",
      title: "Take My Spot Platform",
      description: "The internet's default pay-to-rank competitive status leaderboard.",
      websiteUrl: "https://takemyspot.lol",
      avatarUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80",
      imageUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80",
      amount: 100,
      bio: "The team behind Takemyspot.lol",
    },
  ];

  let rank = 1;
  for (const item of projectsData) {
    const user = await prisma.user.create({
      data: {
        email: item.email,
        name: item.name,
        role: item.username === "takemyspot" ? "ADMIN" : "USER",
        profile: {
          create: {
            username: item.username,
            displayName: item.displayName,
            avatarUrl: item.avatarUrl,
            bio: item.bio,
            websiteUrl: item.websiteUrl,
            twitterUrl: `https://x.com/${item.username}`,
            githubUrl: `https://github.com/${item.username}`,
          },
        },
      },
      include: {
        profile: true,
      },
    });

    const listing = await prisma.listing.create({
      data: {
        profileId: user.profile!.id,
        categoryId: category.id,
        title: item.title,
        description: item.description,
        websiteUrl: item.websiteUrl,
        imageUrl: item.imageUrl,
        currentAmount: item.amount,
        status: "LIVE",
      },
    });

    await prisma.leaderboardEntry.create({
      data: {
        leaderboardId: leaderboard.id,
        listingId: listing.id,
        currentAmount: item.amount,
        rankCache: rank,
      },
    });

    // Create a initial bid record for history
    const payment = await prisma.payment.create({
      data: {
        userId: user.id,
        razorpayOrderId: `order_seed_${rank}_${Date.now()}`,
        razorpayPaymentId: `pay_seed_${rank}_${Date.now()}`,
        amount: item.amount,
        currency: "USD",
        status: "SUCCEEDED",
      },
    });

    await prisma.bid.create({
      data: {
        listingId: listing.id,
        amount: item.amount,
        status: "CONFIRMED",
        paymentId: payment.id,
      },
    });

    rank++;
  }

  console.log(`✅ Database successfully seeded with ${projectsData.length} active listings!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
