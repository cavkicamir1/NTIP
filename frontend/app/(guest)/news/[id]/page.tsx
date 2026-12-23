import Link from "next/link";
import { notFound } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { News, Single } from "@/lib/types";

export default async function NewsDetailPage({ params }: PageProps<"/news/[id]">) {
  const { id } = await params;

  // Id koji nije broj odbijamo prije poziva (Laravel bi vratio 500).
  if (!/^\d+$/.test(id)) notFound();

  const res = await apiFetch(`/news/${id}`);
  // 404 dolazi i za neobjavljenu vijest.
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`API /news/${id} je vratio status ${res.status}.`);

  const { data: news } = (await res.json()) as Single<News>;

  return (
    <article className="flex max-w-2xl flex-col gap-4">
      <Link href="/news" className="text-sm text-muted-foreground hover:underline">
        ← Sve vijesti
      </Link>

      <h1 className="text-2xl font-semibold">{news.title}</h1>
      <p className="text-sm text-muted-foreground">
        {news.published_at && formatDate(news.published_at)}
        {news.author && ` · ${news.author.name}`}
      </p>

      {/* whitespace-pre-line zadržava nove redove iz sadržaja */}
      <div className="whitespace-pre-line">{news.content}</div>
    </article>
  );
}
