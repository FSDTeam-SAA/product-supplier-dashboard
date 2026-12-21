"use client";

import React, { useMemo, useState } from "react";
import { Search, Eye, X, Loader2 } from "lucide-react";
import { useOrders, useUpdateOrderStatus } from "../hooks/useOrders";
import { OrderItem } from "../types";

const gbp = (n: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n || 0);
const formatDate = (v: string) =>
  new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const TABS = ["All", "Processing", "Shipped", "Delivered", "Cancelled"] as const;
/** What the supplier can move an order to from its current status. */
const NEXT: Record<OrderItem["fulfillmentStatus"], OrderItem["fulfillmentStatus"][]> = {
  Processing: ["Shipped", "Delivered", "Cancelled"],
  Shipped: ["Delivered", "Cancelled"],
  Delivered: [],
  Cancelled: [],
};

const badge = (status: string) => {
  switch (status) {
    case "Delivered":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Shipped":
      return "bg-sky-50 text-sky-700 border-sky-200";
    case "Cancelled":
      return "bg-red-50 text-red-600 border-red-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
};

/** The supplier's paid marketplace orders (from the API). */
export default function OrderManagement() {
  const { data: orders = [], isLoading, isError } = useOrders();
  const updateStatus = useUpdateOrderStatus();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [viewing, setViewing] = useState<OrderItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter(
      (o) =>
        (tab === "All" || o.fulfillmentStatus === tab) &&
        (!q ||
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.items.some((i) => i.title.toLowerCase().includes(q)))
    );
  }, [orders, search, tab]);

  const changeStatus = (order: OrderItem, status: string) => {
    updateStatus.mutate(
      { id: order.id, status: status.toLowerCase() },
      { onSuccess: () => setViewing(null) }
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Orders</h1>
        <p className="text-sm text-slate-500">Paid orders for your products. Update delivery status as you ship.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                tab === t ? "bg-[#236B9E] text-white" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order, customer or product"
            aria-label="Search orders"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-[#236B9E]"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#236B9E] text-xs font-semibold text-white">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <Loader2 className="mx-auto size-5 animate-spin" />
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-red-500">Could not load orders.</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    {orders.length === 0 ? "No orders yet. Paid orders for your products will appear here." : "No orders match your filters."}
                  </td>
                </tr>
              ) : (
                filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-800">{o.orderNumber}</td>
                    <td className="px-4 py-3">
                      <div className="text-slate-800">{o.customerName}</div>
                      <div className="text-xs text-slate-400">{o.customerEmail}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {o.items.length === 1 ? o.items[0].title : `${o.items[0]?.title} +${o.items.length - 1} more`}
                      <div className="text-xs text-slate-400">{o.itemsCount} unit{o.itemsCount === 1 ? "" : "s"}</div>
                    </td>
                    <td className="px-4 py-3 font-medium">{gbp(o.totalAmount)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(o.orderDate)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-full border px-3 py-0.5 text-xs font-medium ${badge(o.fulfillmentStatus)}`}>
                        {o.fulfillmentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => setViewing(o)}
                        aria-label={`View order ${o.orderNumber}`}
                        className="p-1 text-slate-400 hover:text-[#236B9E]"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">Order {viewing.orderNumber}</h2>
              <button type="button" onClick={() => setViewing(null)} aria-label="Close" className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <dt className="text-slate-500">Customer</dt>
              <dd className="font-medium text-slate-800">{viewing.customerName}</dd>
              <dt className="text-slate-500">Email</dt>
              <dd className="text-slate-800">{viewing.customerEmail || "—"}</dd>
              <dt className="text-slate-500">Delivery</dt>
              <dd className="text-slate-800">{viewing.shippingOption}</dd>
              <dt className="text-slate-500">Address</dt>
              <dd className="text-slate-800 whitespace-pre-line">{viewing.shippingAddress || "—"}</dd>
              <dt className="text-slate-500">Payment</dt>
              <dd className="text-slate-800">{viewing.paymentStatus}</dd>
              <dt className="text-slate-500">Ordered</dt>
              <dd className="text-slate-800">{formatDate(viewing.orderDate)}</dd>
            </dl>
            <ul className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-100">
              {viewing.items.map((i) => (
                <li key={i.itemId} className="flex justify-between px-3 py-2 text-sm">
                  <span>{i.title} × {i.quantity}</span>
                  <span className="font-medium">{gbp(i.unitPrice * i.quantity)}</span>
                </li>
              ))}
              <li className="flex justify-between px-3 py-2 text-sm font-bold">
                <span>Total (incl. delivery)</span>
                <span>{gbp(viewing.totalAmount)}</span>
              </li>
            </ul>
            {NEXT[viewing.fulfillmentStatus].length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {NEXT[viewing.fulfillmentStatus].map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={updateStatus.isPending}
                    onClick={() => changeStatus(viewing, s)}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60 ${
                      s === "Cancelled" ? "border border-red-200 text-red-600 hover:bg-red-50" : "bg-[#236B9E] text-white hover:bg-[#1D5A85]"
                    }`}
                  >
                    Mark as {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
