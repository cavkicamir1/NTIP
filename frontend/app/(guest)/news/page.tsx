import Link from "next/link";
import { apiJson } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { News, Paginated } from "@/lib/types";
import { Pagination } from "@/components/pagination";

export default async function NewsPage({ searchParams }: PageProps<"/news">) {
  const { page } = await searchParams;
  const currentPage = Number(typeof page === "string" ? page : "") || 1;

  // GET /news vraća samo objavljene vijesti (published_at u prošlosti).
  const news = await apiJson<Paginated<News>>(`/news?page=${currentPage}`);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Vijesti</h1>

      {news.data.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">Trenutno nema vijesti.</p>
      ) : (
        <ul className="flex flex-col divide-y">
          {news.data.map((item) => (
            <li key={item.id} className="py-4">
              <Link href={`/news/${item.id}`} className="text-lg font-medium hover:underline">
                {item.title}
              </Link>
              <p className="text-sm text-muted-foreground">
                {item.published_at && formatDate(item.published_at)}
                {item.author && ` · ${item.author.name}`}
              </p>
              <p className="mt-1 line-clamp-2 text-sm">{item.content}</p>
            </li>
          ))}
        </ul>
      )}

      <Pagination
        currentPage={news.meta.current_page}
        lastPage={news.meta.last_page}
        hrefFor={(p) => `/news?page=${p}`}
      />
    </div>
  );
}
