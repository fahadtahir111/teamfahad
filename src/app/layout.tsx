import type { Metadata } from "next";
import { Archivo_Black, Manrope } from "next/font/google";
import "./globals.css";
import { CustomCursor } from "@/components/CustomCursor";
import { PageTransition } from "@/components/PageTransition";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ClientProviders } from "@/components/providers/ClientProviders";
import { LayoutWrapper } from "@/components/layout/LayoutWrapper";
import { Stage } from "@/components/r3f/Stage";

/**
 * Real typefaces, self-hosted by next/font — no runtime request to Google.
 *
 * The site ran on a system font stack until now, which is why every headline
 * read as a default OS face rather than a brand. Archivo Black carries the
 * big editorial headlines; Manrope handles everything else.
 */
const displayFace = Archivo_Black({
  subsets: ["latin"],
  weight: "400", // Archivo Black ships a single weight that is already 900-ish
  variable: "--font-display-face",
  display: "swap",
});

const bodyFace = Manrope({
  subsets: ["latin"],
  variable: "--font-body-face",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BUBBLOE | Premium Energy Drinks | Maximum Energy Boost",
  description: "Premium energy drinks with maximum energy boost. Zero sugar, natural ingredients, explosive flavors. Shop now!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displayFace.variable} ${bodyFace.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased relative" suppressHydrationWarning>
        <ClientProviders>
          {/* The one WebGL canvas for the whole app. Renders nothing unless the
              current route registers a scene AND the client supports WebGL. */}
          <Stage />
          <CustomCursor />
          <LayoutWrapper>
            <SmoothScroll>
              <PageTransition>{children}</PageTransition>
            </SmoothScroll>
          </LayoutWrapper>
        </ClientProviders>
      </body>
    </html>
  );
}



