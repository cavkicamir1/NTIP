"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { applyServerErrors } from "@/components/auth/server-errors";

const schema = z.object({
  email: z.string().trim().min(1, "Email je obavezan.").pipe(z.email("Unesi ispravan email.")),
});

type FormValues = z.infer<typeof schema>;

export function ForgotPasswordForm() {
  // Poruka s API-ja nakon uspješnog slanja (ista bez obzira postoji li račun).
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: FormValues) {
    let res: Response;
    try {
      res = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(values),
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
      applyServerErrors(res.status, data, setError, ["email"]);
      return;
    }

    setSuccessMessage(data.message);
  }

  const backToLogin = (
    <Link href="/login" className="text-sm text-muted-foreground underline underline-offset-4">
      Nazad na prijavu
    </Link>
  );

  // Nakon uspjeha umjesto forme prikazujemo samo poruku s API-ja.
  if (successMessage) {
    return (
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Provjeri email</CardTitle>
        </CardHeader>
        <CardContent>
          <p role="status" className="rounded-md bg-success/10 px-4 py-3 text-sm text-success">
            {successMessage}
          </p>
        </CardContent>
        <CardFooter className="mt-6">{backToLogin}</CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Zaboravljena lozinka</CardTitle>
        <CardDescription>Unesi email i poslat ćemo ti link za promjenu lozinke.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="flex flex-col gap-4">
          {errors.root && (
            <p role="alert" className="text-sm text-destructive">
              {errors.root.message}
            </p>
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
            {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
          </div>
        </CardContent>
        <CardFooter className="mt-6 flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Slanje..." : "Pošalji link"}
          </Button>
          {backToLogin}
        </CardFooter>
      </form>
    </Card>
  );
}
