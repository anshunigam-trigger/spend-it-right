"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { OrganizationSwitcher, Show, UserButton } from "@clerk/nextjs";

const items = [
  ["/", "◫", "Overview"],
  ["/campaigns", "▣", "Campaigns"],
  ["/plan-studio", "✳", "Plan Studio"],
  ["/creators", "◎", "Creators"],
  ["/trends", "↗", "Trends"],
  ["/reports", "▤", "Reports"],
  ["/data", "◈", "Model & Data"],
  ["/settings", "⚙", "Settings"],
];

export default function WorkspaceSidebar({ clerkConfigured = false }) {
  const pathname = usePathname();
  return <aside className="workspace-rail" aria-label="Workspace navigation">
    <Link className="brand" href="/" aria-label="Spend It Right home"><span className="brand-mark">S</span><span>spend it right<span className="brand-period">.</span></span></Link>
    {clerkConfigured ? (
      <div className="workspace-switch">
        <Show when="signed-in">
          <OrganizationSwitcher
            hidePersonal={false}
            afterCreateOrganizationUrl="/"
            afterSelectOrganizationUrl="/"
          />
        </Show>
        <Show when="signed-out">
          <Link href="/sign-in" style={{ display: "flex", alignItems: "center", gap: "9px", width: "100%" }}>
            <span className="workspace-avatar">S</span>
            <span><b>Sign in</b><small>Access your workspace</small></span>
          </Link>
        </Show>
      </div>
    ) : (
      <Link className="workspace-switch" href="/settings">
        <span className="workspace-avatar">L</span>
        <span><b>Local workspace</b><small>Clerk not configured</small></span>
        <span className="chevron">⌄</span>
      </Link>
    )}
    <div className="nav-label">YOUR STUDIO</div>
    <nav className="nav-list" aria-label="Main navigation">{items.map(([href, icon, label]) => {
      const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
      return <Link className={`nav-item${active ? " selected" : ""}`} href={href} key={href} aria-current={active ? "page" : undefined}><span className="nav-icon" aria-hidden="true">{icon}</span>{label}</Link>;
    })}</nav>
    <div className="rail-note"><span>✦</span><div><b>Make it move.</b><small>Your next big idea starts here.</small></div></div>
    {clerkConfigured ? (
      <div className="sidebar-bottom">
        <Show when="signed-in">
          <UserButton showName />
        </Show>
        <Show when="signed-out">
          <Link href="/sign-in" style={{ display: "flex", alignItems: "center", gap: "9px", width: "100%" }}>
            <div className="avatar">?</div>
            <span><b>Signed out</b><small>Sign in with Clerk →</small></span>
          </Link>
        </Show>
      </div>
    ) : (
      <Link className="sidebar-bottom" href="/sign-in">
        <div className="avatar">AN</div>
        <span><b>Local developer</b><small>Auth setup →</small></span>
        <span className="more" aria-hidden="true">···</span>
      </Link>
    )}
  </aside>;
}
