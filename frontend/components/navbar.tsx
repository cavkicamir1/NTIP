import Link from "next/link";
import { Suspense } from "react";
import { apiJson } from "@/lib/api";
import { getCurrentUser, hasRole } from "@/lib/auth";
import type { Cart, Single } from "@/lib/types";
import { LogoutButton } from "@/components/logout-button";
import { buttonVariants } from "@/components/ui/button";

/** Broj artikala u korpi (items_count); ako API ne odgovori, prikazuje se 0. */
async function getCartCount() {
  try {
    const { data } = await apiJson<Single<Cart>>("/cart");
    return data.items_count;
  } catch {
    return 0;
  }
}

async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          Prijava
        </Link>
        <Link href="/register" className={buttonVariants({ size: "sm" })}>
          Registracija
        </Link>
      </div>
    );
  }

  const itemsCount = await getCartCount();

  return (
    <div className="flex items-center gap-3">
      {hasRole(user, "admin", "manager") && (
        <Link href="/admin" className="text-sm underline-offset-4 hover:underline">
          Admin
        </Link>
      )}
      <Link href="/orders" className="text-sm underline-offset-4 hover:underline">
        Narudžbe
      </Link>
      <Link href="/cart" className="text-sm underline-offset-4 hover:underline">
        Korpa ({itemsCount})
      </Link>
      <span className="text-sm text-muted-foreground">
        {user.name}
        {user.roles.length > 0 && ` (${user.roles.map((r) => r.name).join(", ")})`}
      </span>
      <LogoutButton />
    </div>
  );
}

export function Navbar() {
  return (
    // sticky: navbar ostaje na vrhu pri skrolanju; bg-background/95 da sadržaj ispod ne prosijava
    <header className="sticky top-0 z-40 border-b bg-background/95 shadow-sm backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <div className="flex items-center gap-4">
          {/* Tekstualni logo */}
          <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <span className="rounded-md bg-primary px-2 py-0.5 text-primary-foreground">SO</span>
            <span>
              Sportska<span className="text-primary">oprema</span>
            </span>
          </Link>
          <Link href="/news" className="text-sm underline-offset-4 hover:underline">
            Vijesti
          </Link>
        </div>
        {/* cookies() je runtime podatak: s cacheComponents mora biti unutar Suspense */}
        <Suspense fallback={<div className="h-8" />}>
          <UserMenu />
        </Suspense>
      </nav>
    </header>
  );
}
