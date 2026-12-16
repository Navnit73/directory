import { Polar } from "@polar-sh/sdk";

export const polar = new Polar({
  accessToken: process.env.POLAR_ACCESS_TOKEN || "",
  server: process.env.POLAR_ENV === "production" ? "production" : "sandbox",
});

export interface CreatePolarCheckoutParams {
  listingId: string;
  listingTitle: string;
  customAmount: number; // in USD dollars (e.g., 1 or 10.5)
  userEmail?: string;
  returnUrl?: string;
}

/**
 * Creates a Polar checkout session URL for custom rank placement
 */
export async function createPolarCheckout({
  listingId,
  listingTitle,
  customAmount,
  userEmail,
  returnUrl,
}: CreatePolarCheckoutParams): Promise<{ checkoutUrl: string; checkoutId: string }> {
  const isDevMode =
    !process.env.POLAR_ACCESS_TOKEN ||
    process.env.POLAR_ACCESS_TOKEN.includes("demo") ||
    process.env.POLAR_ACCESS_TOKEN.includes("test");

  const amountInCents = Math.round(customAmount * 100);
  const baseUrl = returnUrl || process.env.NEXT_PUBLIC_APP_URL || "https://takemyspot.lol";

  if (isDevMode) {
    console.log(`[Polar Dev Mode] Simulating checkout creation for listing ${listingId} ($${customAmount})`);
    const mockId = `checkout_mock_${Date.now()}`;
    return {
      checkoutUrl: `${baseUrl}/api/payments/polar-success?checkout_id=${mockId}&mock=true&listing_id=${listingId}&amount=${customAmount}`,
      checkoutId: mockId,
    };
  }

  const successUrl = `${baseUrl}/api/payments/polar-success?checkout_id={CHECKOUT_ID}&listing_id=${listingId}&amount=${customAmount}`;

  try {
    let productId = process.env.POLAR_PRODUCT_ID;

    // If no POLAR_PRODUCT_ID is set in env, dynamically fetch the organization's first product
    if (!productId) {
      try {
        const productsList = await polar.products.list({ limit: 10 });
        const items = (productsList as any)?.result?.items || (productsList as any)?.items || [];
        if (items.length > 0) {
          productId = items[0].id;
          console.log(`[Polar] Auto-detected Product ID: ${productId}`);
        }
      } catch (err) {
        console.warn("[Polar] Could not auto-fetch product ID from Polar API:", err);
      }
    }

    // Sanitize guest emails
    const validCustomerEmail =
      userEmail && !userEmail.endsWith("@takemyspot.lol") && userEmail.includes("@")
        ? userEmail
        : undefined;

    const payload: any = {
      products: productId ? [productId] : undefined,
      amount: amountInCents,
      currency: "usd",
      successUrl,
      customerEmail: validCustomerEmail,
      metadata: {
        listingId,
        customAmount: customAmount.toString(),
      },
    };

    if (!productId && process.env.POLAR_CHECKOUT_LINK) {
      const checkoutLink = new URL(process.env.POLAR_CHECKOUT_LINK);
      checkoutLink.searchParams.set("amount", amountInCents.toString());
      checkoutLink.searchParams.set("metadata[listingId]", listingId);
      checkoutLink.searchParams.set("metadata[customAmount]", customAmount.toString());
      if (validCustomerEmail) {
        checkoutLink.searchParams.set("customer_email", validCustomerEmail);
      }

      console.log(`[Polar Checkout Link] Redirecting via checkout link: ${checkoutLink.toString()}`);
      return {
        checkoutUrl: checkoutLink.toString(),
        checkoutId: `cl_${Date.now()}`,
      };
    }

    if (!productId) {
      throw new Error(
        "Polar Checkout requires a Product ID. Please set POLAR_PRODUCT_ID in .env or grant 'products:read' scope to your API Token."
      );
    }

    const response = await polar.checkouts.create({
      products: [productId],
      amount: amountInCents,
      currency: "usd",
      successUrl,
      customerEmail: validCustomerEmail,
      metadata: {
        listingId,
        customAmount: customAmount.toString(),
      },
    });

    return {
      checkoutUrl: response.url,
      checkoutId: response.id,
    };
  } catch (error: any) {
    console.error("[Polar API Error]:", error);
    throw new Error(error?.message || "Failed to initialize Polar checkout session.");
  }
}
