import type { Metadata } from "next";
import "./globals.css";
import "./brand-refresh.css";
import WorkspaceSidebar from "@/components/WorkspaceSidebar";

export const metadata: Metadata = {
  title: "Spend It Right — Campaign workspace",
  description: "Build clear, evidence led creator campaign plans.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className="creator-mode"><WorkspaceSidebar />{children}</body></html>;
}
