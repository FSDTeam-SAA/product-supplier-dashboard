"use client"

import React, { useMemo } from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { useEnquiries } from "@/features/service/enquiries/hooks/useEnquiries"

const chartConfig = {
  enquiries: { label: "Enquiries", color: "#2b72a8" },
} satisfies ChartConfig

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** Real enquiries received per month, for the last 6 months (oldest first). */
export default function DashboardCharts() {
  const { data: enquiries = [], isLoading } = useEnquiries()

  const monthly = useMemo(() => {
    const now = new Date()
    const buckets = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
      return { key: `${d.getFullYear()}-${d.getMonth()}`, month: MONTHS[d.getMonth()], enquiries: 0 }
    })
    for (const e of enquiries) {
      const d = new Date(e.date)
      if (Number.isNaN(d.getTime())) continue
      const bucket = buckets.find((b) => b.key === `${d.getFullYear()}-${d.getMonth()}`)
      if (bucket) bucket.enquiries += 1
    }
    return buckets
  }, [enquiries])

  const total = monthly.reduce((sum, m) => sum + m.enquiries, 0)

  return (
    <Card className="w-full border-none shadow-[0px_4px_6px_0px_rgba(0,0,0,0.05)] rounded-xl">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-bold text-slate-800">Monthly Enquiries</CardTitle>
        <CardDescription className="text-xs text-slate-400">
          Enquiries received in the last 6 months
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        {isLoading ? (
          <div className="h-[250px] w-full animate-pulse rounded-lg bg-slate-100" />
        ) : total === 0 ? (
          <div className="flex h-[250px] items-center justify-center text-sm text-slate-400">
            No enquiries yet. They will appear here as care businesses contact you.
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <BarChart data={monthly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} className="text-xs text-slate-400" />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tickMargin={10} className="text-xs text-slate-400" />
              <ChartTooltip content={<ChartTooltipContent hideLabel />} />
              <Bar dataKey="enquiries" fill="#2b72a8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
