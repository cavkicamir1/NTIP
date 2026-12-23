import { Suspense } from "react";
import Form from "next/form";
import { WeatherWidget } from "@/components/weather-widget";
import { Hero } from "@/components/shop/hero";
import { Skeleton } from "@/components/ui/skeleton";
import { apiJson } from "@/lib/api";
import type { Category, Paginated, Product } from "@/lib/types";
import { ProductCard } from "@/components/shop/product-card";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** searchParams vrijednost može biti i niz (?a=1&a=2); uzimamo samo tekst. */
function param(value: string | string[] | undefined) {
  return typeof value === "string" ? value : "";
}

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const search = param(params.search);
  const categoryId = param(params.category_id);
  const page = Number(param(params.page)) || 1;

  // Filteri i stranica iz URL-a idu nepromijenjeni na Laravel.
  const filters = new URLSearchParams();
  if (search) filters.set("search", search);
  if (categoryId) filters.set("category_id", categoryId);

  const [products, categories] = await Promise.all([
    apiJson<Paginated<Product>>(`/products?${filters}&page=${page}`),
    apiJson<{ data: Category[] }>("/categories"),
  ]);

  function hrefFor(newPage: number) {
    const query = new URLSearchParams(filters);
    query.set("page", String(newPage));
    return `/?${query}`;
  }

  return (
    <div className="flex flex-col gap-6">
      <Hero />

      {/* Prognoza se učitava zasebno i ne usporava katalog. */}
      <Suspense fallback={<Skeleton className="h-48 w-full" />}>
        <WeatherWidget />
      </Suspense>

      {/* id="ponuda" je cilj dugmeta u hero sekciji; scroll-mt da naslov ne ode ispod sticky navbara */}
      <h2 id="ponuda" className="scroll-mt-20 text-2xl font-semibold">
        Katalog
      </h2>

      {/* GET forma: filteri završe u URL-u (?search=&category_id=), pa rade back i dijeljenje linka.
          key resetuje polja kad se URL promijeni (npr. dugme nazad). */}
      <Form action="/" key={`${search}|${categoryId}`} className="flex flex-col gap-3 sm:flex-row">
        <Input name="search" placeholder="Pretraži proizvode..." defaultValue={search} className="sm:max-w-xs" />
        <select
          name="category_id"
          defaultValue={categoryId}
          className="h-9 rounded-md border bg-transparent px-3 text-sm"
          aria-label="Kategorija"
        >
          <option value="">Sve kategorije</option>
          {categories.data.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <Button type="submit">Traži</Button>
      </Form>

      {products.data.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">Nema proizvoda za zadane filtere.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.data.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      <Pagination currentPage={products.meta.current_page} lastPage={products.meta.last_page} hrefFor={hrefFor} />
    </div>
  );
}
