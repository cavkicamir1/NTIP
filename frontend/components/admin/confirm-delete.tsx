"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

type Props = {
  /** Šta se briše, npr. "proizvod „Nike Pegasus”" */
  itemName: string;
  onConfirm: () => void;
  disabled?: boolean;
};

/** Dugme "Obriši" koje prvo traži potvrdu. */
export function ConfirmDelete({ itemName, onConfirm, disabled }: Props) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-destructive" disabled={disabled}>
          Obriši
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Da li sigurno želiš obrisati?</AlertDialogTitle>
          <AlertDialogDescription>Brišeš {itemName}. Ova radnja se ne može poništiti.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Odustani</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            Obriši
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
