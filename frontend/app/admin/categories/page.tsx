import { apiJson } from "@/lib/api";
import type { Category } from "@/lib/types";
import { CategoriesManager } from "@/components/admin/categories-manager";

export default async function AdminCategoriesPage() {
  // GET /categories nije paginiran i vraća products_count.
  const categories = await apiJson<{ data: Category[] }>("/categories");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Kategorije</h1>
      <CategoriesManager categories={categories.data} />
    </div>
  );
}
