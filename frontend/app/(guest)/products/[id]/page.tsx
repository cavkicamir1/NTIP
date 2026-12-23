import Link from "next/link";
import { notFound } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { isLoggedIn } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import type { Product, Single } from "@/lib/types";
import { AddToCart } from "@/components/shop/add-to-cart";
import { StockLabel } from "@/components/shop/stock-label";
import { ProductImage } from "@/components/shop/product-image";

export default async function ProductPage({ params }: PageProps<"/products/[id]">) {
  const { id } = await params;

  // Laravel za id koji nije broj (npr. /products/abc) vraća 500, pa to odbijamo odmah.
  if (!/^\d+$/.test(id)) notFound();

  const res = await apiFetch(`/products/${id}`);
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`API /products/${id} je vratio status ${res.status}.`);

  const { data: product } = (await res.json()) as Single<Product>;

  // Neaktivni proizvodi se ne prikazuju u katalogu, pa ni ovdje.
  if (!product.is_active) notFound();

  const loggedIn = await isLoggedIn();

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <Link href="/" className="text-sm text-muted-foreground hover:underline">
        ← Nazad na katalog
      </Link>

      {/* Glavna slika stranice: preload da se učita odmah (LCP). */}
      <ProductImage src={product.image_url} alt={product.name} sizes="(min-width: 768px) 672px, 100vw" preload />

      <div>
        <h1 className="text-2xl font-semibold">{product.name}</h1>
        <p className="text-muted-foreground">
          {[product.brand, product.category?.name].filter(Boolean).join(" · ")}
        </p>
      </div>

      {product.description && <p>{product.description}</p>}

      <div className="flex items-center gap-4">
        <span className="text-2xl font-semibold">{formatPrice(product.price)}</span>
        <StockLabel stock={product.stock} />
      </div>

      <AddToCart productId={product.id} stock={product.stock} loggedIn={loggedIn} />
    </div>
  );
}
