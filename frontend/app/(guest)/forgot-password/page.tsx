import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Zaboravljena lozinka",
};

export default function ForgotPasswordPage() {
  return (
    <div className="flex justify-center py-4">
      <ForgotPasswordForm />
    </div>
  );
}
