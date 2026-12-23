import Image from "next/image";
import { cn } from "@/lib/utils";

type Props = {
  src: string | null;
  alt: string;
  /** Širina slike u layoutu (za `sizes`), npr. "(min-width: 768px) 33vw, 100vw". */
  sizes: string;
  className?: string;
  preload?: boolean;
};

/** Slika proizvoda u okviru 4:3; bez slike prikazuje sivi okvir "Nema slike". */
export function ProductImage({ src, alt, sizes, className, preload }: Props) {
  return (
    <div className={cn("relative aspect-4/3 w-full overflow-hidden rounded-md bg-muted", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} preload={preload} className="object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Nema slike</div>
      )}
    </div>
  );
}
