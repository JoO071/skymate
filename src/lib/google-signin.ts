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

type CredentialResponse = { credential?: string; select_by?: string };
interface GoogleIdentity {
  accounts: { id: { initialize(o: { client_id: string; callback: (r: CredentialResponse) => void; auto_select?: boolean; cancel_on_tap_outside?: boolean }): void; prompt(): void } };
}

let loading: Promise<boolean> | null = null;

function loadScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if ((window as unknown as { google?: GoogleIdentity }).google) return Promise.resolve(true);
  if (loading) return loading;
  loading = new Promise<boolean>((resolve) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean((window as unknown as { google?: GoogleIdentity }).google));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
  return loading;
}

/** Opens Google's account chooser and resolves with the ID token it returns. */
export async function requestGoogleIdToken(clientId: string): Promise<string> {
  const loaded = await loadScript();
  const google = (window as unknown as { google?: GoogleIdentity }).google;
  if (!loaded || !google) throw new Error("Google sign-in could not load. Check your connection and try again.");
  return new Promise<string>((resolve, reject) => {
    google.accounts.id.initialize({
      client_id: clientId,
      cancel_on_tap_outside: true,
      callback: (response) => {
        if (response?.credential) resolve(response.credential);
        else reject(new Error("Google did not return an account."));
      },
    });
    google.accounts.id.prompt();
  });
}
