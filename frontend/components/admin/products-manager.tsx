"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { sendRequest } from "@/lib/client-api";
import { formatPrice } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { NoticeAlert, type Notice } from "@/components/admin/notice";
import { ProductForm } from "@/components/admin/product-form";

type Props = {
  products: Product[];
  categories: Category[];
};

export function ProductsManager({ products, categories }: Props) {
  const router = useRouter();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  // null = novi proizvod, inače proizvod koji se mijenja
  const [editing, setEditing] = useState<Product | null>(null);

  function openForm(product: Product | null) {
    setEditing(product);
    setDialogOpen(true);
  }

  function handleSaved(result: Notice) {
    setDialogOpen(false);
    setNotice(result);
    router.refresh(); // ponovo učitaj listu sa servera
  }

  async function handleDelete(product: Product) {
    const result = await sendRequest(`/products/${product.id}`, "DELETE");
    setNotice(result.ok ? { type: "success", text: "Proizvod je obrisan." } : { type: "error", text: result.message });
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <NoticeAlert notice={notice} />

      <Button className="w-fit" onClick={() => openForm(null)}>
        Dodaj proizvod
      </Button>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Naziv</TableHead>
            <TableHead>Kategorija</TableHead>
            <TableHead className="text-right">Cijena</TableHead>
            <TableHead className="text-right">Stanje</TableHead>
            <TableHead>Aktivan</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                Nema proizvoda.
              </TableCell>
            </TableRow>
          )}
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell className="font-medium">{product.name}</TableCell>
              <TableCell>{product.category?.name}</TableCell>
              <TableCell className="text-right">{formatPrice(product.price)}</TableCell>
              <TableCell className="text-right">{product.stock}</TableCell>
              <TableCell>
                <Badge variant={product.is_active ? "default" : "secondary"}>{product.is_active ? "Da" : "Ne"}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="sm" onClick={() => openForm(product)}>
                  Uredi
                </Button>
                <ConfirmDelete itemName={`proizvod „${product.name}”`} onConfirm={() => handleDelete(product)} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Uredi proizvod" : "Novi proizvod"}</DialogTitle>
          </DialogHeader>
          {/* key: forma se resetuje za svaki proizvod */}
          <ProductForm key={editing?.id ?? "new"} product={editing} categories={categories} onSaved={handleSaved} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
