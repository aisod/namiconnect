import Link from "next/link";
import { notFound } from "next/navigation";
import { applyToOpportunityAction, toggleSaveOpportunityAction } from "@/app/actions";
import { PublicShell } from "@/components/public-shell";
import {
  ButtonLink,
  FormField,
  OpportunityMeta,
  OpportunityTypeBadge,
  SubmitButton,
  TextAreaField
} from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export default async function OpportunityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const routeParams = await params;
  const user = await getCurrentUser();
  const opportunity = await prisma.opportunity.findFirst({
    where: {
      OR: [{ slug: routeParams.id }, { id: routeParams.id }],
      status: "PUBLISHED"
    },
    include: {
      company: true,
      applications: { where: { userId: user?.role === "JOB_SEEKER" ? user.id : "__anonymous__" } },
      savedBy: { where: { userId: user?.role === "JOB_SEEKER" ? user.id : "__anonymous__" } }
    }
  });

  if (!opportunity) notFound();

  const applied = opportunity.applications.length > 0;
  const saved = opportunity.savedBy.length > 0;

  return (
    <PublicShell>
      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-8">
        <section className="rounded-2xl bg-white p-5 shadow-soft ring-1 ring-slate-200 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <OpportunityTypeBadge type={opportunity.type} />
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
              {opportunity.remoteMode}
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-black text-ink sm:text-5xl">{opportunity.title}</h1>
          <div className="mt-4">
            <OpportunityMeta company={opportunity.company.name} deadline={opportunity.deadline} location={opportunity.location} />
          </div>
          <p className="mt-6 text-lg leading-8 text-slate-700">{opportunity.summary}</p>
          <div className="mt-8 grid gap-6">
            <ContentBlock title="About this opportunity">{opportunity.description}</ContentBlock>
            <ContentBlock title="Who should apply">{opportunity.requirements}</ContentBlock>
            <ContentBlock title="Benefits">{opportunity.perks}</ContentBlock>
          </div>
        </section>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-2xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
            <h2 className="text-xl font-black text-ink">Apply or enroll</h2>
            <dl className="mt-4 grid gap-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Deadline</dt>
                <dd className="font-bold text-ink">{formatDate(opportunity.deadline)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Start</dt>
                <dd className="font-bold text-ink">{formatDate(opportunity.startDate)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Capacity</dt>
                <dd className="font-bold text-ink">{opportunity.capacity ?? "Open"}</dd>
              </div>
            </dl>

            {user?.role === "JOB_SEEKER" ? (
              applied ? (
                <div className="mt-5 rounded-xl bg-brand-50 p-4 text-sm font-semibold text-brand-700">
                  You already applied. Track it from your applications dashboard.
                </div>
              ) : (
                <form action={applyToOpportunityAction} className="mt-5 grid gap-4">
                  <input name="opportunityId" type="hidden" value={opportunity.id} />
                  <TextAreaField
                    label="Motivation note"
                    name="coverNote"
                    placeholder="Share why this opportunity fits your goals."
                    rows={5}
                  />
                  <FormField label="Resume path" name="resumePath" placeholder="data/uploads/my-resume.pdf" />
                  <SubmitButton>{opportunity.type === "JOB" ? "Apply now" : "Enroll / apply"}</SubmitButton>
                </form>
              )
            ) : (
              <div className="mt-5 grid gap-3">
                <ButtonLink href="/login">Log in to apply</ButtonLink>
                <p className="text-xs text-slate-500">Job seeker accounts can apply, enroll, save, and message companies.</p>
              </div>
            )}

            {user?.role === "JOB_SEEKER" ? (
              <form action={toggleSaveOpportunityAction} className="mt-3">
                <input name="opportunityId" type="hidden" value={opportunity.id} />
                <SubmitButton className="w-full" variant="secondary">
                  {saved ? "Remove from saved" : "Save opportunity"}
                </SubmitButton>
              </form>
            ) : null}
          </section>
          <Link className="mt-4 inline-flex text-sm font-bold text-brand-700" href="/opportunities">
            Back to all opportunities
          </Link>
        </aside>
      </main>
    </PublicShell>
  );
}

function ContentBlock({ title, children }: { title: string; children: string }) {
  return (
    <section>
      <h2 className="text-xl font-black text-ink">{title}</h2>
      <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-600">{children}</p>
    </section>
  );
}
