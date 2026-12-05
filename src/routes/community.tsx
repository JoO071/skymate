import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { BadgeCheck, MapPin, Users, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState, PageHeader, rise, stagger } from "@/components/ui-bits";
import { CATEGORIES, DESTINATIONS, destinationById } from "@/lib/data";
import { listApproved, listMine, PRICE_TIERS, type Spot } from "@/lib/community";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/community")({
  head: () => ({ meta: [
    { title: "Community spots — SkyMate" }, { name: "description", content: "Places shared by travellers and approved by moderators." },
    { property: "og:title", content: "Community spots — SkyMate" }, { property: "og:description", content: "Traveller-shared, moderator-approved places." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: CommunityPage,
});

function SpotCard({ s, mine }: { s: Spot; mine?: boolean }) {
  const qc = useQueryClient();
  const d = destinationById(s.destination_id);
  return (
    <motion.article variants={rise} whileHover={{ y: -3 }} className="rounded-3xl bg-card p-4 shadow-soft">
      <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{d?.name ?? s.destination_id}
        <span className="ml-auto">{PRICE_TIERS[s.price_tier] ?? ""}</span>
      </div>
      <h3 className="font-sans text-base font-semibold">{s.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{s.description}</p>
      {s.tip && <p className="mt-2 text-sm">💡 {s.tip}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-secondary px-2 py-0.5 text-secondary-foreground">{CATEGORIES.find((c) => c.id === s.category)?.label ?? s.category}</span>
        {s.family_friendly && <span className="rounded-full bg-accent px-2 py-0.5 text-accent-foreground">Family friendly</span>}
        {s.status === "approved" && <span className="flex items-center gap-1 text-teal"><BadgeCheck className="h-3.5 w-3.5" />Verified by moderators</span>}
        {mine && s.status !== "approved" && <span className={s.status === "rejected" ? "text-destructive" : "text-muted-foreground"}>{s.status === "pending" ? "Waiting for review" : `Rejected${s.review_note ? `: ${s.review_note}` : ""}`}</span>}
        <span className="ml-auto text-muted-foreground">by {s.author_name}</span>
        {mine && <Button size="icon" variant="ghost" aria-label="Delete my spot" onClick={async () => { await supabase.from("community_spots").delete().eq("id", s.id); void qc.invalidateQueries({ queryKey: ["spots"] }); }}><Trash2 /></Button>}
      </div>
      {s.lat != null && s.lng != null && <a className="mt-2 inline-block text-sm text-teal underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`}>Directions</a>}
    </motion.article>
  );
}

function SubmitForm({ userId, email }: { userId: string; email: string }) {
  const qc = useQueryClient();
  const [f, setF] = useState({ name: "", description: "", tip: "", category: "nature", destination_id: "goa", price_tier: 1, family_friendly: false, author_name: email.split("@")[0] ?? "Traveller", lat: "", lng: "" });
  const m = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("community_spots").insert({ ...f, user_id: userId, lat: f.lat ? Number(f.lat) : null, lng: f.lng ? Number(f.lng) : null });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Sent for review — a moderator will approve it soon."); setF({ ...f, name: "", description: "", tip: "", lat: "", lng: "" }); void qc.invalidateQueries({ queryKey: ["spots"] }); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not submit"),
  });
  const locate = () => navigator.geolocation?.getCurrentPosition((p) => setF({ ...f, lat: p.coords.latitude.toFixed(5), lng: p.coords.longitude.toFixed(5) }), () => toast.error("Location unavailable"));
  return (
    <form className="grid gap-3 rounded-3xl bg-card p-5 shadow-soft sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
      <h2 className="text-xl font-semibold sm:col-span-2">Share a spot</h2>
      <Input required minLength={2} maxLength={120} aria-label="Spot name" placeholder="Spot name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <Input aria-label="Your display name" placeholder="Display name" value={f.author_name} onChange={(e) => setF({ ...f, author_name: e.target.value })} />
      <select aria-label="Destination" value={f.destination_id} onChange={(e) => setF({ ...f, destination_id: e.target.value })} className="h-10 rounded-md border bg-card px-3 text-sm">{DESTINATIONS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
      <select aria-label="Category" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} className="h-10 rounded-md border bg-card px-3 text-sm">{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
      <Textarea required aria-label="Description" placeholder="What makes it special?" className="sm:col-span-2" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
      <Input aria-label="Tip" placeholder="Insider tip (optional)" className="sm:col-span-2" value={f.tip} onChange={(e) => setF({ ...f, tip: e.target.value })} />
      <select aria-label="Price tier" value={f.price_tier} onChange={(e) => setF({ ...f, price_tier: Number(e.target.value) })} className="h-10 rounded-md border bg-card px-3 text-sm">{PRICE_TIERS.map((p, i) => <option key={p} value={i}>{p}</option>)}</select>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.family_friendly} onChange={(e) => setF({ ...f, family_friendly: e.target.checked })} />Family friendly</label>
      <div className="flex gap-2 sm:col-span-2"><Input aria-label="Latitude" placeholder="Latitude" value={f.lat} onChange={(e) => setF({ ...f, lat: e.target.value })} /><Input aria-label="Longitude" placeholder="Longitude" value={f.lng} onChange={(e) => setF({ ...f, lng: e.target.value })} /><Button type="button" variant="outline" onClick={locate}>Use my location</Button></div>
      <Button type="submit" disabled={m.isPending} className="sm:col-span-2">Submit for review</Button>
    </form>
  );
}

function CommunityPage() {
  const { user, isAdmin, ready } = useAuth();
  const approved = useQuery({ queryKey: ["spots", "approved"], queryFn: listApproved });
  const mine = useQuery({ queryKey: ["spots", "mine", user?.id], queryFn: () => listMine(user!.id), enabled: Boolean(user) });
  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Shared by travellers" title="Community spots">{isAdmin && <Button asChild variant="sun"><Link to="/admin">Moderation queue</Link></Button>}</PageHeader>
      {ready && !user && <div className="rounded-3xl bg-secondary p-5 text-secondary-foreground"><p className="font-semibold">Want to share a place?</p><p className="text-sm">Browsing is open to everyone. <Link to="/auth" className="underline">Sign in</Link> to submit spots for moderator approval.</p></div>}
      {user && <SubmitForm userId={user.id} email={user.email ?? ""} />}
      {user && (mine.data?.length ?? 0) > 0 && <section><h2 className="mb-3 text-2xl font-semibold">My submissions</h2><motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2">{mine.data!.map((s) => <SpotCard key={s.id} s={s} mine />)}</motion.div></section>}
      <section>
        <h2 className="mb-3 text-2xl font-semibold">Approved spots</h2>
        {approved.isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : approved.isError ? <p className="text-sm text-destructive">Couldn't load community spots. Check your connection.</p> :
          approved.data!.length === 0 ? <EmptyState icon={<Users />} title="No community spots yet" body="Be the first to share a favourite place." /> :
          <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{approved.data!.map((s) => <SpotCard key={s.id} s={s} />)}</motion.div>}
      </section>
    </div>
  );
}
