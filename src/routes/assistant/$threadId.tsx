import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Compass, Send, ThumbsDown, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { chatMessages, chatStartsEmpty, isAssistant, rateChat, sendChat } from "@/lib/chat-api";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/assistant/$threadId")({
  head: () => ({
    meta: [
      { title: t("Travel conversation — SkyMate AI") },
      { name: "description", content: t("Continue your SkyMate AI travel conversation.") },
      { property: "og:title", content: t("Travel conversation — SkyMate AI") },
      { property: "og:description", content: t("Your saved travel conversation with SkyMate AI.") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Thread,
});

const MAX_LENGTH = 1000;
const STARTERS = [
  t("Do I need a visa for India as an Egyptian?"),
  t("Cheapest way from Cairo to Luxor this week?"),
  t("What does a tuk-tuk cost in Jaipur right now?"),
  t("Emergency numbers and the nearest hospital in Munnar"),
];

/** "new" is a chat the AI service has not named yet: nothing is stored until the first message. */
const NEW_CHAT = "new";

function Thread() {
  const { threadId } = Route.useParams();
  if (threadId === NEW_CHAT && chatStartsEmpty) return <ThreadView key={NEW_CHAT} id={null} />;
  const valid = chatStartsEmpty ? /^[A-Za-z0-9-]{1,64}$/.test(threadId) : Number.isInteger(Number(threadId)) && Number(threadId) >= 1;
  if (!valid) return <p className="p-6 text-muted-foreground">{t("This conversation does not exist.")}</p>;
  return <ThreadView key={threadId} id={threadId} />;
}

function ThreadView({ id }: { id: string | null }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const messages = useQuery({ queryKey: ["messages", id ?? NEW_CHAT], queryFn: () => chatMessages(id as string), enabled: id !== null });
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [ratings, setRatings] = useState<Record<string, boolean>>({});
  const box = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  // On a phone, focusing the box again after every send reopens the keyboard and shoves the page around.
  useEffect(() => { if (window.matchMedia("(min-width: 1024px)").matches) box.current?.focus(); }, [pending]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages.data, pending]);

  const submit = async (value: string) => {
    const content = value.trim();
    if (!content || pending) return;
    setText("");
    setError("");
    setPending(content);
    try {
      const turn = await sendChat(id, content.slice(0, MAX_LENGTH));
      if (turn.id !== id) {
        // The service named this conversation on its first message: move to its own address so a reload finds it.
        setPending(null);
        await qc.invalidateQueries({ queryKey: ["conversations"] });
        void navigate({ to: "/assistant/$threadId", params: { threadId: turn.id }, replace: true });
        return;
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Something went wrong"));
      setText(content);
    } finally {
      await qc.invalidateQueries({ queryKey: ["messages", id ?? NEW_CHAT] });
      await qc.invalidateQueries({ queryKey: ["conversations"] });
      setPending(null);
    }
  };

  const rate = async (messageId: string, isHelpful: boolean) => {
    setError("");
    setRatings((current) => ({ ...current, [messageId]: isHelpful }));
    try {
      await rateChat(id ?? "", messageId, isHelpful);
    } catch (e) {
      setRatings((current) => { const next = { ...current }; delete next[messageId]; return next; });
      setError(e instanceof Error ? e.message : t("Couldn't save your rating"));
    }
  };

  const list = messages.data ?? [];
  return (
    <div className="flex min-h-0 flex-col overflow-hidden rounded-3xl bg-card shadow-soft lg:h-[calc(100dvh-12rem)] lg:min-h-[420px]">
      <div className="space-y-4 p-4 sm:p-6 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain" aria-live="polite">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        {id !== null && messages.isLoading && <p className="text-muted-foreground">{t("Loading conversation…")}</p>}
        {messages.isError && <p className="text-destructive">{messages.error instanceof Error ? messages.error.message : t("Couldn't load this conversation.")}</p>}
        {list.length === 0 && !pending && (
          <div className="grid gap-2 sm:grid-cols-2">
            {STARTERS.map((starter) => (
              <button key={starter} type="button" onClick={() => void submit(starter)} className="rounded-2xl border p-3 text-left text-sm hover:bg-muted">
                {starter}
              </button>
            ))}
          </div>
        )}
        {list.map((message) =>
          isAssistant(message.role) ? (
            <div key={message.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-sun/20 text-sun"><Compass className="h-4 w-4" /></span>
              <div>
                <div className="prose prose-sm max-w-none dark:prose-invert prose-a:text-teal [&_a]:underline">
                  <ReactMarkdown components={{ a: (props) => <a {...props} target="_blank" rel="noreferrer" /> }}>{message.content}</ReactMarkdown>
                </div>
                <div className="-ml-2 mt-1 flex items-center gap-1">
                  {(() => { const rated = ratings[message.id] ?? message.isHelpful ?? null; return (<>
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" aria-label={t("Helpful")} aria-pressed={rated === true} onClick={() => void rate(message.id, true)}>
                      <ThumbsUp className={rated === true ? "text-teal" : undefined} />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" aria-label={t("Not helpful")} aria-pressed={rated === false} onClick={() => void rate(message.id, false)}>
                      <ThumbsDown className={rated === false ? "text-teal" : undefined} />
                    </Button>
                  </>); })()}
                </div>
              </div>
            </div>
          ) : (
            <div key={message.id} className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2 whitespace-pre-wrap text-primary-foreground sm:max-w-[70%]">{message.content}</div>
          ),
        )}
        {pending && (
          <>
            <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2 whitespace-pre-wrap text-primary-foreground sm:max-w-[70%]">{pending}</div>
            <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><Compass className="h-4 w-4 animate-spin text-sun" />{t("SkyMate AI is thinking…")}</p>
          </>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div ref={end} />
        </div>
      </div>
      <form className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 mx-auto flex w-full max-w-3xl items-end gap-2 border-t bg-card p-3 lg:static lg:bottom-auto" onSubmit={(e) => { e.preventDefault(); void submit(text); }}>
        <textarea
          ref={box}
          aria-label={t("Message")}
          rows={1}
          maxLength={MAX_LENGTH}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void submit(text); } }}
          placeholder={t("Ask about prices, routes, visas…")}
          className="max-h-40 min-h-11 flex-1 resize-none rounded-2xl border bg-background px-4 py-2.5 text-sm scroll-mt-24"
        />
        <Button type="submit" size="icon" aria-label={t("Send")} disabled={!text.trim() || Boolean(pending)} className="h-11 w-11 shrink-0"><Send /></Button>
      </form>
    </div>
  );
}
