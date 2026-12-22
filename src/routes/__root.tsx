import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, HeadContent, Scripts, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import appCss from "../styles.css?url";
import { MotionConfig } from "framer-motion";
import { Compass } from "lucide-react";
import { AppShell, ThemeSync } from "@/components/AppShell";
import { Toaster } from "@/components/ui/sonner";
import { useLanguage, t } from "@/lib/i18n";

/** The four lines this page says, in both interface languages. */
const COMING_SOON = {
  en: {
    eyebrow: "Coming soon",
    title: "This page is still being prepared.",
    body: "It isn't live yet. The rest of SkyMate is ready whenever you are.",
    home: "Back to home",
    retry: "Try again"
  },
  ar: {
    eyebrow: "قريبًا",
    title: "الصفحة دي لسه بنجهزها.",
    body: "لسه مش متاحة. باقي SkyMate جاهز وقت ما تحب.",
    home: "العودة للرئيسية",
    retry: "حاول مرة أخرى"
  }
} as const;

/** A deploy replaces every hashed chunk; an old page still open in a tab then fails to load the next one. */
function isChunkLoadError(error: unknown) {
  const message = error instanceof Error ? `${error.name} ${error.message}` : String(error ?? "");
  return /ChunkLoadError|dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(message);
}
/** A page that has no screen yet: calm, on-brand, and with one clear way back. */
function ComingSoonPage({
  onRetry
}: {
  onRetry?: () => void;
}) {
  const { language } = useLanguage();
  const copy = COMING_SOON[language];
  return <section className="mx-auto flex min-h-[58vh] w-full max-w-lg flex-col items-center justify-center py-10 text-center">
      <div aria-hidden="true" className="relative mb-6">
        <span className="absolute inset-0 rounded-full bg-secondary opacity-80 blur-xl" />
        <span className="relative grid h-20 w-20 place-items-center overflow-hidden rounded-3xl bg-hero text-on-image shadow-lift">
          <span className="absolute -bottom-4 -left-3 h-9 w-9 rounded-full bg-sun/80" />
          <Compass className="relative h-9 w-9" strokeWidth={1.7} />
        </span>
      </div>
      <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-teal">{copy.eyebrow}</p>
      <h1 className="mt-3 text-3xl leading-tight sm:text-4xl">{copy.title}</h1>
      <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">{copy.body}</p>
      <div className="mt-7 flex flex-col items-center gap-3">
        <Link to="/" className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-soft transition-colors hover:bg-primary/90">{copy.home}</Link>
        {onRetry && <button type="button" onClick={onRetry} className="text-xs font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">{copy.retry}</button>}
      </div>
    </section>;
}
function NotFoundComponent() {
  return <ComingSoonPage />;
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
  return <ComingSoonPage onRetry={() => {
    // A missing chunk cannot be fixed by re-rendering: it needs a fresh page load.
    if (isChunkLoadError(error)) {
      sessionStorage.removeItem("skymate:chunk-reload");
      window.location.reload();
      return;
    }
    router.invalidate();
    reset();
  }} />;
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
      rel: "preload",
      href: "/fonts/v40-6NU78FyLNQOQZAnv9bYEvDiIdE9Ea92uemAk_WBq8U_9v0c2Wa0KxC9TeA.woff2",
      as: "font",
      type: "font/woff2",
      crossOrigin: "anonymous"
    }, {
      rel: "preload",
      href: "/fonts/v12-LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko20yw.woff2",
      as: "font",
      type: "font/woff2",
      crossOrigin: "anonymous"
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
