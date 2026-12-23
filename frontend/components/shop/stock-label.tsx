import { Badge } from "@/components/ui/badge";

export function StockLabel({ stock }: { stock: number }) {
  if (stock === 0) {
    return <Badge variant="destructive">Nema na stanju</Badge>;
  }
  return <span className="text-sm text-muted-foreground">Na stanju: {stock} kom.</span>;
}
