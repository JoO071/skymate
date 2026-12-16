import { createFileRoute, Link, Outlet, useNavigate, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Compass, MessageSquarePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { createConversation } from "@/lib/chat";
import { chatStartsEmpty, deleteChat, listChats } from "@/lib/chat-api";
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
  const conversations = useQuery({ queryKey: ["conversations"], queryFn: listChats, enabled: Boolean(user) });

  if (!ready) return <p className="p-6 text-muted-foreground">{t("Loading…")}</p>;
  if (!user)
    return (
      <div className="grid min-h-[55vh] place-items-center md:min-h-[calc(100dvh-22rem)] lg:min-h-[calc(100dvh-16rem)]">
        <div className="w-full max-w-xl rounded-[2rem] bg-card px-6 py-12 text-center shadow-lift sm:max-w-2xl sm:px-12 sm:py-16">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-secondary text-teal sm:h-20 sm:w-20">
            <Compass className="h-8 w-8 sm:h-10 sm:w-10" />
          </span>
          <h1 className="mt-6 font-display text-3xl leading-tight sm:text-4xl lg:text-5xl">{t("Meet SkyMate AI")}</h1>
          <p className="mx-auto mt-4 max-w-md text-base leading-7 text-muted-foreground sm:text-lg">{t("Sign in to chat. Your conversations are saved to your account.")}</p>
          <Button asChild size="lg" className="mt-8 h-12 px-8 text-base">
            <Link to="/auth">{t("Sign in")}</Link>
          </Button>
        </div>
      </div>
    );

  const startNew = async () => {
    // The AI service names a conversation on its first message, so a new chat opens empty and gets its id then.
    if (chatStartsEmpty) { void navigate({ to: "/assistant/$threadId", params: { threadId: "new" } }); return; }
    try {
      const conversation = await createConversation();
      await qc.invalidateQueries({ queryKey: ["conversations"] });
      void navigate({ to: "/assistant/$threadId", params: { threadId: String(conversation.id) } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Could not start a new chat"));
    }
  };
  const remove = async (id: string) => {
    try {
      await deleteChat(id);
      await qc.invalidateQueries({ queryKey: ["conversations"] });
      if (activeId === id) void navigate({ to: "/assistant" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Could not delete the chat"));
    }
  };

  return (
    <div className="flex h-[calc(100dvh-14rem)] min-w-0 flex-col gap-4 -mb-12 md:-mb-10 lg:mb-0 lg:grid lg:h-auto lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="min-w-0 max-w-full shrink-0 rounded-3xl bg-card p-3 shadow-soft">
        <Button className="w-full" onClick={() => void startNew()}>
          <MessageSquarePlus />{t("New chat")}
        </Button>
        <nav aria-label={t("Conversations")} className="mt-3 max-h-[22vh] space-y-1 overflow-y-auto md:flex md:max-h-none md:min-w-0 md:max-w-full md:gap-2 md:space-y-0 md:overflow-x-auto md:overflow-y-hidden md:pb-1 lg:block lg:max-h-[calc(100dvh-17rem)] lg:space-y-1 lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0">
          {conversations.isLoading && <p className="p-2 text-sm text-muted-foreground">{t("Loading…")}</p>}
          {conversations.isError && <p className="p-2 text-sm text-destructive">{t("Couldn't load your chats.")}</p>}
          {conversations.data?.length === 0 && <p className="p-2 text-sm text-muted-foreground">{t("No chats yet.")}</p>}
          {conversations.data?.map((conversation) => {
            const title = conversation.title;
            const current = activeId === conversation.id;
            return (
              <div key={conversation.id} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center rounded-xl md:flex md:shrink-0 lg:grid lg:shrink lg:grid-cols-[minmax(0,1fr)_auto] ${current ? "bg-secondary" : "hover:bg-muted"}`}>
                <Link to="/assistant/$threadId" params={{ threadId: conversation.id }} className="truncate px-3 py-2 text-sm md:max-w-[9rem] lg:max-w-none">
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
      <section className="min-w-0 min-h-0 flex-1">
        <Outlet />
      </section>
    </div>
  );
}
