"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { sendFormData, sendRequest } from "@/lib/client-api";
import type { Category, Product } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Notice } from "@/components/admin/notice";
import { ProductImage } from "@/components/shop/product-image";

// Pravila prate Laravel UploadProductImageRequest.
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB

// Pravila prate Laravel StoreProductRequest.
const schema = z.object({
  category_id: z.string().min(1, "Odaberi kategoriju."),
  name: z.string().trim().min(1, "Naziv je obavezan.").max(255, "Naziv može imati najviše 255 znakova."),
  brand: z.string().trim().max(100, "Brend može imati najviše 100 znakova."),
  description: z.string().trim(),
  price: z.number({ error: "Unesi cijenu." }).min(0, "Cijena ne može biti negativna."),
  stock: z.number({ error: "Unesi stanje." }).int("Stanje mora biti cijeli broj.").min(0, "Stanje ne može biti negativno."),
  is_active: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

type Props = {
  product: Product | null;
  categories: Category[];
  onSaved: (notice: Notice) => void;
};

/** Odabrana slika i njen lokalni URL za pregled (blob:). */
type SelectedImage = { file: File; previewUrl: string };

export function ProductForm({ product, categories, onSaved }: Props) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      category_id: product?.category ? String(product.category.id) : "",
      name: product?.name ?? "",
      brand: product?.brand ?? "",
      description: product?.description ?? "",
      price: product?.price ?? 0,
      stock: product?.stock ?? 0,
      is_active: product?.is_active ?? true,
    },
  });

  const [image, setImage] = useState<SelectedImage | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  // Oslobodi blob URL kad se odabere druga slika ili se forma zatvori.
  useEffect(() => {
    if (!image) return;
    return () => URL.revokeObjectURL(image.previewUrl);
  }, [image]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setImageError(null);

    if (!file) {
      setImage(null);
      return;
    }
    if (!IMAGE_TYPES.includes(file.type)) {
      setImageError("Slika mora biti JPG, PNG ili WEBP.");
    } else if (file.size > MAX_IMAGE_SIZE) {
      setImageError("Slika može imati najviše 2 MB.");
    } else {
      setImage({ file, previewUrl: URL.createObjectURL(file) });
      return;
    }
    event.target.value = "";
    setImage(null);
  }

  async function onSubmit(values: FormValues) {
    if (imageError) return;

    const body = { ...values, category_id: Number(values.category_id) };

    // Novi proizvod: POST /products, izmjena: PUT /products/{id}
    const result = product
      ? await sendRequest<Product>(`/products/${product.id}`, "PUT", body)
      : await sendRequest<Product>("/products", "POST", body);

    if (!result.ok) {
      setError("root", { message: result.message });
      return;
    }

    const savedMessage = product ? "Proizvod je spremljen." : "Proizvod je dodan.";

    // Slika ide zasebno, tek kad znamo id proizvoda.
    if (image) {
      const formData = new FormData();
      formData.append("image", image.file);
      const upload = await sendFormData<Product>(`/products/${result.data.id}/image`, formData);

      if (!upload.ok) {
        // Proizvod je već spremljen; ponovno slanje forme bi napravilo duplikat, pa zatvaramo formu.
        onSaved({ type: "error", text: `${savedMessage} Slika nije spremljena: ${upload.message}` });
        return;
      }
    }

    onSaved({ type: "success", text: savedMessage });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      {errors.root && <p className="text-sm text-destructive">{errors.root.message}</p>}

      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Naziv</Label>
        <Input id="name" aria-invalid={!!errors.name} {...register("name")} />
        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="category_id">Kategorija</Label>
        {/* shadcn Select nije običan <select>, pa ga povezujemo preko Controller */}
        <Controller
          name="category_id"
          control={control}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="category_id" className="w-full" aria-invalid={!!errors.category_id}>
                <SelectValue placeholder="Odaberi kategoriju" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={String(category.id)}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.category_id && <p className="text-sm text-destructive">{errors.category_id.message}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="brand">Brend</Label>
        <Input id="brand" aria-invalid={!!errors.brand} {...register("brand")} />
        {errors.brand && <p className="text-sm text-destructive">{errors.brand.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="price">Cijena (KM)</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            min={0}
            aria-invalid={!!errors.price}
            {...register("price", { valueAsNumber: true })}
          />
          {errors.price && <p className="text-sm text-destructive">{errors.price.message}</p>}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="stock">Stanje (kom.)</Label>
          <Input
            id="stock"
            type="number"
            step="1"
            min={0}
            aria-invalid={!!errors.stock}
            {...register("stock", { valueAsNumber: true })}
          />
          {errors.stock && <p className="text-sm text-destructive">{errors.stock.message}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Opis</Label>
        <Textarea id="description" rows={3} {...register("description")} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="image">Slika</Label>
        {image ? (
          // Lokalni pregled (blob:) se ne šalje kroz Next optimizaciju slika.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.previewUrl} alt="Pregled odabrane slike" className="aspect-4/3 w-full max-w-60 rounded-md object-cover" />
        ) : (
          <ProductImage src={product?.image_url ?? null} alt={product?.name ?? "Slika proizvoda"} sizes="240px" className="max-w-60" />
        )}
        <Input
          id="image"
          type="file"
          accept={IMAGE_TYPES.join(",")}
          aria-invalid={!!imageError}
          onChange={handleImageChange}
        />
        <p className="text-xs text-muted-foreground">JPG, PNG ili WEBP, najviše 2 MB.</p>
        {imageError && <p className="text-sm text-destructive">{imageError}</p>}
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register("is_active")} />
        Aktivan (vidljiv u katalogu)
      </label>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Spremanje..." : "Spremi"}
      </Button>
    </form>
  );
}
