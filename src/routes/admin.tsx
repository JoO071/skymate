import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AnimatedNumber, PageHeader } from "@/components/ui-bits";
import { destinationById } from "@/lib/data";
import { listAll, type Spot } from "@/lib/community";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [
    { title: "Moderation — SkyMate" }, { name: "description", content: "Review community spot submissions." },
    { property: "og:title", content: "Moderation — SkyMate" }, { property: "og:description", content: "Admin moderation queue." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: AdminPage,
});

function Row({ s }: { s: Spot }) {
  const qc = useQueryClient();
  const [note, setNote] = useState("");
  const set = async (status: "approved" | "rejected") => {
    const { error } = await supabase.from("community_spots").update({ status, review_note: note || null }).eq("id", s.id);
    if (error) toast.error(error.message); else { toast.success(status === "approved" ? "Approved" : "Rejected"); void qc.invalidateQueries({ queryKey: ["spots"] }); }
  };
  return (
    <li className="rounded-3xl bg-card p-4 shadow-soft">
      <p className="text-xs text-muted-foreground">{destinationById(s.destination_id)?.name} · by {s.author_name} · {new Date(s.created_at).toLocaleDateString()} · <b>{s.status}</b></p>
      <p className="font-semibold">{s.name}</p><p className="text-sm text-muted-foreground">{s.description}</p>
      <div className="mt-3 flex flex-wrap gap-2"><Input aria-label="Review note" placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} className="max-w-xs" />
        <Button onClick={() => void set("approved")}><Check />Approve</Button><Button variant="outline" onClick={() => void set("rejected")}><X />Reject</Button></div>
    </li>
  );
}

function AdminPage() {
  const { user, isAdmin, ready } = useAuth();
  const q = useQuery({ queryKey: ["spots", "all"], queryFn: listAll, enabled: isAdmin });
  if (!ready) return <p className="py-12 text-center text-muted-foreground">Checking access…</p>;
  if (!user) return <div className="py-12 text-center"><p>Sign in as an admin to moderate.</p><Link to="/auth" className="text-teal underline">Sign in</Link></div>;
  if (!isAdmin) return <p className="py-12 text-center text-muted-foreground">This page is for moderators only.</p>;
  const all = q.data ?? [];
  const count = (st: string) => all.filter((s) => s.status === st).length;
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Admin" title="Moderation queue" />
      <div className="grid grid-cols-3 gap-3">{(["pending", "approved", "rejected"] as const).map((st) => <div key={st} className="rounded-3xl bg-card p-4 shadow-soft"><AnimatedNumber value={count(st)} className="font-display text-3xl" /><p className="text-sm capitalize text-muted-foreground">{st}</p></div>)}</div>
      <ul className="space-y-3">{all.filter((s) => s.status === "pending").map((s) => <Row key={s.id} s={s} />)}</ul>
      {count("pending") === 0 && <p className="text-sm text-muted-foreground">Nothing waiting for review.</p>}
      <details><summary className="cursor-pointer text-sm font-semibold">All submissions ({all.length})</summary><ul className="mt-3 space-y-3">{all.filter((s) => s.status !== "pending").map((s) => <Row key={s.id} s={s} />)}</ul></details>
    </div>
  );
}
