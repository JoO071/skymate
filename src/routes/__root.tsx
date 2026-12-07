import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, HeadContent, Scripts, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import appCss from "../styles.css?url";
import { MotionConfig } from "framer-motion";
import { AppShell, ThemeSync } from "@/components/AppShell";
import { Toaster } from "@/components/ui/sonner";
import { t } from "@/lib/i18n";

/** A deploy replaces every hashed chunk; an old page still open in a tab then fails to load the next one. */
function isChunkLoadError(error: unknown) {
  const message = error instanceof Error ? `${error.name} ${error.message}` : String(error ?? "");
  return /ChunkLoadError|dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(message);
}
function NotFoundComponent() {
  return <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t("Page not found")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("The page you're looking for doesn't exist or has been moved.")}</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">{t("Go home")}</Link>
        </div>
      </div>
    </div>;
}
function ErrorComponent({
  error,
  reset
}: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    // Surfaced in the browser console and the server log; no third-party error service is used.
    console.error("SkyMate render error", error);
  }, [error]);
  useEffect(() => {
    // After a deploy, or on a flaky mobile connection, a lazily imported chunk can fail to load.
    // A full reload is the only thing that can fix it, so do it once automatically. The guard is
    // cleared by RootComponent after a page renders successfully, so a later failure still recovers.
    if (!isChunkLoadError(error)) return;
    const key = "skymate:chunk-reload";
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, String(Date.now()));
    window.location.reload();
  }, [error]);
  return <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{t("This page didn't load")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("Something went wrong on our end. You can try refreshing or head back home.")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => {
          // A missing chunk cannot be fixed by re-rendering: it needs a fresh page load.
          if (isChunkLoadError(error)) {
            sessionStorage.removeItem("skymate:chunk-reload");
            window.location.reload();
            return;
          }
          router.invalidate();
          reset();
        }} className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">{t("Try again")}</button>
          <a href="/" className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent">{t("Go home")}</a>
        </div>
      </div>
    </div>;
}
export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  head: () => ({
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [{
      charSet: "utf-8"
    }, {
      name: "viewport",
      content: "width=device-width, initial-scale=1"
    }, {
      // Google Search Console ownership check. Google requires it to stay after verification.
      name: "google-site-verification",
      content: "c-aGXXXjxzqPOm4h06OG1YzNHwXMRCSlfGILNPgJmzM"
    }, {
      title: "SkyMate — your next chapter"
    }, {
      name: "description",
      content: "Discover destinations, plan trips, keep a private photo journal and travel with practical tools."
    }, {
      property: "og:title",
      content: "SkyMate"
    }, {
      property: "og:description",
      content: "Your plans, places and possibilities, beautifully organized."
    }, {
      property: "og:type",
      content: "website"
    }, {
      name: "twitter:card",
      content: "summary_large_image"
    }],
    links: [{
      rel: "stylesheet",
      href: appCss
    }, {
      rel: "icon",
      href: "/favicon.svg",
      type: "image/svg+xml"
    }, {
      rel: "preconnect",
      href: "https://fonts.googleapis.com"
    }, {
      rel: "preconnect",
      href: "https://fonts.gstatic.com",
      crossOrigin: "anonymous"
    }, {
      rel: "stylesheet",
      href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
    }]
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent
});
function RootShell({
  children
}: {
  children: ReactNode;
}) {
  return <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>;
}
function RootComponent() {
  const {
    queryClient
  } = Route.useRouteContext();
  useEffect(() => {
    // The page rendered, so any earlier chunk-load failure is behind us; allow the next one to reload too.
    try {
      sessionStorage.removeItem("skymate:chunk-reload");
    } catch {
      // Private mode can refuse storage access; the guard is an optimisation, not a requirement.
    }
  }, []);
  return <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <MotionConfig reducedMotion="user">
        <ThemeSync />
        <AppShell>
          <Outlet />
        </AppShell>
        <Toaster position="top-center" />
      </MotionConfig>
    </QueryClientProvider>;
}