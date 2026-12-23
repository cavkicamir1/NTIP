"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { sendRequest } from "@/lib/client-api";
import type { News } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { NewsForm } from "@/components/admin/news-form";
import { NoticeAlert, type Notice } from "@/components/admin/notice";

type NewsRow = News & { publishedLabel: string };

export function NewsManager({ news }: { news: NewsRow[] }) {
  const router = useRouter();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<News | null>(null);

  function openForm(item: News | null) {
    setEditing(item);
    setDialogOpen(true);
  }

  function handleSaved(message: string) {
    setDialogOpen(false);
    setNotice({ type: "success", text: message });
    router.refresh();
  }

  async function handleDelete(item: News) {
    const result = await sendRequest(`/news/${item.id}`, "DELETE");
    setNotice(result.ok ? { type: "success", text: "Vijest je obrisana." } : { type: "error", text: result.message });
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <NoticeAlert notice={notice} />

      <Button className="w-fit" onClick={() => openForm(null)}>
        Dodaj vijest
      </Button>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Naslov</TableHead>
            <TableHead>Autor</TableHead>
            <TableHead>Objava</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {news.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                Nema vijesti.
              </TableCell>
            </TableRow>
          )}
          {news.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.title}</TableCell>
              <TableCell>{item.author?.name}</TableCell>
              <TableCell className={item.published_at ? undefined : "text-muted-foreground"}>
                {item.publishedLabel}
              </TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="sm" onClick={() => openForm(item)}>
                  Uredi
                </Button>
                <ConfirmDelete itemName={`vijest „${item.title}”`} onConfirm={() => handleDelete(item)} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Uredi vijest" : "Nova vijest"}</DialogTitle>
          </DialogHeader>
          <NewsForm key={editing?.id ?? "new"} news={editing} onSaved={handleSaved} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
