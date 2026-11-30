import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { getContent } from "@/lib/content";
import { I18nProvider } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { Toaster } from "sonner";
import appCss from "../styles.css?url";

const APP_NAME = "NAMENLOS Tattoo";
const APP_DESC =
  "NAMENLOS — Viktoriia. Custom tattoo, fine line, lettering, graphic. Nuremberg / Kyiv. Use the pain as fuel.";

export const Route = createRootRoute({
  loader: () => getContent(),
  staleTime: 60_000,
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      { name: "description", content: APP_DESC },
      { name: "theme-color", content: "#000000" },
      { property: "og:title", content: APP_NAME },
      { property: "og:description", content: APP_DESC },
      { property: "og:url", content: SITE.url },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE.url}/og.jpg?v=3` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "icon", sizes: "32x32", href: "/favicon.ico" },
      { rel: "apple-touch-icon", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "stylesheet", href: "/fonts/site.css" },
    ],
  }),
  component: Root,
});

function Root() {
  const content = Route.useLoaderData();
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="bg-ink text-fg">
        <PreviewHostBridge />
        <AuthProvider>
          <I18nProvider overrides={content?.texts}>
            <Outlet />
            <Toaster
              theme="dark"
              position="bottom-center"
              toastOptions={{
                style: {
                  background: "#0a0a0a",
                  border: "1px solid #f5c518",
                  color: "#f5f5f5",
                  borderRadius: 0,
                },
              }}
            />
          </I18nProvider>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}
