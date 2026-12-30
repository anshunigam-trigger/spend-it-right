import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import "./brand-refresh.css";
import WorkspaceSidebar from "@/components/WorkspaceSidebar";
import { isClerkConfigured } from "@/lib/auth-config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Spend It Right — Campaign workspace",
  description: "Build clear, evidence led creator campaign plans.",
};

export default function RootLayout({ children }) {
  const clerkConfigured = isClerkConfigured();
  const body = (
    <body className="creator-mode">
      <WorkspaceSidebar clerkConfigured={clerkConfigured} />
      {children}
    </body>
  );

  return (
    <html lang="en">
      {clerkConfigured ? <ClerkProvider>{body}</ClerkProvider> : body}
    </html>
  );
}
