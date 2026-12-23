"use client";

import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import { formatPrice } from "@/lib/format";
import type { Statistics } from "@/lib/types";

// Boje iz teme (CSS varijable iz globals.css): jedna boja za seriju, prigušene za osi i mrežu.
const SERIES_COLOR = "var(--chart-1)";
const GRID_COLOR = "var(--border)";
const AXIS_TEXT = { fill: "var(--muted-foreground)", fontSize: 12 };

/** "2026-12" -> "12/2026" */
function formatMonth(month: string) {
  const [year, m] = month.split("-");
  return `${m}/${year}`;
}

export function SalesChart({ data }: { data: Statistics["sales_by_month"] }) {
  if (data.length === 0) {
    return <p className="py-12 text-center text-sm text-muted-foreground">Još nema prodaje.</p>;
  }

  return (
    <LineChart responsive style={{ width: "100%", height: 260 }} data={data} margin={{ top: 8, right: 16 }}>
      <CartesianGrid vertical={false} stroke={GRID_COLOR} />
      <XAxis
        dataKey="month"
        tickFormatter={formatMonth}
        tick={AXIS_TEXT}
        tickLine={false}
        axisLine={{ stroke: GRID_COLOR }}
      />
      <YAxis tick={AXIS_TEXT} tickLine={false} axisLine={false} width={60} />
      <Tooltip
        labelFormatter={(label) => formatMonth(String(label))}
        formatter={(value) => [formatPrice(Number(value)), "Prihod"]}
      />
      <Line type="monotone" dataKey="revenue" stroke={SERIES_COLOR} strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 5 }} />
    </LineChart>
  );
}
