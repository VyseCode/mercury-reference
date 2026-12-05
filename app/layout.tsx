import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mercury — Business Banking Reference",
  description: "A fictional business banking dashboard reference app. Demo data only; no real financial services.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
