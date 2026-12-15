import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Compass, Send, ThumbsDown, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isAssistantMessage, listMessages, rateMessage, sendChatMessage } from "@/lib/chat";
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

function Thread() {
  const { threadId } = Route.useParams();
  const id = Number(threadId);
  if (!Number.isInteger(id) || id < 1) return <p className="p-6 text-muted-foreground">{t("This conversation does not exist.")}</p>;
  return <ThreadView key={id} id={id} />;
}

function ThreadView({ id }: { id: number }) {
  const qc = useQueryClient();
  const messages = useQuery({ queryKey: ["messages", id], queryFn: () => listMessages(id) });
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [ratings, setRatings] = useState<Record<number, boolean>>({});
  const box = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.focus(); }, [pending]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages.data, pending]);

  const submit = async (value: string) => {
    const content = value.trim();
    if (!content || pending) return;
    setText("");
    setError("");
    setPending(content);
    try {
      await sendChatMessage(id, content.slice(0, MAX_LENGTH));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Something went wrong"));
      setText(content);
    } finally {
      await qc.invalidateQueries({ queryKey: ["messages", id] });
      await qc.invalidateQueries({ queryKey: ["conversations"] });
      setPending(null);
    }
  };

  const rate = async (messageId: number, isHelpful: boolean) => {
    setError("");
    setRatings((current) => ({ ...current, [messageId]: isHelpful }));
    try {
      await rateMessage(id, messageId, isHelpful);
    } catch (e) {
      setRatings((current) => { const next = { ...current }; delete next[messageId]; return next; });
      setError(e instanceof Error ? e.message : t("Couldn't save your rating"));
    }
  };

  const list = messages.data ?? [];
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-3xl bg-card shadow-soft lg:h-[calc(100dvh-12rem)] lg:min-h-[420px]">
      <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-6" aria-live="polite">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        {messages.isLoading && <p className="text-muted-foreground">{t("Loading conversation…")}</p>}
        {messages.isError && <p className="text-destructive">{t("Couldn't load this conversation.")}</p>}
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
          isAssistantMessage(message.role) ? (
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
      <form className="mx-auto flex w-full max-w-3xl items-end gap-2 border-t p-3" onSubmit={(e) => { e.preventDefault(); void submit(text); }}>
        <textarea
          ref={box}
          aria-label={t("Message")}
          rows={1}
          maxLength={MAX_LENGTH}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void submit(text); } }}
          placeholder={t("Ask about prices, routes, visas…")}
          className="max-h-40 min-h-11 flex-1 resize-none rounded-2xl border bg-background px-4 py-2.5 text-sm"
        />
        <Button type="submit" size="icon" aria-label={t("Send")} disabled={!text.trim() || Boolean(pending)} className="h-11 w-11 shrink-0"><Send /></Button>
      </form>
    </div>
  );
}
