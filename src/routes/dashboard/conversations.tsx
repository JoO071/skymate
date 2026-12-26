import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowUpRight, Loader2, ThumbsDown, ThumbsUp } from "lucide-react";
import { listAssistantSessions } from "@/lib/assistant-chat";
import { dateOnly, loadConversations, loadMessages } from "@/lib/dashboard";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/dashboard/conversations")({ component: Conversations });

const isAssistant = (role: string) => role.toLowerCase() === "assistant";

function Conversations() {
  const chats = useQuery({ queryKey: ["dashboard", "conversations"], queryFn: loadConversations });
  const [openId, setOpenId] = useState<number | null>(null);
  const messages = useQuery({ queryKey: ["dashboard", "messages", openId], queryFn: () => loadMessages(openId as number), enabled: openId !== null });
  // Chats started on the assistant page live on the AI team's service, not on the SkyMate API, so
  // they are listed here as they are and open on that page. Nothing is copied or changed.
  const assistant = useQuery({ queryKey: ["dashboard", "assistant-chats"], queryFn: listAssistantSessions, retry: false });

  const assistantChats = assistant.data ?? [];

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl">{t("Conversations")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("GET /api/v1/conversations. Open one to read every message and the rating the user gave it.")}</p>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-teal">{chats.data ? chats.data.length : "…"} {t("on this account")}</span>
      </header>

      {chats.isLoading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{t("Loading conversations…")}</p>
        : chats.isError || !chats.data ? <p className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">{t("Could not read conversations from the SkyMate API.")}</p>
        : chats.data.length === 0 ? <p className="rounded-3xl bg-card p-6 text-sm text-muted-foreground shadow-soft">{t("No conversations on this account yet.")}</p>
        : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
          <ul className="space-y-2">
            {chats.data.map((chat) => (
              <li key={chat.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(chat.id)}
                  aria-current={openId === chat.id ? "true" : undefined}
                  className={`w-full rounded-2xl p-3 text-left shadow-soft ${openId === chat.id ? "bg-secondary" : "bg-card hover:bg-muted/60"}`}
                >
                  <p className="truncate text-sm font-medium">{title(chat.id, chat.title)}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">#{chat.id} · {dateOnly(chat.updatedAtUtc ?? chat.createdAtUtc)}</p>
                </button>
              </li>
            ))}
          </ul>

          <section aria-live="polite" className="min-w-0 rounded-3xl bg-card p-4 shadow-soft lg:p-5">
            {openId === null ? (
              <p className="text-sm text-muted-foreground">{t("Choose a conversation to read it.")}</p>
            ) : messages.isLoading ? (
              <p className="text-sm text-muted-foreground">{t("Loading messages…")}</p>
            ) : messages.isError ? (
              <p className="text-sm text-destructive">{t("That conversation could not be read.")}</p>
            ) : (messages.data ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("This conversation has no messages.")}</p>
            ) : (
              <ol className="space-y-3">
                {(messages.data ?? []).map((message) => (
                  <li key={message.id} className={isAssistant(message.role) ? "" : "text-right"}>
                    <div className={`inline-block max-w-[92%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${isAssistant(message.role) ? "bg-muted" : "bg-primary text-primary-foreground"}`}>
                      {message.content ?? ""}
                    </div>
                    <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="capitalize">{message.role}</span>
                      <span>·</span>
                      <span>#{message.id}</span>
                      {message.isHelpful === true && <><span>·</span><ThumbsUp className="h-3.5 w-3.5 text-teal" /><span>{t("helpful")}</span></>}
                      {message.isHelpful === false && <><span>·</span><ThumbsDown className="h-3.5 w-3.5 text-destructive" /><span>{t("not helpful")}</span></>}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}

      <section className="space-y-3 border-t border-border/70 pt-5">
        <header className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl">{t("SkyMate AI assistant chats")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("Chats started on the assistant page. They live on the AI service, so they are listed here as they are and open on that page.")}</p>
          </div>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-teal">{assistantChats.length} {t("assistant chats")}</span>
        </header>
        {assistant.isLoading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{t("Loading assistant chats…")}</p>
          : assistant.isError ? <p className="text-sm text-muted-foreground">{t("Assistant chats could not be read in this browser. Open the assistant page to see them.")}</p>
          : assistantChats.length === 0 ? <p className="rounded-3xl bg-card p-6 text-sm text-muted-foreground shadow-soft">{t("No assistant chats started in this browser yet.")}</p>
          : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {assistantChats.map((chat) => (
              <li key={chat.id}>
                <Link to="/assistant/$threadId" params={{ threadId: chat.id }} className="flex items-center justify-between gap-3 rounded-2xl bg-card p-3 shadow-soft hover:bg-muted/60">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{chat.title?.trim() || t("Chat")}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{dateOnly(chat.updatedAt ?? chat.createdAt)}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-xs text-teal">{t("Open chat")}<ArrowUpRight className="h-4 w-4" /></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function title(id: number, value?: string | null) {
  return value?.trim() || `${t("Chat")} ${id}`;
}
