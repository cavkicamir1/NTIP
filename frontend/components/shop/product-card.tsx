import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { StockLabel } from "@/components/shop/stock-label";
import { ProductImage } from "@/components/shop/product-image";

export function ProductCard({ product }: { product: Product }) {
  return (
    // Hover: kartica se blago podigne, dobije sjenu i rub u primarnoj boji.
    <Card className="transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:ring-primary/40">
      <CardContent>
        <ProductImage
          src={product.image_url}
          alt={product.name}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        />
      </CardContent>
      <CardHeader>
        <CardTitle className="text-base">{product.name}</CardTitle>
        {product.brand && <CardDescription>{product.brand}</CardDescription>}
      </CardHeader>
      <CardContent className="flex items-end justify-between gap-2">
        {/* tabular-nums: cifre iste širine, cijene se uredno poravnaju */}
        <span className="text-2xl font-bold tabular-nums">{formatPrice(product.price)}</span>
        <StockLabel stock={product.stock} />
      </CardContent>
      <CardFooter className="mt-auto">
        <Link href={`/products/${product.id}`} className={buttonVariants({ className: "w-full" })}>
          Detalji
        </Link>
      </CardFooter>
    </Card>
  );
}
