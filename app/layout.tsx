import type { Metadata, Viewport } from "next";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: "Ahmed Gamal — Software Engineer", template: "%s | Ahmed Gamal" },
  description: ".NET backend engineer building dependable business software, APIs, and enterprise platforms.",
  openGraph: { type: "website", title: "Ahmed Gamal — Software Engineer", description: ".NET backend engineering and enterprise software.", images: ["/og.png"] },
  twitter: { card: "summary_large_image", title: "Ahmed Gamal — Software Engineer", images: ["/og.png"] },
};
export const viewport: Viewport = { themeColor: "#f4f5f1", colorScheme: "light dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body suppressHydrationWarning>{children}</body></html>;
}
