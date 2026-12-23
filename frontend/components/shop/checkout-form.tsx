"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { applyServerErrors } from "@/components/auth/server-errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Pravila prate Laravel StoreOrderRequest.
const schema = z.object({
  first_name: z.string().trim().min(1, "Ime je obavezno.").max(100, "Ime može imati najviše 100 znakova."),
  last_name: z.string().trim().min(1, "Prezime je obavezno.").max(100, "Prezime može imati najviše 100 znakova."),
  phone: z
    .string()
    .trim()
    .min(1, "Broj telefona je obavezan.")
    .min(6, "Broj telefona mora imati najmanje 6 znakova.")
    .max(30, "Broj telefona može imati najviše 30 znakova.")
    .regex(/^(?=.*\d)[0-9\s+\-/()]+$/, "Broj telefona smije sadržavati samo cifre, razmak, +, -, / i zagrade."),
  shipping_address: z
    .string()
    .trim()
    .min(1, "Adresa dostave je obavezna.")
    .max(255, "Adresa može imati najviše 255 znakova."),
  city: z.string().trim().min(1, "Grad je obavezan.").max(100, "Grad može imati najviše 100 znakova."),
  postal_code: z
    .string()
    .trim()
    .min(1, "Poštanski broj je obavezan.")
    .max(20, "Poštanski broj može imati najviše 20 znakova."),
});

type FormValues = z.infer<typeof schema>;

const FIELDS: (keyof FormValues)[] = ["first_name", "last_name", "phone", "shipping_address", "city", "postal_code"];

type Props = {
  /** Unaprijed popunjeno iz imena prijavljenog korisnika. */
  defaultFirstName?: string;
  defaultLastName?: string;
};

export function CheckoutForm({ defaultFirstName = "", defaultLastName = "" }: Props) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      first_name: defaultFirstName,
      last_name: defaultLastName,
      phone: "",
      shipping_address: "",
      city: "",
      postal_code: "",
    },
  });

  async function onSubmit(values: FormValues) {
    let res: Response;
    try {
      res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(values),
      });
    } catch {
      setError("root", { message: "Server nije dostupan. Pokušaj ponovo." });
      return;
    }

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      // Greške za korpu (npr. nema dovoljno na stanju) dolaze pod `cart` i prikazuju se iznad forme.
      applyServerErrors(res.status, data, setError, FIELDS);
      return;
    }

    router.push(`/orders/${data.data.id}?created=1`);
    router.refresh();
  }

  /** Polje s labelom i porukom o grešci. */
  function field(name: keyof FormValues, label: string, props: React.ComponentProps<"input"> = {}) {
    const error = errors[name];
    return (
      <div className="flex flex-col gap-2">
        <Label htmlFor={name}>{label}</Label>
        <Input
          id={name}
          aria-invalid={!!error}
          aria-describedby={error ? `${name}-error` : undefined}
          {...props}
          {...register(name)}
        />
        {error && (
          <p id={`${name}-error`} className="text-sm text-destructive">
            {error.message}
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Podaci za dostavu</h2>

      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {field("first_name", "Ime", { autoComplete: "given-name" })}
        {field("last_name", "Prezime", { autoComplete: "family-name" })}
      </div>

      {field("phone", "Broj telefona", { type: "tel", autoComplete: "tel", placeholder: "npr. +387 61 123 456" })}

      {field("shipping_address", "Adresa", { autoComplete: "street-address", placeholder: "Ulica i broj" })}

      <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
        {field("city", "Grad", { autoComplete: "address-level2" })}
        {field("postal_code", "Poštanski broj", { autoComplete: "postal-code", inputMode: "numeric" })}
      </div>

      <Button type="submit" className="w-fit" disabled={isSubmitting}>
        {isSubmitting ? "Naručivanje..." : "Naruči"}
      </Button>
    </form>
  );
}
