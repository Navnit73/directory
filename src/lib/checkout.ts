import { prisma } from "./db";
import { dodo, instantLaunchProductId } from "./dodo";
import { SITE } from "./site";

/** Starts a Dodo checkout for an instant launch. Access is granted only by the verified webhook, never by the redirect. */
export async function startInstantCheckout(
  product: { id: string; name: string },
  user: { id: string; email: string; name: string }
): Promise<string> {
  const productId = instantLaunchProductId();
  if (!productId) throw new Error("DODO_INSTANT_LAUNCH_PRODUCT_ID is not set");

  const session = await dodo().checkoutSessions.create({
    product_cart: [{ product_id: productId, quantity: 1 }],
    customer: { email: user.email, name: user.name },
    metadata: { productId: product.id, userId: user.id },
    return_url: `${SITE.url}/dashboard?checkout=${product.id}`,
  });
  if (!session.checkout_url) throw new Error("Dodo returned no checkout URL");

  await prisma.payment.create({
    data: { userId: user.id, productId: product.id, dodoSessionId: session.session_id },
  });
  return session.checkout_url;
}
