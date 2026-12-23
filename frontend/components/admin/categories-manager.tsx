"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { sendRequest } from "@/lib/client-api";
import type { Category } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CategoryForm } from "@/components/admin/category-form";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { NoticeAlert, type Notice } from "@/components/admin/notice";

export function CategoriesManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  function openForm(category: Category | null) {
    setEditing(category);
    setDialogOpen(true);
  }

  function handleSaved(message: string) {
    setDialogOpen(false);
    setNotice({ type: "success", text: message });
    router.refresh();
  }

  async function handleDelete(category: Category) {
    // Za kategoriju s proizvodima Laravel vraća 422: "Kategorija ima proizvode i ne može se obrisati."
    const result = await sendRequest(`/categories/${category.id}`, "DELETE");
    setNotice(result.ok ? { type: "success", text: "Kategorija je obrisana." } : { type: "error", text: result.message });
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <NoticeAlert notice={notice} />

      <Button className="w-fit" onClick={() => openForm(null)}>
        Dodaj kategoriju
      </Button>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Naziv</TableHead>
            <TableHead className="text-right">Broj proizvoda</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.length === 0 && (
            <TableRow>
              <TableCell colSpan={3} className="py-8 text-center text-muted-foreground">
                Nema kategorija.
              </TableCell>
            </TableRow>
          )}
          {categories.map((category) => (
            <TableRow key={category.id}>
              <TableCell className="font-medium">{category.name}</TableCell>
              <TableCell className="text-right">{category.products_count ?? 0}</TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="sm" onClick={() => openForm(category)}>
                  Uredi
                </Button>
                <ConfirmDelete itemName={`kategoriju „${category.name}”`} onConfirm={() => handleDelete(category)} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Uredi kategoriju" : "Nova kategorija"}</DialogTitle>
          </DialogHeader>
          <CategoryForm key={editing?.id ?? "new"} category={editing} onSaved={handleSaved} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
