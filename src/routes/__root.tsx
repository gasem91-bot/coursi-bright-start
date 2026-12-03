import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
  useRouter,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { ThemeProvider, THEME_INIT_SCRIPT } from "@/lib/theme";
import FloatingNav from "@/components/floating-nav";
import MobileTopbar from "@/components/mobile-topbar";
import AccountPanel from "@/components/account-panel";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { useStreak } from "@/hooks/use-streak";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ProfileProvider, useProfile } from "@/contexts/ProfileContext";
import DeepLinkHandler from "@/components/deep-link-handler";
import PushNotificationHandler from "@/components/push-notification-handler";
import { isNative } from "@/lib/native";
import { captureReferral } from "@/lib/referral-capture";
import { finishPendingReferral } from "@/lib/referral.functions";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "COURSI AI COURSE" },
      { property: "og:title", content: "COURSI AI COURSE" },
      { name: "twitter:title", content: "COURSI AI COURSE" },
      { name: "description", content: "AI TOOL" },
      { property: "og:description", content: "AI TOOL" },
      { name: "twitter:description", content: "AI TOOL" },
      { name: "twitter:card", content: "summary" },
      { property: "og:type", content: "website" },
      { name: "theme-color", content: "#0B0B10" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "COURSI" },
      { name: "application-name", content: "COURSI" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&family=Noto+Sans+Arabic:wght@400;500;600;700;900&family=Noto+Color+Emoji&family=Six+Caps&display=swap",
      },
      {
        rel: "stylesheet",
        href: "https://cdn.jsdelivr.net/npm/country-flag-emoji-polyfill@0.1/dist/TwemojiCountryFlags.css",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    captureReferral();
    const retry = () => { void finishPendingReferral().catch(() => { /* retry on next sign-in */ }); };
    void supabase.auth.getSession().then(({ data }) => { if (data.session) retry(); });
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") setTimeout(retry, 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const cap = (window as unknown as { Capacitor?: { getPlatform?: () => string } }).Capacitor;
    if (!isNative() || cap?.getPlatform?.() !== "android") return;
    document.body.classList.add("native-android-layout");
    return () => document.body.classList.remove("native-android-layout");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ProfileProvider>
          <StreakRunner />
          <DeepLinkHandler />
          <PushNotificationHandler />
          <ToastDismissOnNavigate />
          <MobileTopbar />
          <Outlet />
          <FloatingNav />
          <AccountPanel />
          <Toaster />
        </ProfileProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

function ToastDismissOnNavigate() {
  const router = useRouter();
  useEffect(() => {
    return router.subscribe("onResolved", () => {
      toast.dismiss();
    });
  }, [router]);
  return null;
}

function StreakRunner() {
  const [uid, setUid] = useState<string | undefined>();
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setUid(session?.user?.id));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setUid(session?.user?.id));
    return () => sub.subscription.unsubscribe();
  }, []);
  const { refreshProfile } = useProfile();
  useStreak(uid, () => void refreshProfile());
  return null;
}
