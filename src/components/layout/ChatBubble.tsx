import { Link, useLocation } from "react-router-dom";
import { useI18n } from "../../i18n";
import { cn } from "../../lib/cn";

/** The guide's avatar, cropped round. Served from public/ so it works under any base path. */
const avatar = `${import.meta.env.BASE_URL}brand/skymate-assistant.png`;

/**
 * Floating shortcut to the SkyMate AI chat, on every signed-in screen.
 *
 * Mirrors the Lovable build: a 56px round avatar pinned to the bottom-end corner, raised above
 * the mobile bottom bar and dropped to the corner padding on desktop. `end`/`start` logical
 * properties flip it to the other side in Arabic, and it stays out of the way on the chat page.
 */
export function ChatBubble() {
  const { m } = useI18n();
  const { pathname } = useLocation();
  if (pathname.startsWith("/assistant")) return null;

  return (
    <div
      className={cn(
        "fixed end-4 z-40 lg:bottom-6 lg:end-6",
        // Clear the mobile bottom bar and the home indicator.
        "bottom-[calc(5rem+env(safe-area-inset-bottom))]",
      )}
    >
      <Link
        to="/assistant"
        aria-label={m.assistant.bubble}
        title={m.assistant.bubble}
        className="block h-14 w-14 overflow-hidden rounded-full bg-card p-0 shadow-lift ring-4 ring-background transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-ring"
      >
        <img src={avatar} alt="" width={56} height={56} className="h-full w-full object-cover" />
      </Link>
    </div>
  );
}
