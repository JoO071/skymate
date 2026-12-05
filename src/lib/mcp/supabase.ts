import { createClient } from "@supabase/supabase-js";
import type { ToolContext } from "@lovable.dev/mcp-js";
function runtimeEnv(name: string): string | undefined {
  return process.env[name];
}
function configuredEnv(names: readonly string[]): string | undefined {
  for (const name of names) { const value = runtimeEnv(name)?.trim(); if (value) return value; }
  return undefined;
}
function supabaseProjectUrl(): string {
  const url = configuredEnv(["SUPABASE_URL", "VITE_SUPABASE_URL"]) ?? import.meta.env['VITE_SUPABASE_URL'];
  if (!url) throw new Error("Database URL is not configured");
  return url;
}
function supabasePublishableKey(): string {
  const direct = configuredEnv(["SUPABASE_PUBLISHABLE_KEY", "VITE_SUPABASE_PUBLISHABLE_KEY"]);
  if (direct) return direct;
  const keyset = runtimeEnv("SUPABASE_PUBLISHABLE_KEYS");
  if (keyset) { try {
    const parsed: unknown = JSON.parse(keyset);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const keys = parsed as Record<string, unknown>;
      const key = [keys['default'], ...Object.values(keys)].find((v): v is string => typeof v === "string" && v.trim().startsWith("sb_publishable_"))?.trim();
      if (key) return key;
    }
  } catch { /* fall back to the configured public key */ } }
  const legacy = configuredEnv(["SUPABASE_ANON_KEY", "VITE_SUPABASE_ANON_KEY"]) ?? import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
  if (legacy) return legacy;
  throw new Error("Public database key is not configured");
}
export function supabaseForUser(ctx: ToolContext) {
  const token = ctx.getToken();
  if (!token || !ctx.isAuthenticated()) throw new Error("Sign in through OAuth to use this tool");
  return createClient(supabaseProjectUrl(), supabasePublishableKey(), {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
