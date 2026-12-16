export interface CategoryOption {
  slug: string;
  name: string;
  iconName: string;
}

export const CATEGORIES: CategoryOption[] = [
  { slug: "seo-ai-visibility", name: "SEO & AI Visibility", iconName: "Search" },
  { slug: "ai-agents-infrastructure", name: "AI Agents & Infrastructure", iconName: "Bot" },
  { slug: "ai-media-generation", name: "AI Media Generation", iconName: "Sparkles" },
  { slug: "marketing-advertising", name: "Marketing & Advertising", iconName: "Megaphone" },
  { slug: "developer-tools", name: "Developer Tools", iconName: "Code2" },
  { slug: "productivity-personal-tools", name: "Productivity & Personal Tools", iconName: "SlidersHorizontal" },
  { slug: "people-profiles", name: "People & Profiles", iconName: "User" },
  { slug: "design-creative", name: "Design & Creative", iconName: "Palette" },
  { slug: "social-media-creator-tools", name: "Social Media & Creator Tools", iconName: "Share2" },
  { slug: "writing-content", name: "Writing & Content", iconName: "FileText" },
  { slug: "sales-lead-generation", name: "Sales & Lead Generation", iconName: "Target" },
  { slug: "business-finance-legal", name: "Business, Finance & Legal", iconName: "Scale" },
  { slug: "games-entertainment", name: "Games & Entertainment", iconName: "Gamepad2" },
  { slug: "education-learning", name: "Education & Learning", iconName: "GraduationCap" },
  { slug: "health-fitness-wellness", name: "Health, Fitness & Wellness", iconName: "Heart" },
  { slug: "ecommerce-retail", name: "Ecommerce & Retail", iconName: "ShoppingCart" },
  { slug: "directories-launch-discovery", name: "Directories, Launch & Discovery", iconName: "Compass" },
  { slug: "hiring-jobs-careers", name: "Hiring, Jobs & Careers", iconName: "Briefcase" },
  { slug: "audio-voice-podcasting", name: "Audio, Voice & Podcasting", iconName: "Mic" },
  { slug: "crypto-web3-investing", name: "Crypto, Web3 & Investing", iconName: "Coins" },
  { slug: "agencies-studios-services", name: "Agencies, Studios & Services", iconName: "Building2" },
  { slug: "security-privacy-compliance", name: "Security, Privacy & Compliance", iconName: "ShieldCheck" },
  { slug: "travel-local-lifestyle", name: "Travel, Local & Lifestyle", iconName: "MapPin" },
  { slug: "media-news", name: "Media & News", iconName: "Newspaper" },
  { slug: "domains-web-assets", name: "Domains & Web Assets", iconName: "Globe" },
  { slug: "leaderboards-attention-markets", name: "Leaderboards & Attention Markets", iconName: "Trophy" },
  { slug: "real-estate-property", name: "Real Estate & Property", iconName: "Home" },
  { slug: "other", name: "Other", iconName: "LayoutGrid" },
];
