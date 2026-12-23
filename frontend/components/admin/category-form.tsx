"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { sendRequest } from "@/lib/client-api";
import type { Category } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Pravila prate Laravel StoreCategoryRequest (jedinstvenost naziva provjerava server).
const schema = z.object({
  name: z.string().trim().min(1, "Naziv je obavezan.").max(255, "Naziv može imati najviše 255 znakova."),
});

type FormValues = z.infer<typeof schema>;

type Props = {
  category: Category | null;
  onSaved: (message: string) => void;
};

export function CategoryForm({ category, onSaved }: Props) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: category?.name ?? "" },
  });

  async function onSubmit(values: FormValues) {
    const result = category
      ? await sendRequest(`/categories/${category.id}`, "PUT", values)
      : await sendRequest("/categories", "POST", values);

    if (!result.ok) {
      setError("root", { message: result.message });
      return;
    }
    onSaved(category ? "Kategorija je spremljena." : "Kategorija je dodana.");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      {errors.root && <p className="text-sm text-destructive">{errors.root.message}</p>}

      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Naziv</Label>
        <Input id="name" aria-invalid={!!errors.name} {...register("name")} />
        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Spremanje..." : "Spremi"}
      </Button>
    </form>
  );
}
