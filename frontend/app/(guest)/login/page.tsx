import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Prijava",
};

// Nakon promjene lozinke /reset-password preusmjerava na /login?reset=1.
export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { reset } = await searchParams;

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      {reset === "1" && (
        <p role="status" className="w-full max-w-sm rounded-md bg-success/10 px-4 py-3 text-sm text-success">
          Lozinka je promijenjena. Možeš se prijaviti.
        </p>
      )}
      <LoginForm />
    </div>
  );
}
