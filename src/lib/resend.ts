import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY || "re_takemyspot_resend_demo_key";
const resend = new Resend(resendApiKey);

export async function sendOutbidEmail(params: {
  toEmail: string;
  userName: string;
  listingTitle: string;
  previousRank: number;
  newRank: number;
  outbidAmount: number;
  outbidByName: string;
  listingId: string;
}) {
  const { toEmail, userName, listingTitle, previousRank, outbidAmount, outbidByName, listingId } = params;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const reclaimUrl = `${appUrl}/listing/${listingId}`;

  const subject = `🚨 Someone just outbid your #${previousRank} spot on Take My Spot!`;
  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0a0a0c; color: #ffffff; padding: 40px; border-radius: 12px;">
      <h1 style="color: #ff3366; font-size: 28px; margin-bottom: 8px;">YOU'VE BEEN OUTBID! ⚡</h1>
      <p style="font-size: 16px; color: #a1a1aa;">Rude, right?</p>
      
      <div style="background: #18181b; border: 1fr solid #27272a; padding: 24px; border-radius: 8px; margin: 24px 0;">
        <p style="margin: 0 0 12px 0; font-size: 16px;">Hey <strong>${userName}</strong>,</p>
        <p style="margin: 0 0 12px 0; font-size: 16px; color: #e4e4e7;">
          <strong>${outbidByName}</strong> just paid <strong>$${outbidAmount.toLocaleString()}</strong> to claim a higher spot for <em>"${listingTitle}"</em> on Take My Spot.
        </p>
        <p style="margin: 0; font-size: 14px; color: #a1a1aa;">
          Your listing was pushed down to rank #${previousRank + 1}.
        </p>
      </div>

      <div style="text-align: center; margin: 32px 0;">
        <a href="${reclaimUrl}" style="background-color: #ff3366; color: #ffffff; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px; display: inline-block;">
          RECLAIM YOUR SPOT NOW →
        </a>
      </div>

      <hr style="border: none; border-top: 1fr solid #27272a; margin: 32px 0;" />
      <p style="font-size: 12px; color: #71717a; text-align: center;">
        Take My Spot — The internet's default pay-to-rank competitive leaderboard.
      </p>
    </div>
  `;

  if (resendApiKey === "re_takemyspot_resend_demo_key") {
    console.log(`[RESEND DEMO EMAIL LOGGED] To: ${toEmail} | Subject: ${subject}`);
    return { success: true, demo: true };
  }

  try {
    const data = await resend.emails.send({
      from: "Take My Spot <notifications@takemyspot.lol>",
      to: toEmail,
      subject,
      html: htmlBody,
    });
    return { success: true, data };
  } catch (error) {
    console.error("Error sending Resend email:", error);
    return { success: false, error };
  }
}

export async function sendWelcomeEmail(toEmail: string, userName: string) {
  const subject = "Welcome to Take My Spot — Think you deserve #1?";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const htmlBody = `
    <div style="font-family: sans-serif; background: #0a0a0c; color: #fff; padding: 30px;">
      <h2>Welcome aboard, ${userName}! 🎉</h2>
      <p>You're ready to submit your project and start climbing the ranks.</p>
      <a href="${appUrl}/dashboard" style="background: #2563eb; color: #fff; padding: 10px 20px; border-radius: 6px; text-decoration: none;">Go to Dashboard</a>
    </div>
  `;

  if (resendApiKey === "re_takemyspot_resend_demo_key") {
    console.log(`[RESEND DEMO WELCOME EMAIL] To: ${toEmail}`);
    return { success: true, demo: true };
  }

  try {
    const data = await resend.emails.send({
      from: "Take My Spot <welcome@takemyspot.lol>",
      to: toEmail,
      subject,
      html: htmlBody,
    });
    return { success: true, data };
  } catch (error) {
    return { success: false, error };
  }
}
