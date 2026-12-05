import { t as supabase } from "./client-B8tMqQFA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/community-CZOY5Sl2.js
var PRICE_TIERS = [
	"Free",
	"₹ Budget",
	"₹₹ Mid-range",
	"₹₹₹ Splurge"
];
async function listApproved() {
	const { data, error } = await supabase.from("community_spots").select("*").eq("status", "approved").order("created_at", { ascending: false });
	if (error) throw error;
	return data;
}
async function listMine(userId) {
	const { data, error } = await supabase.from("community_spots").select("*").eq("user_id", userId).order("created_at", { ascending: false });
	if (error) throw error;
	return data;
}
async function listAll() {
	const { data, error } = await supabase.from("community_spots").select("*").order("created_at", { ascending: false });
	if (error) throw error;
	return data;
}
//#endregion
export { listMine as i, listAll as n, listApproved as r, PRICE_TIERS as t };
