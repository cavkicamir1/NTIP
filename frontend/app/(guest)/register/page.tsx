import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Registracija",
};

export default function RegisterPage() {
  return (
    <div className="flex justify-center py-4">
      <RegisterForm />
    </div>
  );
}
