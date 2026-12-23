"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { applyServerErrors } from "@/components/auth/server-errors";

// Pravila prate Laravel ResetPasswordRequest: min:8 i confirmed.
const schema = z
  .object({
    password: z.string().min(8, "Lozinka mora imati najmanje 8 znakova."),
    password_confirmation: z.string().min(1, "Potvrdi lozinku."),
  })
  .refine((values) => values.password === values.password_confirmation, {
    message: "Lozinke se ne poklapaju.",
    path: ["password_confirmation"],
  });

type FormValues = z.infer<typeof schema>;

type Props = {
  // token i email dolaze iz linka u mailu (?token=...&email=...)
  token: string;
  email: string;
};

export function ResetPasswordForm({ token, email }: Props) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", password_confirmation: "" },
  });

  async function onSubmit(values: FormValues) {
    let res: Response;
    try {
      res = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ token, email, ...values }),
      });
    } catch {
      setError("root", { message: "Server nije dostupan. Pokušaj ponovo." });
      return;
    }

    const data = await res.json().catch(() => ({}));

    if (res.status === 429) {
      setError("root", { message: "Previše pokušaja, pokušaj ponovo za minutu." });
      return;
    }
    if (!res.ok) {
      // Neispravan ili istekao link: Laravel vraća grešku na polju email,
      // a to polje nije u formi, pa poruka ide iznad forme (root).
      applyServerErrors(res.status, data, setError, ["password", "password_confirmation"]);
      return;
    }

    router.push("/login?reset=1");
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Nova lozinka</CardTitle>
        <CardDescription>Postavi novu lozinku za {email}.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="flex flex-col gap-4">
          {errors.root && (
            <div role="alert" className="flex flex-col gap-1 text-sm text-destructive">
              <p>{errors.root.message}</p>
              <Link href="/forgot-password" className="underline underline-offset-4">
                Zatraži novi link
              </Link>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Nova lozinka</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="password_confirmation">Potvrda lozinke</Label>
            <Input
              id="password_confirmation"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.password_confirmation}
              {...register("password_confirmation")}
            />
            {errors.password_confirmation && (
              <p className="text-sm text-destructive">{errors.password_confirmation.message}</p>
            )}
          </div>
        </CardContent>
        <CardFooter className="mt-6">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Spremanje..." : "Promijeni lozinku"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
