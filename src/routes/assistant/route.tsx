import { createFileRoute, Link, Outlet, useNavigate, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Compass, MessageSquarePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { conversationTitle, createConversation, deleteConversation, listConversations } from "@/lib/chat";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: t("SkyMate AI — Travel assistant") },
      { name: "description", content: t("Ask SkyMate AI about routes, visas, prices, safety and local advice.") },
      { property: "og:title", content: t("SkyMate AI — Travel assistant") },
      { property: "og:description", content: t("Your travel companion inside SkyMate.") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AssistantLayout,
});

function AssistantLayout() {
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const params = useParams({ strict: false });
  const activeId = params.threadId;
  const conversations = useQuery({ queryKey: ["conversations"], queryFn: listConversations, enabled: Boolean(user) });

  if (!ready) return <p className="p-6 text-muted-foreground">{t("Loading…")}</p>;
  if (!user)
    return (
      <div className="mx-auto max-w-lg rounded-3xl bg-card p-8 text-center shadow-soft">
        <Compass className="mx-auto h-10 w-10 text-teal" />
        <h1 className="mt-3 font-display text-3xl">{t("Meet SkyMate AI")}</h1>
        <p className="mt-2 text-muted-foreground">{t("Sign in to chat. Your conversations are saved to your account.")}</p>
        <Button asChild className="mt-5">
          <Link to="/auth">{t("Sign in")}</Link>
        </Button>
      </div>
    );

  const startNew = async () => {
    try {
      const conversation = await createConversation();
      await qc.invalidateQueries({ queryKey: ["conversations"] });
      void navigate({ to: "/assistant/$threadId", params: { threadId: String(conversation.id) } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Could not start a new chat"));
    }
  };
  const remove = async (id: number) => {
    try {
      await deleteConversation(id);
      await qc.invalidateQueries({ queryKey: ["conversations"] });
      if (activeId === String(id)) void navigate({ to: "/assistant" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Could not delete the chat"));
    }
  };

  return (
    <div className="grid min-w-0 gap-4 md:flex md:h-[calc(100dvh-16.5rem)] md:flex-col lg:grid lg:h-auto lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="min-w-0 max-w-full rounded-3xl bg-card p-3 shadow-soft md:shrink-0">
        <Button className="w-full" onClick={() => void startNew()}>
          <MessageSquarePlus />{t("New chat")}
        </Button>
        <nav aria-label={t("Conversations")} className="mt-3 max-h-[30vh] space-y-1 overflow-y-auto md:flex md:max-h-none md:min-w-0 md:max-w-full md:gap-2 md:space-y-0 md:overflow-x-auto md:overflow-y-hidden md:pb-1 lg:block lg:max-h-[calc(100dvh-17rem)] lg:space-y-1 lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0">
          {conversations.isLoading && <p className="p-2 text-sm text-muted-foreground">{t("Loading…")}</p>}
          {conversations.isError && <p className="p-2 text-sm text-destructive">{t("Couldn't load your chats.")}</p>}
          {conversations.data?.length === 0 && <p className="p-2 text-sm text-muted-foreground">{t("No chats yet.")}</p>}
          {conversations.data?.map((conversation) => {
            const title = conversationTitle(conversation);
            const current = activeId === String(conversation.id);
            return (
              <div key={conversation.id} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center rounded-xl md:flex md:shrink-0 lg:grid lg:shrink lg:grid-cols-[minmax(0,1fr)_auto] ${current ? "bg-secondary" : "hover:bg-muted"}`}>
                <Link to="/assistant/$threadId" params={{ threadId: String(conversation.id) }} className="truncate px-3 py-2 text-sm md:max-w-[9rem] lg:max-w-none">
                  {title}
                </Link>
                <button type="button" aria-label={`Delete ${title}`} onClick={() => void remove(conversation.id)} className="grid h-9 w-9 shrink-0 place-items-center text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </nav>
      </aside>
      <section className="min-w-0 md:min-h-0 md:flex-1">
        <Outlet />
      </section>
    </div>
  );
}
