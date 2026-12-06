/**
 * Community spots, read straight from the project's Supabase cloud.
 *
 * The publishable key below is the public one that ships with the app (it is
 * safe in client code); it only grants what the database's row policies allow,
 * which for now is reading approved spots. Nothing here writes.
 *
 * Note for later: that host is Lovable's brokered cloud, so this page depends
 * on Lovable's account staying alive. Moving to an independent Supabase project
 * is a two-line change here (URL and key) once the project exists.
 */
const SUPABASE_URL =
  (import.meta.env["VITE_SUPABASE_URL"] as string | undefined) ?? "https://c--9771365c-a825-4719-a8cf-d86ff456cdb7-prod.lovable.cloud";
const SUPABASE_KEY =
  (import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined) ?? "sb_publishable_KDgnnriiROqOiYcj40knWg_NZTcjbc9";

export interface CommunitySpot {
  id: string;
  name: string;
  description: string;
  tip: string | null;
  category: string | null;
  destination_id: string | null;
  price_tier: number | null;
  family_friendly: boolean | null;
  author_name: string | null;
  lat: number | null;
  lng: number | null;
  created_at: string;
}

export const PRICE_TIERS = ["Free", "Budget", "Mid-range", "Splurge"];

async function rest<T>(path: string): Promise<T> {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error("Community cloud is not configured");
  const response = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
  });
  if (!response.ok) throw new Error(`Community cloud answered ${response.status}`);
  return (await response.json()) as T;
}

/** Places travellers shared and a moderator approved, newest first. */
export function listApprovedSpots(): Promise<CommunitySpot[]> {
  return rest<CommunitySpot[]>("community_spots?select=*&status=eq.approved&order=created_at.desc&limit=60");
}
