"use client";

import React from "react";
import { PoundSterling, ShoppingBag, Package, Truck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useSupplierOverview } from "../hooks/useSupplierOverview";

const gbp = (n: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n || 0);

/** Headline numbers from the supplier's own paid orders and products. */
const SupplieroverViewCard = () => {
  const { data, isLoading, isError } = useSupplierOverview();

  const stats = [
    { value: gbp(data?.totalRevenue ?? 0), label: "Revenue (after fees)", icon: PoundSterling },
    { value: String(data?.totalOrders ?? 0), label: "Paid Orders", icon: ShoppingBag },
    { value: String(data?.totalProducts ?? 0), label: "Products Listed", icon: Package },
    { value: String(data?.pendingDeliveries ?? 0), label: "Awaiting Delivery", icon: Truck },
  ];

  return (
    <div className="w-full space-y-4 p-6">
      {isError && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">Could not load your dashboard numbers.</p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-4 bg-white rounded-lg shadow-[0px_4px_6px_0px_rgba(0,0,0,0.10)] border-none">
              <CardContent className="p-0 flex justify-between items-center h-full">
                <div className="flex flex-col gap-1">
                  {isLoading ? (
                    <div className="h-10 w-20 animate-pulse rounded bg-slate-100" />
                  ) : (
                    <div className="text-cyan-700 text-3xl font-bold leading-10">{stat.value}</div>
                  )}
                  <div className="text-zinc-600 text-sm leading-4">{stat.label}</div>
                </div>
                <div className="size-12 p-3 bg-slate-100 rounded-[100px] flex justify-center items-center shrink-0">
                  <Icon className="size-6 text-cyan-700" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default SupplieroverViewCard;
