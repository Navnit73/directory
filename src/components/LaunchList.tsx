import { getCurrentUser } from "@/lib/auth";
import { upvotedIds, type ProductCard } from "@/lib/products";
import { ProductRow } from "./ProductRow";

/** A ranked list of products with the viewer's upvotes filled in. */
export async function LaunchList({ products, ranked = true }: { products: ProductCard[]; ranked?: boolean }) {
  const user = await getCurrentUser();
  const voted = await upvotedIds(user?.id, products.map((p) => p.id));
  return (
    <ol>
      {products.map((p, i) => (
        <ProductRow key={p.id} product={p} rank={ranked ? i + 1 : undefined} upvoted={voted.has(p.id)} signedIn={!!user} />
      ))}
    </ol>
  );
}
