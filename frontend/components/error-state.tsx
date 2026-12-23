"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

// Zajednički sadržaj za error.tsx fajlove.
export function ErrorState({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <h2 className="text-lg font-semibold">Nešto nije u redu.</h2>
      <p className="text-sm text-muted-foreground">Podaci se trenutno ne mogu učitati. Pokušaj ponovo.</p>
      <Button onClick={() => retry()}>Pokušaj ponovo</Button>
    </div>
  );
}
