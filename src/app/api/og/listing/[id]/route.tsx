import { ImageResponse } from "next/og";
import { prisma } from "@/lib/db";



export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        profile: true,
        entries: true,
      },
    });

    if (!listing) {
      return new Response("Listing not found", { status: 404 });
    }

    const leaderboard = await prisma.leaderboardEntry.findMany({
      where: { leaderboardId: listing.entries[0]?.leaderboardId },
      orderBy: { currentAmount: "desc" },
    });

    const rankIndex = leaderboard.findIndex((e) => e.listingId === id);
    const rank = rankIndex !== -1 ? rankIndex + 1 : "Unranked";
    const amount = Number(listing.currentAmount);

    return new ImageResponse(
      (
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#09090b",
            backgroundImage: "radial-gradient(circle at 50% 0%, #1e1b4b 0%, #09090b 70%)",
            color: "#ffffff",
            padding: "40px 60px",
            fontFamily: "sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "30px",
            }}
          >
            <div
              style={{
                fontSize: "24px",
                fontWeight: "bold",
                color: "#ff3366",
                letterSpacing: "2px",
                textTransform: "uppercase",
              }}
            >
              Take My Spot • takemyspot.lol
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              backgroundColor: "rgba(24, 24, 27, 0.8)",
              border: "2px solid #27272a",
              borderRadius: "24px",
              padding: "40px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div
                style={{
                  fontSize: "42px",
                  fontWeight: "900",
                  color: "#ffffff",
                  marginBottom: "8px",
                }}
              >
                {listing.title}
              </div>
              <div
                style={{
                  fontSize: "22px",
                  color: "#a1a1aa",
                  marginBottom: "16px",
                }}
              >
                {listing.profile.displayName} • @{listing.profile.username}
              </div>
              <div
                style={{
                  fontSize: "18px",
                  color: "#71717a",
                }}
              >
                {listing.description.substring(0, 90)}...
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                justifyContent: "center",
                backgroundColor: "#18181b",
                border: "2px solid #ff3366",
                borderRadius: "20px",
                padding: "24px 36px",
              }}
            >
              <div style={{ fontSize: "18px", color: "#ff3366", fontWeight: "bold", textTransform: "uppercase" }}>
                Current Rank
              </div>
              <div style={{ fontSize: "64px", fontWeight: "900", color: "#ffffff", lineHeight: 1 }}>
                #{rank}
              </div>
              <div style={{ fontSize: "28px", fontWeight: "bold", color: "#10b981", marginTop: "8px" }}>
                ${amount.toLocaleString()}
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: "30px",
              fontSize: "20px",
              color: "#e4e4e7",
              textAlign: "center",
            }}
          >
            "Think you deserve #{rank}? Pay to outbid me on Takemyspot.lol"
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (error) {
    console.error("OG Image generation error:", error);
    return new Response("Failed to generate social card", { status: 500 });
  }
}
