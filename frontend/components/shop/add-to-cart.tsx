"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { sendRequest } from "@/lib/client-api";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Laravel dozvoljava najviše 100 komada po zahtjevu (AddCartItemRequest).
const MAX_PER_REQUEST = 100;

type Props = {
  productId: number;
  stock: number;
  loggedIn: boolean;
};

export function AddToCart({ productId, stock, loggedIn }: Props) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const max = Math.min(stock, MAX_PER_REQUEST);

  if (stock === 0) {
    return (
      <Button disabled className="w-fit">
        Nema na stanju
      </Button>
    );
  }

  if (!loggedIn) {
    return (
      <Link href="/login" className={buttonVariants({ className: "w-fit" })}>
        Dodaj u korpu
      </Link>
    );
  }

  async function addToCart() {
    setPending(true);
    setMessage(null);

    const result = await sendRequest("/cart/items", "POST", { product_id: productId, quantity });

    if (result.ok) {
      setMessage({ type: "success", text: "Proizvod je dodan u korpu." });
      router.refresh(); // osvježi broj artikala u navbaru
    } else {
      setMessage({ type: "error", text: result.message });
    }
    setPending(false);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-end gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="quantity">Količina</Label>
          <Input
            id="quantity"
            type="number"
            min={1}
            max={max}
            value={quantity}
            onChange={(e) => setQuantity(Math.min(Math.max(Number(e.target.value) || 1, 1), max))}
            className="w-24"
          />
        </div>
        <Button onClick={addToCart} disabled={pending}>
          {pending ? "Dodavanje..." : "Dodaj u korpu"}
        </Button>
      </div>

      {message && (
        <p role="status" className={message.type === "error" ? "text-sm text-destructive" : "text-sm text-success"}>
          {message.text}
        </p>
      )}
    </div>
  );
}
