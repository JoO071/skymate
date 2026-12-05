import { createFileRoute, Link, Outlet, useNavigate, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquarePlus, Trash2, Compass } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { createThread, deleteThread, listThreads } from "@/lib/chat-threads";

export const Route = createFileRoute("/assistant")({
  head: () => ({ meta: [
    { title: "SkyMate AI — Travel assistant" }, { name: "description", content: "Chat with SkyMate AI to check live prices, travel rules and routes." },
    { property: "og:title", content: "SkyMate AI — Travel assistant" }, { property: "og:description", content: "A practical AI companion for every journey." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: AssistantLayout,
});

function AssistantLayout() {
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const params = useParams({ strict: false });
  const threads = useQuery({ queryKey: ["threads", user?.id], queryFn: listThreads, enabled: Boolean(user) });
  if (!ready) return <p className="p-6 text-muted-foreground">Loading…</p>;
  if (!user) return (
    <div className="mx-auto max-w-lg rounded-3xl bg-card p-8 text-center shadow-soft">
      <Compass className="mx-auto h-10 w-10 text-teal" />
      <h1 className="mt-3 font-display text-3xl">Meet SkyMate AI</h1>
      <p className="mt-2 text-muted-foreground">Sign in to chat. Your conversations are saved to your account.</p>
      <Button asChild className="mt-5"><Link to="/auth">Sign in</Link></Button>
    </div>
  );
  const startNew = async () => {
    try { const id = await createThread(); await qc.invalidateQueries({ queryKey: ["threads"] }); void navigate({ to: "/assistant/$threadId", params: { threadId: id } }); }
    catch { toast.error("Could not start a new chat"); }
  };
  const remove = async (id: string) => {
    try { await deleteThread(id); await qc.invalidateQueries({ queryKey: ["threads"] }); if (params.threadId === id) void navigate({ to: "/assistant" }); }
    catch { toast.error("Could not delete the chat"); }
  };
  return (
    <div className="grid gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="rounded-3xl bg-card p-3 shadow-soft">
        <Button className="w-full" onClick={() => void startNew()}><MessageSquarePlus />New chat</Button>
        <nav aria-label="Conversations" className="mt-3 max-h-[30vh] space-y-1 overflow-y-auto md:max-h-[70vh]">
          {threads.isLoading && <p className="p-2 text-sm text-muted-foreground">Loading…</p>}
          {threads.data?.length === 0 && <p className="p-2 text-sm text-muted-foreground">No chats yet.</p>}
          {threads.data?.map((t) => (
            <div key={t.id} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center rounded-xl ${params.threadId === t.id ? "bg-secondary" : "hover:bg-muted"}`}>
              <Link to="/assistant/$threadId" params={{ threadId: t.id }} className="truncate px-3 py-2 text-sm">{t.title}</Link>
              <button type="button" aria-label={`Delete ${t.title}`} onClick={() => void remove(t.id)} className="grid h-9 w-9 place-items-center text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </nav>
      </aside>
      <section className="min-w-0"><Outlet /></section>
    </div>
  );
}
