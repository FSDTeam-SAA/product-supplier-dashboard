"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreditCard, PoundSterling, Clock, Loader2 } from "lucide-react";
import { usePayments } from "../hooks/usePayments";

const gbp = (n: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n || 0);

/** Earnings from the supplier's paid orders (one line per order). */
export function PaymentManagement() {
  const { data: payments = [], isLoading, isError } = usePayments();

  const earned = payments.filter((p) => p.status === "Completed").reduce((s, p) => s + p.netPayout, 0);
  const pending = payments.filter((p) => p.status === "Pending").reduce((s, p) => s + p.netPayout, 0);
  const fees = payments.filter((p) => p.status !== "Failed").reduce((s, p) => s + p.fee, 0);

  const cards = [
    { label: "Earned (delivered orders)", value: gbp(earned), icon: PoundSterling, tone: "bg-emerald-50 text-emerald-600" },
    { label: "Pending (not yet delivered)", value: gbp(pending), icon: Clock, tone: "bg-amber-50 text-amber-600" },
    { label: "Platform fees", value: gbp(fees), icon: CreditCard, tone: "bg-sky-50 text-sky-600" },
  ];

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Payments</h1>
        <p className="text-sm text-slate-500">Money from your paid orders. Customers pay by card through Stripe.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="border-none shadow-sm">
              <CardContent className="flex items-center gap-4 p-5">
                <div className={`rounded-full p-3 ${c.tone}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{c.label}</p>
                  <p className="text-xl font-bold text-gray-800">{isLoading ? "…" : c.value}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-bold text-slate-800">Payment history</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Transaction</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Fee</th>
                <th className="px-4 py-3">Net</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    <Loader2 className="mx-auto size-5 animate-spin" />
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-red-500">Could not load payments.</td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">No payments yet.</td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-semibold text-slate-800">{p.orderNumber}</td>
                    <td className="max-w-[160px] truncate px-4 py-3 text-xs text-slate-500" title={p.transactionId}>
                      {p.transactionId}
                    </td>
                    <td className="px-4 py-3">{gbp(p.amount)}</td>
                    <td className="px-4 py-3 text-slate-500">{gbp(p.fee)}</td>
                    <td className="px-4 py-3 font-bold text-emerald-600">{gbp(p.netPayout)}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={
                          p.status === "Completed"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : p.status === "Pending"
                              ? "border-amber-200 bg-amber-50 text-amber-700"
                              : "border-red-200 bg-red-50 text-red-600"
                        }
                      >
                        {p.status === "Failed" ? "Cancelled" : p.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(p.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

export default PaymentManagement;
