import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

type Props = {
  currentPage: number;
  lastPage: number;
  /** Pravi link za zadanu stranicu, s postojećim filterima. */
  hrefFor: (page: number) => string;
};

export function Pagination({ currentPage, lastPage, hrefFor }: Props) {
  if (lastPage <= 1) return null;

  return (
    <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Stranice">
      {currentPage > 1 ? (
        <Link href={hrefFor(currentPage - 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>
          ← Prethodna
        </Link>
      ) : (
        <span className={buttonVariants({ variant: "outline", size: "sm", className: "pointer-events-none opacity-50" })}>
          ← Prethodna
        </span>
      )}

      <span className="text-sm text-muted-foreground">
        Stranica {currentPage} od {lastPage}
      </span>

      {currentPage < lastPage ? (
        <Link href={hrefFor(currentPage + 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Sljedeća →
        </Link>
      ) : (
        <span className={buttonVariants({ variant: "outline", size: "sm", className: "pointer-events-none opacity-50" })}>
          Sljedeća →
        </span>
      )}
    </nav>
  );
}
