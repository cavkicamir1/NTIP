import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Nova lozinka",
};

/** searchParams vrijednost može biti i niz (?a=1&a=2); uzimamo samo tekst. */
function param(value: string | string[] | undefined) {
  return typeof value === "string" ? value : "";
}

// Link iz maila: /reset-password?token=...&email=...
export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const params = await searchParams;
  const token = param(params.token);
  const email = param(params.email);

  if (!token || !email) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <h1 className="text-2xl font-semibold">Link nije potpun</h1>
        <p className="text-muted-foreground">
          Link za promjenu lozinke nije ispravan. Otvori ga ponovo iz maila ili zatraži novi.
        </p>
        <Link href="/forgot-password" className="underline underline-offset-4">
          Zatraži novi link
        </Link>
      </div>
    );
  }

  return (
    <div className="flex justify-center py-4">
      <ResetPasswordForm token={token} email={email} />
    </div>
  );
}
