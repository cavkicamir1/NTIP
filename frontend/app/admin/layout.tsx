import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { ListSkeleton } from "@/components/list-skeleton";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Proizvodi" },
  { href: "/admin/categories", label: "Kategorije" },
  { href: "/admin/news", label: "Vijesti" },
  { href: "/admin/orders", label: "Narudžbe" },
];

/**
 * Provjera role: samo admin i manager vide admin stranice.
 * Laravel ionako vraća 403 za admin rute, ovo je samo da korisnik ne vidi praznu stranicu.
 */
async function AdminGuard({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!user) redirect("/login");

  if (!hasRole(user, "admin", "manager")) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-xl font-semibold">Nemaš pristup administraciji.</h1>
        <p className="text-sm text-muted-foreground">Ova stranica je samo za administratore i menadžere.</p>
      </div>
    );
  }

  return children;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 md:flex-row">
      <aside className="md:w-48 md:shrink-0">
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-md px-3 py-2 text-sm hover:bg-muted">
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="min-w-0 flex-1">
        {/* getCurrentUser čita cookie, pa s cacheComponents mora biti unutar Suspense */}
        <Suspense fallback={<ListSkeleton />}>
          <AdminGuard>{children}</AdminGuard>
        </Suspense>
      </main>
    </div>
  );
}
