import "./globals.css";
import "./brand-refresh.css";
import WorkspaceSidebar from "@/components/WorkspaceSidebar";

export const metadata = {
  title: "Spend It Right — Campaign workspace",
  description: "Build clear, evidence led creator campaign plans.",
};

export default function RootLayout({ children }) {
  return <html lang="en"><body className="creator-mode"><WorkspaceSidebar />{children}</body></html>;
}
