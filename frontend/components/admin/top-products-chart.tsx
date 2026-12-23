"use client";

import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import type { Statistics } from "@/lib/types";

const SERIES_COLOR = "var(--chart-1)";
const GRID_COLOR = "var(--border)";
const AXIS_TEXT = { fill: "var(--muted-foreground)", fontSize: 12 };

// Vodoravni stubići, da duga imena proizvoda stanu na os.
export function TopProductsChart({ data }: { data: Statistics["top_products"] }) {
  if (data.length === 0) {
    return <p className="py-12 text-center text-sm text-muted-foreground">Još nema prodaje.</p>;
  }

  return (
    <BarChart
      layout="vertical"
      responsive
      style={{ width: "100%", height: 260 }}
      data={data}
      margin={{ top: 8, right: 16 }}
    >
      <CartesianGrid horizontal={false} stroke={GRID_COLOR} />
      <XAxis type="number" allowDecimals={false} tick={AXIS_TEXT} tickLine={false} axisLine={{ stroke: GRID_COLOR }} />
      <YAxis type="category" dataKey="name" width={120} tick={AXIS_TEXT} tickLine={false} axisLine={false} />
      <Tooltip cursor={{ fill: "var(--muted)" }} formatter={(value) => [`${value} kom.`, "Prodano"]} />
      <Bar dataKey="total_quantity" fill={SERIES_COLOR} radius={[0, 4, 4, 0]} barSize={20} />
    </BarChart>
  );
}
