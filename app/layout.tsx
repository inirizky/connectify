import type { Metadata } from "next";
import NextTopLoader from "nextjs-toploader";

import { Providers } from "./providers";
import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Connectify · Portal WiFi Kampus",
    template: "%s | Connectify",
  },
  description: "Portal WiFi kampus dan monitoring session pengguna.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="antialiased">
        <Providers>
          <NextTopLoader showSpinner={false} />
          {children}
          <Toaster position="top-right" richColors closeButton />
        </Providers>
      </body>
    </html>
  );
}
