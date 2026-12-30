import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { isClerkConfigured } from "@/lib/auth-config";
import "@/app/settings/settings.css";

export const dynamic = "force-dynamic";

export default function SignInPage() {
  const configured = isClerkConfigured();

  return (
    <div className="app-frame">
      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs"><Link href="/">Workspace</Link><span>/</span>Sign in</div>
          <span className="demo-pill"><i /> {configured ? "CLERK AUTH" : "AUTH SETUP"}</span>
        </header>
        <section className="page-wrap settings-page">
          <div className="eyebrow">IDENTITY & WORKSPACE ACCESS</div>
          <h1>Sign in to Spend It Right</h1>
          <p className="subtitle">Access your organization campaigns, shortlists, and approved plans.</p>
          {configured ? (
            <div style={{ marginTop: "20px" }}>
              <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" />
            </div>
          ) : (
            <section className="settings-card">
              <div className="eyebrow">CLERK NOT CONFIGURED</div>
              <p className="settings-note">
                Clerk authentication keys are not configured in local environment variables yet. Add{" "}
                <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code>, <code>CLERK_SECRET_KEY</code>,{" "}
                <code>CLERK_ISSUER</code>, and <code>CLERK_JWKS_URL</code> in <code>.env.local</code>, then restart the app.
              </p>
              <p className="settings-note">
                Production deployments fail closed when Clerk credentials are absent.
              </p>
              <Link className="text-link" href="/settings">Open Settings →</Link>
            </section>
          )}
        </section>
      </main>
    </div>
  );
}
