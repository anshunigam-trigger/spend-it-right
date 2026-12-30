import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { isClerkConfigured } from "@/lib/auth-config";
import "@/app/settings/settings.css";

export const dynamic = "force-dynamic";

export default function SignUpPage() {
  const configured = isClerkConfigured();

  return (
    <div className="app-frame">
      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs"><Link href="/">Workspace</Link><span>/</span>Sign up</div>
          <span className="demo-pill"><i /> {configured ? "CLERK AUTH" : "AUTH SETUP"}</span>
        </header>
        <section className="page-wrap settings-page">
          <div className="eyebrow">CREATE ACCOUNT</div>
          <h1>Create your workspace account</h1>
          <p className="subtitle">Register to create or join an organization workspace.</p>
          {configured ? (
            <div style={{ marginTop: "20px" }}>
              <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
            </div>
          ) : (
            <section className="settings-card">
              <div className="eyebrow">CLERK NOT CONFIGURED</div>
              <p className="settings-note">
                Configure <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> and <code>CLERK_SECRET_KEY</code> in{" "}
                <code>.env.local</code> to enable Clerk registration and organization onboarding.
              </p>
              <Link className="text-link" href="/settings">Open Settings →</Link>
            </section>
          )}
        </section>
      </main>
    </div>
  );
}
