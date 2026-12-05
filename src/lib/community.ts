import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
export type Spot = Tables<"community_spots">;
export const PRICE_TIERS = ["Free", "₹ Budget", "₹₹ Mid-range", "₹₹₹ Splurge"];
export async function listApproved() {
  const { data, error } = await supabase.from("community_spots").select("*").eq("status", "approved").order("created_at", { ascending: false });
  if (error) throw error; return data;
}
export async function listMine(userId: string) {
  const { data, error } = await supabase.from("community_spots").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  if (error) throw error; return data;
}
export async function listAll() {
  const { data, error } = await supabase.from("community_spots").select("*").order("created_at", { ascending: false });
  if (error) throw error; return data;
}
