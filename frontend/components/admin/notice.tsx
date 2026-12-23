import { Alert, AlertDescription } from "@/components/ui/alert";

/** Poruka nakon izmjene u adminu (uspjeh ili greška). */
export type Notice = { type: "success" | "error"; text: string };

export function NoticeAlert({ notice }: { notice: Notice | null }) {
  if (!notice) return null;

  return (
    <Alert variant={notice.type === "error" ? "destructive" : "default"}>
      <AlertDescription className={notice.type === "success" ? "text-success" : undefined}>
        {notice.text}
      </AlertDescription>
    </Alert>
  );
}
