"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  ["/", "◫", "Overview"],
  ["/campaigns", "▣", "Campaigns"],
  ["/plan-studio", "✳", "Plan Studio"],
  ["/creators", "◎", "Creators"],
  ["/trends", "↗", "Trends"],
  ["/reports", "▤", "Reports"],
  ["/data", "◈", "Model & Data"],
  ["/settings", "⚙", "Settings"],
] as const;

export default function WorkspaceSidebar() {
  const pathname = usePathname();
  return <aside className="workspace-rail" aria-label="Workspace navigation">
    <Link className="brand" href="/" aria-label="Spend It Right home"><span className="brand-mark">S</span><span>spend it right<span className="brand-period">.</span></span></Link>
    <div className="workspace-switch"><span className="workspace-avatar">D</span><span><b>Demo workspace</b><small>Creator HQ</small></span><span className="chevron">⌄</span></div>
    <div className="nav-label">YOUR STUDIO</div>
    <nav className="nav-list" aria-label="Main navigation">{items.map(([href, icon, label]) => {
      const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
      return <Link className={`nav-item${active ? " selected" : ""}`} href={href} key={href} aria-current={active ? "page" : undefined}><span className="nav-icon" aria-hidden="true">{icon}</span>{label}</Link>;
    })}</nav>
    <div className="rail-note"><span>✦</span><div><b>Make it move.</b><small>Your next big idea starts here.</small></div></div>
    <div className="sidebar-bottom"><div className="avatar">AN</div><span><b>Anshu Nigam</b><small>Workspace admin</small></span><span className="more" aria-hidden="true">···</span></div>
  </aside>;
}
