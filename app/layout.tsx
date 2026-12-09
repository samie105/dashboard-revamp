import type { Metadata, Viewport } from "next"

import "./globals.css"

// Crypto's own name, mark and production host (8 Dec 2026 staging pass). The OG image is the static app/opengraph-image.png (9 Dec).
const DESCRIPTION =
  "Trade, swap, and manage multi-chain crypto, cash, and your WorldStreet portfolio in one dashboard."
export const metadata: Metadata = {
  metadataBase: new URL("https://crypto.worldstreetgold.com"),
  title: {
    default: "Crypto | WorldStreet",
    template: "%s | WorldStreet Crypto",
  },
  description: DESCRIPTION,
  applicationName: "WorldStreet Crypto",
  openGraph: {
    type: "website",
    siteName: "WorldStreet",
    title: "Crypto | WorldStreet",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: "Crypto | WorldStreet", description: DESCRIPTION },
  icons: { icon: "/crypto-logo.svg" },
}

// Pinch-zoom stays ENABLED. Locking it (maximumScale 1 / userScalable false)
// is a WCAG 1.4.4 failure, and the reason people reach for it — iOS zooming in
// when a sub-16px input takes focus — does not apply here: Input is
// `text-base md:text-sm`, so every field is already 16px on a phone.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  viewportFit: "cover",
}
import { ThemeProvider } from "@/components/theme-provider"
import { ProfileProvider } from "@/components/profile-provider"
import { AuthProvider } from "@/components/auth-provider"
import { AuthGate } from "@/components/auth-gate"
import { WalletProvider } from "@/components/wallet-provider"
import { WalletModeProvider } from "@/components/wallet-mode-provider"
import { UiModeProvider } from "@/components/ui-mode-provider"
import { CryptoQueryProvider } from "@/components/crypto/query-provider"
import { CryptoProvider } from "@/components/crypto/CryptoProvider"


// Fonts come from Joshua Miller's WorldStreet design system (worldstreet/styles, imported by globals.css):
// Geist for the UI, Manrope for display figures and headlines, Geist Mono for numbers in code.

import { TooltipProvider } from "@/components/ui/tooltip"
import { LayoutShell } from "@/components/layout-shell"
import { VividVoiceProvider } from "@/components/vivid-provider"
import { LocalClerkConfigurationNotice } from "@/components/auth/local-clerk-configuration-notice"
import { ConditionalClerkProvider } from "@/components/conditional-clerk-provider"

// The satellite must receive the public key explicitly. Reading it in the
// server layout also lets a container platform inject the value at runtime;
// relying on Clerk's implicit client-side env lookup can leave useUser() in an
// endless `isLoaded === false` state when the dashboard was built without the
// public build argument.
export const dynamic = "force-dynamic"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const clerkPublishableKey = process.env["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"] ?? ""

  return (
    // The dashboard is a Clerk satellite in production: sign-in happens on
    // www.worldstreetgold.com and the authenticated session returns here.
    // Local/test deployments can remain a primary app through the host-aware
    // config in lib/clerk-config.ts.
    <ConditionalClerkProvider publishableKey={clerkPublishableKey}>
      <html
        lang="en"
        // The design system's Crypto brand (gold); the shared WorldStreet switcher reads it too.
        data-platform="crypto"
        suppressHydrationWarning
        className="font-sans antialiased"
      >
        {/* ws-canvas: the faint brand wash the liquid glass floats over (ws/nav/nav.css). */}
        <body className="ws-canvas">
          <LocalClerkConfigurationNotice />
          <ThemeProvider>
            <CryptoQueryProvider>
              <ProfileProvider>
                <AuthProvider>
                  <CryptoProvider>
                    <AuthGate>
                      <WalletProvider>
                      <WalletModeProvider>
                      {/* Simple/Pro sits inside AuthProvider (it keys the
                          preference by user) and outside LayoutShell, because
                          /trade is full-bleed and renders outside the shell's
                          sidebar branch but still reads the mode. */}
                      <UiModeProvider>

                      <TooltipProvider>
                        <VividVoiceProvider>
                            <LayoutShell>{children}</LayoutShell>
                        </VividVoiceProvider>
                      </TooltipProvider>

                      </UiModeProvider>
                      </WalletModeProvider>
                      </WalletProvider>
                    </AuthGate>
                  </CryptoProvider>
                </AuthProvider>
              </ProfileProvider>
            </CryptoQueryProvider>
          </ThemeProvider>
        </body>
      </html>
    </ConditionalClerkProvider>
  )
}
