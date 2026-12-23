import { apiJson } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { News, Paginated } from "@/lib/types";
import { Pagination } from "@/components/pagination";
import { NewsManager } from "@/components/admin/news-manager";

export default async function AdminNewsPage({ searchParams }: PageProps<"/admin/news">) {
  const { page } = await searchParams;
  const currentPage = Number(typeof page === "string" ? page : "") || 1;

  // GET /admin/news vraća sve vijesti, i neobjavljene.
  const news = await apiJson<Paginated<News>>(`/admin/news?page=${currentPage}`);

  // Datum formatiramo na serveru, da tekst bude isti i u pregledniku.
  const rows = news.data.map((item) => ({
    ...item,
    publishedLabel: item.published_at ? formatDate(item.published_at) : "Nije objavljena",
  }));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Vijesti</h1>
      <NewsManager news={rows} />
      <Pagination
        currentPage={news.meta.current_page}
        lastPage={news.meta.last_page}
        hrefFor={(p) => `/admin/news?page=${p}`}
      />
    </div>
  );
}
