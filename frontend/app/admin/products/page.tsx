import { apiJson } from "@/lib/api";
import type { Category, Paginated, Product } from "@/lib/types";
import { Pagination } from "@/components/pagination";
import { ProductsManager } from "@/components/admin/products-manager";

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const { page } = await searchParams;
  const currentPage = Number(typeof page === "string" ? page : "") || 1;

  // Laravel nema posebnu admin listu proizvoda: GET /products vraća samo aktivne proizvode.
  const [products, categories] = await Promise.all([
    apiJson<Paginated<Product>>(`/products?page=${currentPage}`),
    apiJson<{ data: Category[] }>("/categories"),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Proizvodi</h1>
      <ProductsManager products={products.data} categories={categories.data} />
      <Pagination
        currentPage={products.meta.current_page}
        lastPage={products.meta.last_page}
        hrefFor={(p) => `/admin/products?page=${p}`}
      />
    </div>
  );
}
