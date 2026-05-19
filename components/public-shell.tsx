import Link from "next/link";
import type { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth";
import { ButtonLink } from "@/components/ui";
import { roleHomes } from "@/lib/constants";
import { asRole } from "@/lib/model-types";

export async function PublicShell({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link className="flex items-center gap-3" href="/opportunities">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-600 text-lg font-black text-white">
              N
            </span>
            <span className="text-lg font-black text-ink">NamiConnect</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 sm:block" href="/opportunities">
              Opportunities
            </Link>
            {user ? (
              <ButtonLink href={roleHomes[asRole(user.role)]} variant="primary">
                Dashboard
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/login" variant="secondary">
                  Log in
                </ButtonLink>
                <ButtonLink href="/signup" variant="primary">
                  Sign up
                </ButtonLink>
              </>
            )}
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
