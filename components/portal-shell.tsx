"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, Search, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { navByRole, roleLabels } from "@/lib/constants";
import type { Role } from "@/lib/model-types";
import { cn, initials } from "@/lib/utils";

type PortalShellProps = {
  role: Role;
  user: {
    name: string;
    email: string;
    company?: { name: string } | null;
    ownedCompany?: { name: string } | null;
  };
  title: string;
  children: ReactNode;
};

export function PortalShell({ role, user, title, children }: PortalShellProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const nav = navByRole[role];
  const org = user.ownedCompany?.name ?? user.company?.name ?? roleLabels[role];

  const sidebar = (
    <aside className="flex h-full w-72 flex-col bg-ink text-white">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className="flex size-11 items-center justify-center rounded-xl bg-brand-500 text-lg font-black">N</div>
        <div>
          <p className="text-base font-black">NamiConnect</p>
          <p className="text-xs text-white/60">{org}</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {nav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-white/72 transition hover:bg-white/10 hover:text-white",
                active && "bg-white text-ink hover:bg-white hover:text-ink"
              )}
              href={item.href}
              key={item.href}
              onClick={() => setOpen(false)}
            >
              <Icon className="size-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/8 p-3">
          <div className="flex size-10 items-center justify-center rounded-full bg-coral text-sm font-black text-white">
            {initials(user.name)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="truncate text-xs text-white/60">{user.email}</p>
          </div>
        </div>
        <form action="/logout" className="mt-3" method="post">
          <button className="min-h-11 w-full rounded-lg bg-white/10 text-sm font-bold text-white transition hover:bg-white/15">
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-ink">
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block">{sidebar}</div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-ink/50"
            onClick={() => setOpen(false)}
            type="button"
          />
          <div className="absolute inset-y-0 left-0">{sidebar}</div>
        </div>
      ) : null}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex min-h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:px-8">
          <button
            aria-label="Open navigation"
            className="flex size-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden"
            onClick={() => setOpen(true)}
            type="button"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase text-brand-700">{roleLabels[role]}</p>
            <h1 className="truncate text-lg font-black text-ink sm:text-xl">{title}</h1>
          </div>
          <Link
            aria-label="Search opportunities"
            className="hidden size-11 items-center justify-center rounded-lg border border-slate-200 text-slate-600 sm:flex"
            href="/opportunities"
          >
            <Search className="size-5" />
          </Link>
          <Link
            aria-label="Notifications"
            className="flex size-11 items-center justify-center rounded-lg border border-slate-200 text-slate-600"
            href={role === "JOB_SEEKER" ? "/seeker/notifications" : role === "EMPLOYER" ? "/employer/messages" : "/admin/audit-logs"}
          >
            <Bell className="size-5" />
          </Link>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
