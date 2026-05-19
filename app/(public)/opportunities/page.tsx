import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Search, SlidersHorizontal } from "lucide-react";
import { toggleSaveOpportunityAction } from "@/app/actions";
import { PublicShell } from "@/components/public-shell";
import { ButtonLink, EmptyState, OpportunityMeta, OpportunityTypeBadge, SubmitButton } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { opportunityTypeLabels, publicOpportunityTabs } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { asOpportunityType, type OpportunityType } from "@/lib/model-types";
import { cn } from "@/lib/utils";

export default async function OpportunitiesPage({
  searchParams
}: {
  searchParams: Promise<{ type?: string; q?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const activeType = publicOpportunityTabs.includes(params.type as never)
    ? params.type ?? "ALL"
    : "ALL";
  const q = params.q?.trim() ?? "";
  const where: Prisma.OpportunityWhereInput = {
    status: "PUBLISHED",
    ...(activeType !== "ALL" ? { type: activeType as OpportunityType } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { summary: { contains: q } },
            { company: { name: { contains: q } } }
          ]
        }
      : {})
  };

  const opportunities = await prisma.opportunity.findMany({
    where,
    include: {
      company: true,
      savedBy: { where: { userId: user?.role === "JOB_SEEKER" ? user.id : "__anonymous__" } },
      applications: { where: { userId: user?.role === "JOB_SEEKER" ? user.id : "__anonymous__" } }
    },
    orderBy: [{ deadline: "asc" }, { createdAt: "desc" }]
  });

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <section className="rounded-2xl bg-ink p-5 text-white shadow-soft sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-end">
            <div>
              <p className="mb-3 inline-flex rounded-full bg-white/10 px-3 py-1 text-sm font-bold text-brand-100">
                Opportunity platform
              </p>
              <h1 className="max-w-3xl text-3xl font-black sm:text-5xl">
                Discover jobs, hackathons, trainings, scholarships, internships, and events.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-white/72 sm:text-base">
                Apply, save, and track opportunities from one mobile-friendly NamiConnect workspace.
              </p>
            </div>
            <form className="rounded-xl bg-white p-3 shadow-lg" role="search">
              <label className="flex min-h-12 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-500">
                <Search className="size-5" />
                <input
                  className="w-full border-0 p-0 text-sm text-ink outline-none focus:ring-0"
                  defaultValue={q}
                  name="q"
                  placeholder="Search title, company, skill"
                />
              </label>
              {activeType !== "ALL" ? <input name="type" type="hidden" value={activeType} /> : null}
            </form>
          </div>
        </section>

        <section className="mt-6">
          <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-2">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 ring-1 ring-slate-200">
              <SlidersHorizontal className="size-5" />
            </span>
            {publicOpportunityTabs.map((type) => {
              const href = type === "ALL" ? `/opportunities${q ? `?q=${encodeURIComponent(q)}` : ""}` : `/opportunities?type=${type}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
              const active = activeType === type;
              return (
                <Link
                  className={cn(
                    "whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ring-1 transition",
                    active
                      ? "bg-brand-600 text-white ring-brand-600"
                      : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50"
                  )}
                  href={href}
                  key={type}
                >
                  {type === "ALL" ? "All" : opportunityTypeLabels[asOpportunityType(type)]}
                </Link>
              );
            })}
          </div>

          {opportunities.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {opportunities.map((opportunity) => {
                const saved = opportunity.savedBy.length > 0;
                const applied = opportunity.applications.length > 0;
                return (
                  <article className="flex min-h-72 flex-col rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200" key={opportunity.id}>
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <OpportunityTypeBadge type={opportunity.type} />
                      {applied ? <span className="text-xs font-bold text-brand-700">Applied</span> : null}
                    </div>
                    <Link href={`/opportunities/${opportunity.slug}`}>
                      <h2 className="text-xl font-black text-ink hover:text-brand-700">{opportunity.title}</h2>
                    </Link>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{opportunity.summary}</p>
                    <div className="mt-4">
                      <OpportunityMeta company={opportunity.company.name} deadline={opportunity.deadline} location={opportunity.location} />
                    </div>
                    <div className="mt-auto flex flex-wrap gap-2 pt-5">
                      <ButtonLink href={`/opportunities/${opportunity.slug}`}>View details</ButtonLink>
                      {user?.role === "JOB_SEEKER" ? (
                        <form action={toggleSaveOpportunityAction}>
                          <input name="opportunityId" type="hidden" value={opportunity.id} />
                          <SubmitButton variant="secondary">{saved ? "Saved" : "Save"}</SubmitButton>
                        </form>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState
              action={<ButtonLink href="/opportunities">Clear filters</ButtonLink>}
              body="Try a different opportunity type or search term."
              title="No opportunities found"
            />
          )}
        </section>
      </main>
    </PublicShell>
  );
}
