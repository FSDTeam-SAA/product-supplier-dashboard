"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Bookmark, Check, User, MessageSquare, Layers } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";
import { useMyProfile } from "@/features/service/my-profile/hooks/useMyProfile";
import { useEnquiries } from "@/features/service/enquiries/hooks/useEnquiries";
import { useMyServices } from "@/features/service/my-services/hooks/useMyServices";

interface CurrentMembership {
  title: string;
  price: number;
  duration: string;
  features: string[];
  renewsAt: string;
  cancelAtPeriodEnd: boolean;
  isRecurring: boolean;
}

const WEBSITE_URL = process.env.NEXT_PUBLIC_WEBSITE_URL || "https://www.thecaredirectory.co.uk";

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** Plan banner + stat cards, all from the provider's own data. */
export default function ServiceDashboardHeader() {
  const { data: membership, isLoading: loadingPlan } = useQuery({
    queryKey: ["service", "membership"],
    queryFn: async () => {
      const res = await api.get<{ data: CurrentMembership | null }>("/membership-plans/my-membership");
      return res.data.data;
    },
  });
  const { data: profile } = useMyProfile();
  const { data: enquiries = [] } = useEnquiries();
  const { data: services = [] } = useMyServices();

  const activeServices = services.filter((s) => String(s.status).toLowerCase() === "active").length;
  const stats = [
    {
      value: typeof profile?.profileCompletionPercentage === "number" ? `${profile.profileCompletionPercentage}%` : "—",
      label: "Profile Completion",
      icon: User,
    },
    { value: String(enquiries.length), label: "Total Enquiries", icon: MessageSquare },
    { value: String(activeServices), label: "Active Services", icon: Layers },
  ];

  return (
    <div className="w-full space-y-4 font-['Wix_Madefor_Text',sans-serif]">
      <div className="w-full p-6 bg-cyan-700 rounded-2xl flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <div className="inline-flex items-center gap-1">
            <Bookmark className="w-4 h-4 text-slate-300" />
            <span className="text-slate-300 text-xs font-semibold uppercase leading-4">Current Plan</span>
          </div>
          {loadingPlan ? (
            <div className="h-10 w-48 animate-pulse rounded bg-white/20" />
          ) : membership ? (
            <>
              <h1 className="text-white text-3xl font-bold leading-10">{membership.title}</h1>
              <p className="text-slate-300 text-sm leading-5">
                £{membership.price.toFixed(2)}/{membership.duration === "yearly" ? "year" : "month"} ·{" "}
                {membership.cancelAtPeriodEnd
                  ? `Ends ${formatDate(membership.renewsAt)}`
                  : membership.isRecurring
                    ? `Renews ${formatDate(membership.renewsAt)}`
                    : `Active until ${formatDate(membership.renewsAt)}`}
              </p>
            </>
          ) : (
            <>
              <h1 className="text-white text-3xl font-bold leading-10">No membership</h1>
              <p className="text-slate-300 text-sm leading-5">
                <a href={`${WEBSITE_URL}/membership`} className="underline hover:text-white">
                  See membership plans
                </a>
              </p>
            </>
          )}
        </div>

        {membership && membership.features.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {membership.features.map((feature, idx) => (
              <Badge
                key={idx}
                variant="secondary"
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-[100px] border-none font-normal text-xs flex items-center gap-1.5"
              >
                <Check className="w-3 h-3 text-white stroke-[2.5]" />
                {feature}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-4 bg-white rounded-lg shadow-[0px_4px_6px_0px_rgba(0,0,0,0.10)] border-none">
              <CardContent className="p-0 flex justify-between items-center h-full">
                <div className="flex flex-col gap-1">
                  <div className="text-cyan-700 text-3xl font-bold leading-10">{stat.value}</div>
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
}
