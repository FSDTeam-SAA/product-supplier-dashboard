"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Pencil, Check, Wand2, Loader2, Camera } from "lucide-react";
import { useMyProfile, useUpdateProfile } from "../hooks/useMyProfile";
import myProfileApi from "../api/my-profile.api";
import { toast } from "sonner";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// Zod Validation Schema
const formSchema = z.object({
  companyName: z.string().min(2, "Company name must be at least 2 characters."),
  businessDescription: z
    .string()
    .min(10, "Description must be at least 10 characters."),
  emailAddress: z.string().email("Please enter a valid email address."),
  phoneNumber: z.string().min(6, "Please enter a valid phone number."),
  // Accepts "mycompany.co.uk" — https:// is added on save.
  website: z
    .string()
    .trim()
    .refine(
      (v) => !v || /^(https?:\/\/)?[^\s.\/]+(\.[^\s.\/]+)+(\/\S*)?$/i.test(v),
      "Please enter a valid website, e.g. www.yourcompany.co.uk"
    ),
  serviceCoverageArea: z.string().min(2, "Coverage area is required."),
  businessRegistrationNumber: z.string(),
});

const withProtocol = (v: string) => {
  const s = v.trim();
  if (!s) return "";
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
};
const withoutProtocol = (v?: string) => (v || "").replace(/^https?:\/\//i, "").replace(/\/$/, "");

type FormValues = z.infer<typeof formSchema>;

export default function BusinessProfileForm() {
  // Section Edit States
  const [editBusinessInfo, setEditBusinessInfo] = useState(false);
  const [editContactInfo, setEditContactInfo] = useState(false);
  const [editCoverageInfo, setEditCoverageInfo] = useState(false);

  // The signed-in provider's own profile from the API (no demo data).
  const { data: profile, isLoading, refetch } = useMyProfile();
  const updateProfile = useUpdateProfile();
  const [uploading, setUploading] = useState<"logo" | "coverPhoto" | null>(null);
  const logoInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyName: "",
      businessDescription: "",
      emailAddress: "",
      phoneNumber: "",
      website: "",
      serviceCoverageArea: "",
      businessRegistrationNumber: "",
    },
  });

  useEffect(() => {
    if (!profile) return;
    form.reset({
      companyName: profile.companyName || profile.name || "",
      businessDescription: profile.bussinessDescription || "",
      emailAddress: profile.email || "",
      phoneNumber: profile.phoneNumber || "",
      website: withoutProtocol(profile.websiteLink),
      serviceCoverageArea: profile.serviceCoverArea || "",
      businessRegistrationNumber: profile.bussinessResgistrationNumber || "",
    });
  }, [profile, form]);

  async function onSubmit(values: FormValues) {
    await updateProfile.mutateAsync({
      companyName: values.companyName,
      bussinessDescription: values.businessDescription,
      email: values.emailAddress,
      phoneNumber: values.phoneNumber,
      websiteLink: withProtocol(values.website),
      serviceCoverArea: values.serviceCoverageArea,
      bussinessResgistrationNumber: values.businessRegistrationNumber,
    });
    setEditBusinessInfo(false);
    setEditContactInfo(false);
    setEditCoverageInfo(false);
  }

  async function uploadImage(kind: "logo" | "coverPhoto", file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      toast.error("Please choose an image (JPG, PNG or WebP) under 5 MB.");
      return;
    }
    setUploading(kind);
    try {
      await myProfileApi.uploadImage(kind, file);
      toast.success(kind === "logo" ? "Logo updated" : "Cover photo updated");
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  }

  const displayName = form.watch("companyName") || profile?.companyName || profile?.name || "";
  const anyEditing = editBusinessInfo || editContactInfo || editCoverageInfo;

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center text-slate-500">
        <Loader2 className="mr-2 size-5 animate-spin" /> Loading your profile…
      </div>
    );
  }

  return (
    <div className="w-full mx-auto space-y-4 font-sans bg-transparent">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Header Banner & Profile Section */}
          <Card className="overflow-hidden border-none shadow-[0px_2px_4px_rgba(0,0,0,0.02)] rounded-md bg-[#F4F5F7]">
            {/* Banner Area */}
            <div className="relative h-48 w-full bg-slate-300">
              {profile?.coverPhoto ? (
                <Image src={profile.coverPhoto} alt="Cover photo" className="object-cover" fill unoptimized />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-200 to-cyan-50 text-sm text-slate-500">
                  No cover photo yet
                </div>
              )}
              <input ref={coverInput} type="file" accept="image/*" className="hidden" onChange={(e) => uploadImage("coverPhoto", e.target.files?.[0])} />
              <button
                type="button"
                onClick={() => coverInput.current?.click()}
                disabled={uploading !== null}
                className="absolute top-4 right-4 size-6 bg-[#363259] hover:bg-[#2c2847] text-white rounded-full flex items-center justify-center transition-all shadow-md z-10"
                title="Change cover photo"
              >
                {uploading === "coverPhoto" ? <Loader2 className="w-3 h-3 animate-spin" /> : <Pencil className="w-3 h-3" />}
              </button>
            </div>

            {/* Profile Avatar & Title */}
            <div className="px-6 pb-6 relative flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-16">
              <div className="relative z-10">
                <div className="relative size-32 rounded-full border-[4px] border-[#F4F5F7] overflow-hidden bg-white shadow-sm shrink-0">
                  {profile?.logo ? (
                    <Image src={profile.logo} alt="Company logo" fill className="object-cover" unoptimized />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#E5F2FC] text-[#2B6EA6]">
                      {displayName ? (
                        <span className="text-4xl font-bold">{displayName.trim().charAt(0).toUpperCase()}</span>
                      ) : (
                        <Camera className="size-8" />
                      )}
                    </div>
                  )}
                </div>
                <input ref={logoInput} type="file" accept="image/*" className="hidden" onChange={(e) => uploadImage("logo", e.target.files?.[0])} />
                <button
                  type="button"
                  onClick={() => logoInput.current?.click()}
                  disabled={uploading !== null}
                  className="absolute bottom-1 right-1 size-6 bg-[#363259] hover:bg-[#2c2847] text-white rounded-full flex items-center justify-center transition-all shadow-sm ring-[3px] ring-[#F4F5F7]"
                  title="Change logo"
                >
                  {uploading === "logo" ? <Loader2 className="w-3 h-3 animate-spin" /> : <Pencil className="w-3 h-3" />}
                </button>
              </div>

              <div className="text-left mb-2">
                <h1 className="text-xl font-bold text-[#334155]">
                  {displayName || "Your business name"}
                </h1>
                <p className="text-[13px] text-[#64748B] font-medium">
                  Service Provider
                </p>
              </div>
            </div>
          </Card>

          {/* 1. Business Information Card */}
          <Card className="p-5 border-none shadow-[0px_2px_4px_rgba(0,0,0,0.02)] rounded-md bg-[#F4F5F7]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[13px] font-bold text-[#334155]">
                Business Information
              </h2>
              <button
                type="button"
                onClick={() => setEditBusinessInfo(!editBusinessInfo)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                {editBusinessInfo ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Wand2 className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="space-y-4">
              <FormField
                control={form.control}
                name="companyName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[11px] font-bold text-[#475569]">
                      Company Name
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        disabled={!editBusinessInfo}
                        className="bg-transparent border-[#cbd5e1] focus-visible:ring-cyan-700 text-[#475569] font-normal disabled:opacity-90 h-9 rounded-sm"
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="businessDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[11px] font-bold text-[#475569]">
                      Business Description
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={3}
                        disabled={!editBusinessInfo}
                        className="bg-transparent border-[#cbd5e1] focus-visible:ring-cyan-700 text-[#475569] font-normal leading-relaxed resize-none disabled:opacity-90 rounded-sm text-sm"
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            </div>
          </Card>

          {/* 2. Contact Information Card */}
          <Card className="p-5 border-none shadow-[0px_2px_4px_rgba(0,0,0,0.02)] rounded-md bg-[#F4F5F7]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[13px] font-bold text-[#334155]">
                Contact Information
              </h2>
              <button
                type="button"
                onClick={() => setEditContactInfo(!editContactInfo)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                {editContactInfo ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Wand2 className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="emailAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[11px] font-bold text-[#475569]">
                        Email Address
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          disabled={!editContactInfo}
                          className="bg-transparent border-[#cbd5e1] focus-visible:ring-cyan-700 text-[#475569] font-normal disabled:opacity-90 h-9 rounded-sm"
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[11px] font-bold text-[#475569]">
                        Phone Number
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          disabled={!editContactInfo}
                          className="bg-transparent border-[#cbd5e1] focus-visible:ring-cyan-700 text-[#475569] font-normal disabled:opacity-90 h-9 rounded-sm"
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[11px] font-bold text-[#475569]">
                      Website
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        disabled={!editContactInfo}
                        className="bg-transparent border-[#cbd5e1] focus-visible:ring-cyan-700 text-[#475569] font-normal disabled:opacity-90 h-9 rounded-sm"
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            </div>
          </Card>

          {/* 3. Coverage & Registration Card */}
          <Card className="p-5 border-none shadow-[0px_2px_4px_rgba(0,0,0,0.02)] rounded-md bg-[#F4F5F7]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[13px] font-bold text-[#334155]">
                Coverage & Registration
              </h2>
              <button
                type="button"
                onClick={() => setEditCoverageInfo(!editCoverageInfo)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                {editCoverageInfo ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Wand2 className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="serviceCoverageArea"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[11px] font-bold text-[#475569]">
                      Service Coverage Area
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        disabled={!editCoverageInfo}
                        className="bg-transparent border-[#cbd5e1] focus-visible:ring-cyan-700 text-[#475569] font-normal disabled:opacity-90 h-9 rounded-sm"
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="businessRegistrationNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[11px] font-bold text-[#475569]">
                      Business Registration Number
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        disabled={!editCoverageInfo}
                        className="bg-transparent border-[#cbd5e1] focus-visible:ring-cyan-700 text-[#475569] font-normal disabled:opacity-90 h-9 rounded-sm"
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            </div>
          </Card>

          {anyEditing && (
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={updateProfile.isPending}
                className="inline-flex items-center gap-2 rounded-md bg-[#2B6EA6] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#245e8f] disabled:opacity-60"
              >
                {updateProfile.isPending && <Loader2 className="size-4 animate-spin" />}
                Save Changes
              </button>
            </div>
          )}
        </form>
      </Form>
    </div>
  );
}
