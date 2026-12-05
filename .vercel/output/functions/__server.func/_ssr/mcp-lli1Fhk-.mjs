import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { i as DESTINATIONS } from "./data-BMezslX1.mjs";
import { a as defineMcp, h as stringType, i as ToolError, o as defineTool, r as auth } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/mcp-lli1Fhk-.js
var search_destinations_default = defineTool({
	name: "search_destinations",
	title: "Search travel destinations",
	description: "Search the bundled travel guide; guide budgets are indicative, not live quotes.",
	inputSchema: { query: stringType().max(120).default("").describe("Destination, country code or region to search.") },
	annotations: {
		readOnlyHint: true,
		idempotentHint: true,
		openWorldHint: false
	},
	handler: ({ query }) => {
		const q = query.toLowerCase();
		return { content: [{
			type: "text",
			text: DESTINATIONS.filter((d) => `${d.name} ${d.country} ${d.region}`.toLowerCase().includes(q)).slice(0, 20).map((d) => `${d.id}: ${d.name}, ${d.region} (${d.country}); best season ${d.bestTime}`).join("\n") || "No destinations match."
		}] };
	}
});
function runtimeEnv(name) {
	return process.env[name];
}
function configuredEnv(names) {
	for (const name of names) {
		const value = runtimeEnv(name)?.trim();
		if (value) return value;
	}
}
function supabaseProjectUrl() {
	const url = configuredEnv(["SUPABASE_URL", "VITE_SUPABASE_URL"]) ?? {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/",
		"VITE_SUPABASE_PROJECT_ID": "fltosctkekphuhawaqqb",
		"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_KDgnnriiROqOiYcj40knWg_NZTcjbc9",
		"VITE_SUPABASE_URL": "https://c--9771365c-a825-4719-a8cf-d86ff456cdb7-prod.lovable.cloud"
	}["VITE_SUPABASE_URL"];
	if (!url) throw new Error("Database URL is not configured");
	return url;
}
function supabasePublishableKey() {
	const direct = configuredEnv(["SUPABASE_PUBLISHABLE_KEY", "VITE_SUPABASE_PUBLISHABLE_KEY"]);
	if (direct) return direct;
	const keyset = runtimeEnv("SUPABASE_PUBLISHABLE_KEYS");
	if (keyset) try {
		const parsed = JSON.parse(keyset);
		if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
			const keys = parsed;
			const key = [keys["default"], ...Object.values(keys)].find((v) => typeof v === "string" && v.trim().startsWith("sb_publishable_"))?.trim();
			if (key) return key;
		}
	} catch {}
	const legacy = configuredEnv(["SUPABASE_ANON_KEY", "VITE_SUPABASE_ANON_KEY"]) ?? {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/",
		"VITE_SUPABASE_PROJECT_ID": "fltosctkekphuhawaqqb",
		"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_KDgnnriiROqOiYcj40knWg_NZTcjbc9",
		"VITE_SUPABASE_URL": "https://c--9771365c-a825-4719-a8cf-d86ff456cdb7-prod.lovable.cloud"
	}["VITE_SUPABASE_PUBLISHABLE_KEY"];
	if (legacy) return legacy;
	throw new Error("Public database key is not configured");
}
function supabaseForUser(ctx) {
	const token = ctx.getToken();
	if (!token || !ctx.isAuthenticated()) throw new Error("Sign in through OAuth to use this tool");
	return createClient(supabaseProjectUrl(), supabasePublishableKey(), {
		global: { headers: { Authorization: `Bearer ${token}` } },
		auth: {
			persistSession: false,
			autoRefreshToken: false
		}
	});
}
var list_conversations_default = defineTool({
	name: "list_my_conversations",
	title: "List my travel conversations",
	description: "List up to 20 of the OAuth caller's travel assistant conversations, using existing account permissions.",
	inputSchema: {},
	annotations: {
		readOnlyHint: true,
		idempotentHint: true,
		openWorldHint: false
	},
	handler: async (_args, ctx) => {
		const client = supabaseForUser(ctx);
		const userId = ctx.getUserId();
		if (!userId) throw new ToolError("Sign in to list your conversations.");
		const { data, error } = await client.from("chat_threads").select("id,title,updated_at").eq("user_id", userId).order("updated_at", { ascending: false }).limit(20);
		if (error) throw new ToolError("Could not load your conversations. Please reconnect and try again.");
		return { content: [{
			type: "text",
			text: data?.map((t) => `${t.id}: ${t.title} (${t.updated_at})`).join("\n") || "No saved conversations."
		}] };
	}
});
var projectRef = {
	"BASE_URL": "/",
	"DEV": false,
	"MODE": "production",
	"PROD": true,
	"SSR": true,
	"TSS_DEV_SERVER": "false",
	"TSS_DEV_SSR_STYLES_BASEPATH": "/",
	"TSS_DEV_SSR_STYLES_ENABLED": "true",
	"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
	"TSS_INLINE_CSS_ENABLED": "false",
	"TSS_ROUTER_BASEPATH": "",
	"TSS_SERVER_FN_BASE": "/_serverFn/",
	"VITE_SUPABASE_PROJECT_ID": "fltosctkekphuhawaqqb",
	"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_KDgnnriiROqOiYcj40knWg_NZTcjbc9",
	"VITE_SUPABASE_URL": "https://c--9771365c-a825-4719-a8cf-d86ff456cdb7-prod.lovable.cloud"
}["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";
var mcp_default = defineMcp({
	name: "skymate",
	title: "SkyMate",
	version: "0.2.0",
	instructions: "SkyMate guide search and account-scoped conversation listings. Guide estimates are not live prices. Personal trips, visits, journal photos and favorites are stored only in the user's browser and are not available from this remote server.",
	auth: auth.oauth.issuer({
		issuer: `https://${projectRef}.supabase.co/auth/v1`,
		acceptedAudiences: "authenticated",
		requireOAuthClientClaim: true
	}),
	tools: [search_destinations_default, list_conversations_default]
});
//#endregion
export { mcp_default as default };
