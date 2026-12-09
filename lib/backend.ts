"use client";

import { createClient } from "@aws-amplifygen3/backend-client-js";

let client: ReturnType<typeof createClient<any>> | undefined;

export function backend() {
  if (!client) {
    client = createClient(
      process.env.AMPLIFY_BACKEND_URL!,
      process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!,
    );
  }
  return client;
}

export type Medicine = {
  id: number;
  name_ar: string | null;
  name_en: string;
  form: string | null;
  strength: string | null;
};

export type Stat = {
  medicine_id: number;
  district: string;
  found_reports: number;
  missing_reports: number;
  median_price: number | null;
  min_price: number | null;
  max_price: number | null;
  last_report_at: string;
};

export type Report = {
  id: number;
  medicine_id: number;
  district: string;
  found: boolean;
  price_egp: number | null;
  pharmacy: string | null;
  note: string | null;
  created_at: string;
};

export type StockConfirmation = {
  id: number;
  medicine_id: number;
  district: string;
  pharmacy_name: string;
  expires_at: string;
};

export type District = {
  id: string;
  name_ar: string;
  name_en: string;
  governorate: string;
};

export function egp(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  return `${Number(value).toFixed(0)} EGP`;
}

export function timeAgo(iso: string) {
  const then = new Date(iso).getTime();
  const mins = Math.round((Date.now() - then) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}
