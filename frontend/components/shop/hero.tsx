import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

// Gradijent ide od primarne boje do njene tamnije nijanse (primary pomiješana s 30% crne).
// Koristi samo --primary iz teme, pa se mijenja zajedno s temom, a bijeli tekst ostaje čitljiv.
export function Hero() {
  return (
    <section className="rounded-xl bg-linear-to-br from-primary to-[color-mix(in_oklch,var(--primary),black_30%)] px-6 py-12 text-primary-foreground sm:px-10 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Oprema za svaki trening</h1>
      <p className="mt-3 max-w-xl text-lg text-primary-foreground/90">
        Tenisice, odjeća i rekviziti za trčanje, fitness i sportove s loptom, na jednom mjestu.
      </p>
      <Link
        href="#ponuda"
        className={buttonVariants({ variant: "secondary", size: "lg", className: "mt-6" })}
      >
        Pogledaj ponudu
      </Link>
    </section>
  );
}
