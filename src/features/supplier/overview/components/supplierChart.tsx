"use client";

import React, { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSupplierOverview } from "../hooks/useSupplierOverview";

const gbp = (n: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(n || 0);

const RANGES = [
  { id: "3", label: "3M" },
  { id: "6", label: "6M" },
  { id: "12", label: "1Y" },
] as const;

/** Monthly revenue and order count from real paid orders. */
export default function DynamicDashboard() {
  const { data, isLoading } = useSupplierOverview();
  const [range, setRange] = useState<"3" | "6" | "12">("6");
  const [metric, setMetric] = useState<"revenue" | "orders">("revenue");

  const points = (data?.monthly ?? []).slice(-Number(range));
  const hasData = points.some((p) => p.revenue > 0 || p.orders > 0);

  return (
    <div className="px-6 pb-6">
      <Card className="border-none shadow-[0px_4px_6px_0px_rgba(0,0,0,0.05)] rounded-xl">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="text-base font-bold text-slate-800">
              {metric === "revenue" ? "Monthly Revenue" : "Monthly Orders"}
            </CardTitle>
            <CardDescription className="text-xs text-slate-400">
              {metric === "revenue" ? "Paid orders, after platform fees (GBP)" : "Number of paid orders"}
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["revenue", "orders"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMetric(m)}
                className={`text-xs px-3 py-1 rounded-full font-medium transition-all ${
                  metric === m ? "bg-cyan-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {m === "revenue" ? "Revenue" : "Orders"}
              </button>
            ))}
            <span className="mx-1 w-px bg-slate-200" />
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRange(r.id)}
                className={`text-xs px-3 py-1 rounded-full font-medium transition-all ${
                  range === r.id ? "bg-cyan-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-[280px] w-full animate-pulse rounded-lg bg-slate-100" />
          ) : !hasData ? (
            <div className="flex h-[280px] items-center justify-center text-center text-sm text-slate-400">
              No paid orders yet. Sales will appear here once customers buy your products.
            </div>
          ) : (
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={points} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} fontSize={12} />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    tickFormatter={(v) => (metric === "revenue" ? gbp(v) : String(v))}
                  />
                  <Tooltip formatter={(v) => (metric === "revenue" ? gbp(Number(v)) : String(v))} />
                  <Bar dataKey={metric} fill="#0e7490" radius={[6, 6, 0, 0]} name={metric === "revenue" ? "Revenue" : "Orders"} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
