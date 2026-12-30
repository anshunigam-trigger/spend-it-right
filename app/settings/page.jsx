import Link from "next/link";
import { getServerAuthConfig } from "@/lib/auth-config";
import SettingsWorkspace from "./SettingsWorkspace";
import "./settings.css";

export const dynamic = "force-dynamic";

export default function SettingsPage() {
  const { clerkConfigured, apiBaseUrl } = getServerAuthConfig();
  const provider = process.env.LLM_PROVIDER?.trim() ?? "";
  const llmConfigured = Boolean(provider && process.env.LLM_API_KEY);

  return (
    <div className="app-frame">
      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs"><Link href="/">Workspace</Link><span>/</span>Settings</div>
          <span className="demo-pill"><i /> {clerkConfigured ? "CLERK + FASTAPI" : "LOCAL SETUP"}</span>
        </header>
        <SettingsWorkspace
          clerkConfigured={clerkConfigured}
          apiBaseUrl={apiBaseUrl}
          llmProvider={provider}
          llmConfigured={llmConfigured}
        />
      </main>
    </div>
  );
}
