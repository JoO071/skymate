import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/.lovable/oauth/consent")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>) => ({ authorization_id: typeof s['authorization_id'] === "string" ? s['authorization_id'] : "" }),
  head: () => ({ meta: [
    { title: "Connect an assistant — SkyMate" },
    { name: "description", content: "Review and approve an assistant's access to your SkyMate account." },
    { property: "og:title", content: "Connect an assistant — SkyMate" },
    { property: "og:description", content: "Secure, account-scoped assistant access with your permission." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  beforeLoad: async ({ search, location }) => {
    if (!search.authorization_id) throw new Error("This connection request is missing its authorization ID.");
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (!data.session) throw redirect({ to: "/auth", search: { next: location.pathname + location.searchStr + (location.hash ? `#${location.hash}` : "") } });
  },
  loader: async ({ location }) => {
    const id = new URLSearchParams(location.searchStr).get("authorization_id");
    if (!id) throw new Error("Missing authorization ID.");
    const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(id);
    if (error) throw error;
    if (data && 'redirect_url' in data) throw redirect({ href: data.redirect_url });
    if (!data) throw new Error("This request has expired. Start the connection again.");
    const { data: session } = await supabase.auth.getSession();
    return { details: data, email: session.session?.user.email ?? "Your account" };
  },
  pendingComponent: () => <div className="mx-auto max-w-lg p-8" role="status">Loading connection request…</div>,
  errorComponent: ({ error, reset }) => <div className="mx-auto my-12 max-w-lg space-y-4 px-6"><h1 className="font-display text-3xl">Connection unavailable</h1><p role="alert" className="text-muted-foreground">{error instanceof Error ? error.message : "The request may have expired. Start the connection again."}</p><Button onClick={reset}>Try again</Button><Button asChild variant="outline"><a href="/">Back to SkyMate</a></Button></div>,
  component: Consent,
});
function Consent() {
  const { details, email } = Route.useLoaderData();
  const { authorization_id } = Route.useSearch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function decide(approve: boolean) {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const result = approve ? await supabase.auth.oauth.approveAuthorization(authorization_id) : await supabase.auth.oauth.denyAuthorization(authorization_id);
      if (result.error) throw result.error;
      const target = result.data?.redirect_url;
      if (!target) throw new Error("No return address was provided. Please restart the connection.");
      window.location.assign(target);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update your connection. Try again."); setBusy(false); }
  }
  const clientName = details.client.name || "this assistant";
  return <div className="mx-auto my-12 max-w-lg space-y-6 px-6">
    <h1 className="font-display text-3xl">Connect {clientName} to SkyMate</h1>
    <div><p className="font-semibold">{email}</p><Button variant="ghost" onClick={async () => { await supabase.auth.signOut(); window.location.reload(); }}>Switch account</Button></div>
    <p className="text-muted-foreground">This lets {clientName} use this app as you.</p>
    <div className="space-y-2 border-y border-border py-4"><p className="break-all text-sm">Return address: {details.redirect_uri}</p>
    <h2 className="font-semibold">Requested identity access</h2>
    <ul className="list-inside list-disc text-sm">{details.scope.split(" ").filter(Boolean).map(scope => <li key={scope}>{scope === "openid" ? "Identify your account" : scope === "email" ? "Share your email address" : scope === "profile" ? "Share your basic profile" : `Additional permission requested: ${scope}`}</li>)}</ul></div>
    <p className="text-sm">Enabled tools search destination guides and list your saved assistant conversations. This does not bypass app permissions. Trips, favorites and journal photos stay in your browser and are not available to the remote assistant.</p>
    {error && <p role="alert" className="text-destructive">{error}</p>}
    <div className="flex flex-wrap gap-3"><Button disabled={busy} onClick={() => void decide(true)}>{busy ? "Updating…" : "Approve connection"}</Button><Button variant="outline" disabled={busy} onClick={() => void decide(false)}>Cancel connection</Button></div>
  </div>;
}
