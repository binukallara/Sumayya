import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Warmly Invites | Wedding Invitation",
  description: "A beautiful digital wedding invitation.",
  manifest: "/manifest.json",
  themeColor: "#174b35"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
