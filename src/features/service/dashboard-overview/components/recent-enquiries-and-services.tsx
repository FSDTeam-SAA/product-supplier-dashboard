"use client"

import React from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useEnquiries } from "@/features/service/enquiries/hooks/useEnquiries"
import { useMyServices } from "@/features/service/my-services/hooks/useMyServices"

const formatDate = (value: string) => {
  const d = new Date(value)
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
}

const formatGbp = (value: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(Number(value) || 0)

/** Latest real enquiries and the provider's own services (no sample data). */
export default function RecentEnquiriesAndServices() {
  const { data: enquiries = [], isLoading: loadingEnquiries } = useEnquiries()
  const { data: services = [], isLoading: loadingServices } = useMyServices()

  const recentEnquiries = [...enquiries]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4)
  const myServices = services.slice(0, 4)

  const empty = (text: string) => <p className="py-6 text-center text-xs text-slate-400">{text}</p>
  const loading = <div className="h-24 w-full animate-pulse rounded-lg bg-slate-100" />

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full font-sans">
      <Card className="border-none shadow-[0px_4px_6px_0px_rgba(0,0,0,0.05)] rounded-2xl bg-white p-2">
        <CardHeader className="flex flex-row items-center justify-between pb-4 pt-2 px-4">
          <CardTitle className="text-base font-bold text-slate-800">Recent Enquiries</CardTitle>
          <Link href="/service/enquiries" className="text-xs font-semibold text-[#2b72a8] underline hover:text-[#1e527b]">
            View All
          </Link>
        </CardHeader>
        <CardContent className="px-4 pb-2 pt-0">
          {loadingEnquiries ? loading : recentEnquiries.length === 0 ? empty("No enquiries yet.") : (
            <div className="divide-y divide-slate-100">
              {recentEnquiries.map((item) => (
                <div key={item.id} className="py-3.5 flex items-center justify-between text-xs sm:text-sm first:pt-0 last:pb-0">
                  <div className="font-semibold text-slate-700 w-1/3 truncate">{item.senderName}</div>
                  <div className="text-slate-400 text-xs w-1/3 text-center truncate">{item.serviceRequested}</div>
                  <div className="text-slate-400 text-xs w-1/3 text-right">{formatDate(item.date)}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-none shadow-[0px_4px_6px_0px_rgba(0,0,0,0.05)] rounded-2xl bg-white p-2">
        <CardHeader className="flex flex-row items-center justify-between pb-4 pt-2 px-4">
          <CardTitle className="text-base font-bold text-slate-800">My Services</CardTitle>
          <Link href="/service/my-services" className="text-xs font-semibold text-[#2b72a8] underline hover:text-[#1e527b]">
            View All
          </Link>
        </CardHeader>
        <CardContent className="px-4 pb-2 pt-0">
          {loadingServices ? loading : myServices.length === 0 ? empty("You haven't added any services yet.") : (
            <div className="divide-y divide-slate-100">
              {myServices.map((service) => {
                const active = String(service.status).toLowerCase() === "active"
                return (
                  <div key={service._id || service.id} className="py-3 flex items-center justify-between text-xs sm:text-sm first:pt-0 last:pb-0">
                    <div className="font-semibold text-slate-700 w-2/5 truncate">{service.serviceName || service.title}</div>
                    <div className="text-slate-400 text-xs w-2/5 text-center truncate">{formatGbp(service.price)}</div>
                    <div className="w-1/5 flex justify-end">
                      <Badge
                        variant="outline"
                        className={
                          active
                            ? "border-emerald-200 bg-emerald-50/50 text-emerald-600 font-medium text-[11px] px-3 py-0.5 rounded-full"
                            : "border-slate-200 bg-slate-50 text-slate-400 font-medium text-[11px] px-3 py-0.5 rounded-full"
                        }
                      >
                        {active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
