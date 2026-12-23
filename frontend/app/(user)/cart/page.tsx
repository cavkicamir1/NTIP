import Link from "next/link";
import { apiJson } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import type { Cart, Single } from "@/lib/types";
import { CartItems } from "@/components/shop/cart-items";
import { CheckoutForm } from "@/components/shop/checkout-form";
import { OrderSummary } from "@/components/shop/order-summary";
import { buttonVariants } from "@/components/ui/button";

/** "Amra Hodžić Begić" -> ime "Amra", prezime "Hodžić Begić". Jedna riječ ide samo u ime. */
function splitName(fullName: string | undefined) {
  const [firstName = "", ...rest] = (fullName ?? "").trim().split(/\s+/);
  return { firstName, lastName: rest.join(" ") };
}

export default async function CartPage() {
  const [{ data: cart }, user] = await Promise.all([apiJson<Single<Cart>>("/cart"), getCurrentUser()]);
  const { firstName, lastName } = splitName(user?.name);

  if (cart.items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <h1 className="text-2xl font-semibold">Korpa je prazna</h1>
        <p className="text-muted-foreground">Dodaj proizvode iz kataloga.</p>
        <Link href="/" className={buttonVariants()}>
          Idi u katalog
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold">Korpa</h1>

      <CartItems items={cart.items} />

      {/* Na širem ekranu sažetak stoji desno od forme; na mobitelu ide iznad nje. */}
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="order-2 lg:order-1">
          <CheckoutForm defaultFirstName={firstName} defaultLastName={lastName} />
        </div>
        <div className="order-1 lg:sticky lg:top-20 lg:order-2">
          <OrderSummary items={cart.items} total={cart.total} />
        </div>
      </div>
    </div>
  );
}
