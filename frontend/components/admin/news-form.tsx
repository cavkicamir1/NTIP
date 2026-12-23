"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { sendRequest } from "@/lib/client-api";
import type { News } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// Pravila prate Laravel StoreNewsRequest. Prazan datum = vijest nije objavljena.
const schema = z.object({
  title: z.string().trim().min(1, "Naslov je obavezan.").max(255, "Naslov može imati najviše 255 znakova."),
  content: z.string().trim().min(1, "Sadržaj je obavezan."),
  published_at: z.string(),
});

type FormValues = z.infer<typeof schema>;

/** ISO datum s API-ja -> vrijednost za <input type="datetime-local"> u lokalnom vremenu. */
function toInputValue(iso: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

type Props = {
  news: News | null;
  onSaved: (message: string) => void;
};

export function NewsForm({ news, onSaved }: Props) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: news?.title ?? "",
      content: news?.content ?? "",
      published_at: toInputValue(news?.published_at ?? null),
    },
  });

  async function onSubmit(values: FormValues) {
    const body = {
      title: values.title,
      content: values.content,
      // Lokalno vrijeme iz forme šaljemo kao ISO (UTC), jer Laravel radi u UTC.
      published_at: values.published_at ? new Date(values.published_at).toISOString() : null,
    };

    const result = news
      ? await sendRequest(`/news/${news.id}`, "PUT", body)
      : await sendRequest("/news", "POST", body);

    if (!result.ok) {
      setError("root", { message: result.message });
      return;
    }
    onSaved(news ? "Vijest je spremljena." : "Vijest je dodana.");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      {errors.root && <p className="text-sm text-destructive">{errors.root.message}</p>}

      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Naslov</Label>
        <Input id="title" aria-invalid={!!errors.title} {...register("title")} />
        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="content">Sadržaj</Label>
        <Textarea id="content" rows={6} aria-invalid={!!errors.content} {...register("content")} />
        {errors.content && <p className="text-sm text-destructive">{errors.content.message}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="published_at">Datum objave</Label>
        <Input id="published_at" type="datetime-local" {...register("published_at")} />
        <p className="text-xs text-muted-foreground">
          Ostavi prazno da vijest ne bude objavljena. Datum u budućnosti znači da se vijest prikazuje tek tada.
        </p>
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Spremanje..." : "Spremi"}
      </Button>
    </form>
  );
}
