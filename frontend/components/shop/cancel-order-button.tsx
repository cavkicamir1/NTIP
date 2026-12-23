"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { sendRequest } from "@/lib/client-api";
import { Button } from "@/components/ui/button";

export function CancelOrderButton({ orderId }: { orderId: number }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancelOrder() {
    if (!window.confirm("Da li sigurno želiš otkazati ovu narudžbu?")) return;

    setPending(true);
    setError(null);

    const result = await sendRequest(`/orders/${orderId}/cancel`, "POST");
    if (result.ok) {
      router.refresh(); // stranica se ponovo učita sa statusom "Otkazano"
    } else {
      setError(result.message);
    }
    setPending(false);
  }

  return (
    <div className="flex flex-col gap-2">
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button variant="destructive" className="w-fit" onClick={cancelOrder} disabled={pending}>
        {pending ? "Otkazivanje..." : "Otkaži narudžbu"}
      </Button>
    </div>
  );
}
