import DodoPayments from "dodopayments";

let client: DodoPayments | null = null;

export function dodo(): DodoPayments {
  if (!process.env.DODO_PAYMENTS_API_KEY) throw new Error("DODO_PAYMENTS_API_KEY is not set");
  client ??= new DodoPayments({
    bearerToken: process.env.DODO_PAYMENTS_API_KEY,
    // Anything but an explicit live_mode stays in test mode, so a typo never charges real cards.
    environment: process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode" ? "live_mode" : "test_mode",
    webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY ?? null,
  });
  return client;
}

export const instantLaunchProductId = () => process.env.DODO_INSTANT_LAUNCH_PRODUCT_ID || "";

/** Signature check only needs the webhook key, never the API key. */
export function webhookVerifier(): DodoPayments | null {
  const webhookKey = process.env.DODO_PAYMENTS_WEBHOOK_KEY;
  if (!webhookKey) return null;
  return new DodoPayments({ bearerToken: process.env.DODO_PAYMENTS_API_KEY || "verify-only", webhookKey });
}
