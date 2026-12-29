import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import "@fontsource-variable/outfit";
import "@fontsource-variable/jetbrains-mono";
import "./styles/sloosh.css";
import "./styles/warehouse.css";
import { LiveRegion } from "@/components/ui/LiveRegion";
import { ToastHost } from "@/components/ui/ToastHost";
import { FILE_ACCEPT } from "@/lib/helpers";
import { BRAND_SCRIPT } from "@/lib/brand-theme";
import { THEME_SCRIPT } from "@/lib/theme";
import { Providers } from "./providers";

const OUTFIT = new URL(
  "@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2",
  import.meta.url,
).pathname;

export const metadata: Metadata = {
  title: "Warehouse",
  icons: {
    icon: [
      {
        url: "/brand/favicon-light.svg",
        media: "(prefers-color-scheme: light)",
      },
      { url: "/brand/favicon-dark.svg", media: "(prefers-color-scheme: dark)" },
    ],
  },
};

/**
 * The prototype's index.html: the page roots its CSS expects. #app holds the page, #panel the
 * file drawer, #modal the open dialog, #toasts the toast; canvas#bg is the wall behind sign-in and
 * set-up (components/ui/Backdrop.tsx); input#file is the upload picker.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        {/* The one font every first paint needs, asked for before the CSS that names it. */}
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
          href={OUTFIT}
        />
        {/* Sets data-theme before the first paint, so a light page never flashes dark. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* And the brand’s own look, once this browser has seen it. */}
        <script dangerouslySetInnerHTML={{ __html: BRAND_SCRIPT }} />
        {/* The keycap sounds. The script finds buttons by their Sloosh classes. */}
        <script src="/sloosh/sloosh-sounds.js" defer />
      </head>
      <body>
        {/* Yellow runs up the page once, on every fresh load (warehouse.css, "Opening"). */}
        <div className="opener" aria-hidden="true" />
        <ClerkProvider
          signInUrl="/signin"
          signUpUrl="/sign-up"
          afterSignOutUrl="/signin"
        >
          <div id="app">
            <Providers>{children}</Providers>
          </div>
          <div id="panel" />
          <div id="modal" />
          <ToastHost />
          <input
            id="file"
            type="file"
            multiple
            hidden
            tabIndex={-1}
            aria-label="Choose files to upload"
            accept={FILE_ACCEPT}
          />
          <LiveRegion />
        </ClerkProvider>
      </body>
    </html>
  );
}
