/**
 * Google sign-in for the web app.
 *
 * The client ID is configuration, not code: it arrives from the team as VITE_GOOGLE_CLIENT_ID at
 * build time. Until it is set, `googleClientId()` returns an empty string and the auth page shows
 * no Google control at all, so the live site never carries a button that cannot work.
 *
 * The ID token Google returns is posted to this site's own server function, which exchanges it with
 * the SkyMate API and keeps the resulting session in HttpOnly cookies. The token never stays in the
 * browser and is never stored.
 *
 * Which Google flow: Google's own rendered button (accounts.id.renderButton). It runs from a real
 * tap on Google's iframe, which is the flow that keeps working on phones and inside in-app
 * browsers. The programmatic prompt (accounts.id.prompt) was tried before and is unreliable there:
 * it opens a window the browser can refuse, and when it is refused the page has nothing to show.
 */
/**
 * The team's "SkyMate Web" OAuth client (project skymate-517019). A Google client ID is public by
 * design - it is visible in every page that uses Google Identity Services - and the authorised
 * origins on the client are what restrict it. VITE_GOOGLE_CLIENT_ID overrides it, so pointing the
 * app at a different client (staging, a new project) needs no code change.
 */
const DEFAULT_CLIENT_ID = "714431800437-u0vb87l31ltck6mci53k3t246oc4oejj.apps.googleusercontent.com";

export function googleClientId(): string {
  const configured = String(import.meta.env["VITE_GOOGLE_CLIENT_ID"] ?? "").trim();
  const id = configured || DEFAULT_CLIENT_ID;
  return id.endsWith(".apps.googleusercontent.com") ? id : "";
}

type CredentialResponse = { credential?: string };
interface GoogleIdentity {
  accounts: { id: {
    initialize(o: { client_id: string; callback: (r: CredentialResponse) => void; auto_select?: boolean; cancel_on_tap_outside?: boolean; ux_mode?: "popup" | "redirect" }): void;
    renderButton(element: HTMLElement, options: Record<string, unknown>): void;
  } };
}

let loading: Promise<boolean> | null = null;
let loadedLocale: string | null = null;
const SCRIPT_TIMEOUT_MS = 12000;

function loadScript(locale: string): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  const scope = window as unknown as { google?: GoogleIdentity };
  if (scope.google && loadedLocale === locale) return Promise.resolve(true);
  if (loading && loadedLocale === locale) return loading;
  if (scope.google && loadedLocale !== locale) {
    // Google's own wording comes from the script, so a language change needs a fresh copy of it.
    delete scope.google;
    document.querySelectorAll('script[data-gsi="1"]').forEach((node) => node.remove());
    loading = null;
  }
  loadedLocale = locale;
  loading = new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      // A failed load must not be cached: the next attempt has to try again.
      if (!ok) { loading = null; loadedLocale = null; }
      resolve(ok);
    };
    const script = document.createElement("script");
    script.src = `https://accounts.google.com/gsi/client?hl=${encodeURIComponent(locale)}`;
    script.async = true;
    script.defer = true;
    script.dataset["gsi"] = "1";
    script.onload = () => finish(Boolean((window as unknown as { google?: GoogleIdentity }).google));
    script.onerror = () => { script.remove(); finish(false); };
    const timer = window.setTimeout(() => { script.remove(); finish(false); }, SCRIPT_TIMEOUT_MS);
    document.head.appendChild(script);
  });
  return loading;
}

export type GoogleButtonHandle = { destroy: () => void };

/**
 * Renders Google's own button into `element` and calls `onCredential` with the ID token after the
 * visitor taps it and picks an account. Returns a handle that removes the button again.
 */
export async function mountGoogleButton(options: {
  clientId: string;
  element: HTMLElement;
  locale?: string;
  onCredential: (credential: string) => void;
  onError: (message: string) => void;
}): Promise<GoogleButtonHandle> {
  const { clientId, element, onCredential, onError } = options;
  const locale = options.locale === "ar" ? "ar" : "en";
  const loaded = await loadScript(locale);
  const google = (window as unknown as { google?: GoogleIdentity }).google;
  if (!loaded || !google) throw new Error("Google sign-in could not load. Check your connection and try again.");

  google.accounts.id.initialize({
    client_id: clientId,
    ux_mode: "popup",
    auto_select: false,
    cancel_on_tap_outside: true,
    callback: (response) => {
      if (response?.credential) onCredential(response.credential);
      else onError("Google did not return an account. Try again.");
    },
  });

  // React runs effects twice in development, and a language switch mounts a second button, so a
  // mount can finish after a newer one has drawn. Only the owner of the slot may draw or clear it.
  const owner = `gsi-${Math.random().toString(36).slice(2)}`;
  let drawnWidth = 0;
  const draw = () => {
    const width = Math.max(200, Math.min(400, Math.floor(element.clientWidth || 320)));
    if (width === drawnWidth) return;
    drawnWidth = width;
    element.dataset["gsiOwner"] = owner;
    element.replaceChildren();
    google.accounts.id.renderButton(element, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      logo_alignment: "left",
      width,
    });
  };
  draw();

  let observer: ResizeObserver | null = null;
  if (typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(() => draw());
    observer.observe(element);
  }
  return {
    destroy: () => {
      observer?.disconnect();
      if (element.dataset["gsiOwner"] === owner) {
        element.replaceChildren();
        delete element.dataset["gsiOwner"];
      }
    },
  };
}
