import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Caveat,
  DM_Sans,
  Instrument_Serif,
} from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Alex — Web developer & automation builder",
    template: "%s · Alex",
  },
  description:
    "I'm Alex. I build client portals, internal dashboards and workflow automations that qualify leads, draft outreach and answer messages.",
  openGraph: {
    title: "Alex — Web developer & automation builder",
    description:
      "I build client portals, internal dashboards and workflow automations that qualify leads, draft outreach and answer messages.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${dmSans.variable} ${instrument.variable} ${caveat.variable}`}
    >
      <body className="min-h-dvh flex flex-col bg-bg text-ink antialiased">
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
