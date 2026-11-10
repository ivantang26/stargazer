"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { StarMark } from "./star-mark";

export interface SidebarLabels {
  dashboard: string;
  ask: string;
  documents: string;
  team: string;
  usage: string;
  billing: string;
  settings: string;
  admin: string;
  backToSite: string;
  signOut: string;
  workspaceLabel: string;
  menu: string;
  role: string;
}

export default function AppSidebar({
  labels,
  orgName,
  isStaff,
}: {
  labels: SidebarLabels;
  orgName: string;
  isStaff: boolean;
}) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const links: Array<[string, string]> = [
    ["/app", labels.dashboard],
    ["/app/ask", labels.ask],
    ["/app/documents", labels.documents],
    ["/app/team", labels.team],
    ["/app/usage", labels.usage],
    ["/app/billing", labels.billing],
    ["/app/settings", labels.settings],
  ];
  if (isStaff) links.push(["/app/admin", labels.admin]);

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/en");
    router.refresh();
  }

  return (
    <aside className="app-sidebar">
      <div className="app-sidebar__mast">
        <Link href="/app" className="app-brand" onClick={() => setOpen(false)}>
          <StarMark className="h-7 w-7 text-accent-600" />
          <span>Stargazer</span>
        </Link>
        <button
          type="button"
          className="btn-ghost lg:hidden"
          aria-expanded={open}
          aria-controls="workspace-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {labels.menu}
        </button>
        <div className="app-workspace">
          <p className="app-meta">{labels.workspaceLabel}</p>
          <p className="app-workspace__name" title={orgName}>{orgName}</p>
          <p className="app-meta mt-1">{labels.role}</p>
        </div>
      </div>
      <div id="workspace-navigation" className={`app-sidebar__drawer ${open ? "is-open" : ""}`}>
        <nav className="app-nav" aria-label="Workspace">
          {links.map(([href, label]) => {
            const active = href === "/app" ? pathname === "/app" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className="app-nav__link"
                onClick={() => setOpen(false)}
              >
                <span className="app-nav__marker" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="app-sidebar__footer">
          <Link href="/en" className="app-nav__link" onClick={() => setOpen(false)}>
            <span className="app-nav__marker" aria-hidden="true" />
            {labels.backToSite}
          </Link>
          <button type="button" onClick={() => void signOut()} className="app-nav__link">
            <span className="app-nav__marker" aria-hidden="true" />
            {labels.signOut}
          </button>
        </div>
      </div>
    </aside>
  );
}
