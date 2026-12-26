import { useEffect, useRef } from "react";
import { googleClientId, mountGoogleButton } from "@/lib/google-signin";

/**
 * Google's own rendered button, used outside the sign-in page: linking Google to an account and
 * confirming an account deletion with Google. It draws into its own slot, so a page mounts one at a
 * time (Google keeps one callback per page, so two buttons would both answer the last one mounted).
 * When the team's client ID is not configured the control renders nothing, exactly like /auth.
 */
export function GoogleButton({ onToken, onError, language }: { onToken: (credential: string) => void; onError: (message: string) => void; language?: "en" | "ar" }) {
  const slot = useRef<HTMLDivElement | null>(null);
  const latest = useRef(onToken);
  latest.current = onToken;
  const failed = useRef(onError);
  failed.current = onError;
  const clientId = googleClientId();

  useEffect(() => {
    const element = slot.current;
    if (!clientId || !element) return;
    let handle: { destroy: () => void } | null = null;
    let cancelled = false;
    mountGoogleButton({
      clientId,
      element,
      locale: language === "ar" ? "ar" : "en",
      onCredential: (credential) => latest.current(credential),
      onError: (message) => failed.current(message),
    })
      .then((mounted) => { if (cancelled) mounted.destroy(); else handle = mounted; })
      .catch(() => { if (!cancelled) failed.current("Google could not load. Check your connection and try again."); });
    return () => { cancelled = true; handle?.destroy(); };
  }, [clientId, language]);

  if (!clientId) return null;
  return <div ref={slot} data-testid="google-account-button" className="flex min-h-12 w-full items-center justify-start overflow-hidden" />;
}
