export interface Profile {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  bio?: string | null;
  websiteUrl?: string | null;
  twitterUrl?: string | null;
  githubUrl?: string | null;
}

export interface User {
  id: string;
  email: string;
  name?: string | null;
  role: "USER" | "ADMIN";
  profile?: Profile | null;
}

export interface Bid {
  id: string;
  amount: number;
  createdAt: string;
  status: "PENDING" | "CONFIRMED" | "FAILED" | "REFUNDED";
}

export interface Listing {
  id: string;
  profileId: string;
  profile: Profile;
  categoryId: string;
  category?: {
    id: string;
    slug: string;
    name: string;
  } | null;
  title: string;
  description: string;
  websiteUrl: string;
  imageUrl?: string | null;
  status: "PENDING" | "LIVE" | "REMOVED" | "BANNED";
  currentAmount: number;
  clicks?: number;
  createdAt: string;
  updatedAt: string;
  rank?: number;
  minBidRequired?: number;
  bids?: Bid[];
}

export interface LeaderboardEntry {
  id: string;
  leaderboardId: string;
  listingId: string;
  listing: Listing;
  currentAmount: number;
  rank: number;
}

export interface ActivityBid {
  id: string;
  amount: number;
  listingTitle: string;
  listingId: string;
  websiteUrl?: string | null;
  rank?: number;
  userName: string;
  userAvatar?: string | null;
  createdAt: string;
}
