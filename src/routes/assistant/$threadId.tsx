import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Compass, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listMessages, type ChatMsg } from "@/lib/chat-threads";
import { sendAssistantMessage } from "@/lib/assistant.functions";

export const Route = createFileRoute("/assistant/$threadId")({
  head: () => ({ meta: [
    { title: "Travel conversation — SkyMate AI" }, { name: "description", content: "Continue your private SkyMate AI travel conversation and review cited answers." },
    { property: "og:title", content: "Travel conversation — SkyMate AI" }, { property: "og:description", content: "Your saved travel conversation with SkyMate AI." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: Thread,
});

const STARTERS = ["Do I need a visa for India as an Egyptian?", "Cheapest way from Cairo to Luxor this week?", "What does a tuk-tuk cost in Jaipur right now?", "Emergency numbers and nearest hospital in Munnar"];

function Thread() {
  const { threadId } = Route.useParams();
  return <ThreadView key={threadId} threadId={threadId} />;
}

function ThreadView({ threadId }: { threadId: string }) {
  const qc = useQueryClient();
  const send = useServerFn(sendAssistantMessage);
  const msgs = useQuery({ queryKey: ["messages", threadId], queryFn: () => listMessages(threadId) });
  const [pending, setPending] = useState<ChatMsg | null>(null);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.focus(); }, [pending]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs.data, pending]);

  const submit = async (value: string) => {
    const content = value.trim();
    if (!content || pending) return;
    setText(""); setError("");
    setPending({ id: "pending", role: "user", content, sources: [] });
    try { await send({ data: { threadId, content } }); }
    catch (e) { setError(e instanceof Error ? e.message : "Something went wrong"); setText(content); }
    finally { await qc.invalidateQueries({ queryKey: ["messages", threadId] }); await qc.invalidateQueries({ queryKey: ["threads"] }); setPending(null); }
  };
  const list = [...(msgs.data ?? []), ...(pending ? [pending] : [])];
  return (
    <div className="flex h-[calc(100dvh-12rem)] min-h-[420px] flex-col rounded-3xl bg-card shadow-soft">
      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6" aria-live="polite">
        {msgs.isLoading && <p className="text-muted-foreground">Loading conversation…</p>}
        {msgs.isError && <p className="text-destructive">Couldn't load this conversation.</p>}
        {msgs.data?.length === 0 && !pending && (
          <div className="grid gap-2 sm:grid-cols-2">{STARTERS.map((s) => <button key={s} type="button" onClick={() => void submit(s)} className="rounded-2xl border p-3 text-left text-sm hover:bg-muted">{s}</button>)}</div>
        )}
        {list.map((m) => m.role === "user" ? (
          <div key={m.id} className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2 text-primary-foreground whitespace-pre-wrap">{m.content}</div>
        ) : (
          <div key={m.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-sun/20 text-sun"><Compass className="h-4 w-4" /></span>
            <div className="prose prose-sm max-w-none dark:prose-invert prose-a:text-teal [&_a]:underline"><ReactMarkdown components={{ a: (p) => <a {...p} target="_blank" rel="noreferrer" /> }}>{m.content}</ReactMarkdown></div>
          </div>
        ))}
        {pending && <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><Compass className="h-4 w-4 animate-spin text-sun" />SkyMate AI is searching and thinking…</p>}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div ref={end} />
      </div>
      <form className="flex items-end gap-2 border-t p-3" onSubmit={(e) => { e.preventDefault(); void submit(text); }}>
        <textarea ref={box} aria-label="Message" rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void submit(text); } }} placeholder="Ask about prices, routes, visas…" className="max-h-40 min-h-11 flex-1 resize-none rounded-2xl border bg-background px-4 py-2.5 text-sm" />
        <Button type="submit" size="icon" aria-label="Send" disabled={!text.trim() || Boolean(pending)} className="h-11 w-11 shrink-0"><Send /></Button>
      </form>
    </div>
  );
}
