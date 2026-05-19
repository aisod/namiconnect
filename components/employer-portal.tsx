import Link from "next/link";
import type { Prisma } from "@prisma/client";
import {
  createOpportunityAction,
  scheduleSessionAction,
  sendMessageAction,
  updateApplicationStatusAction,
  updateCompanyAction,
  updateOpportunityStatusAction,
  updateProfileAction
} from "@/app/actions";
import {
  ApplicationStatusBadge,
  Avatar,
  ButtonLink,
  EmptyState,
  FormField,
  MetricCard,
  OpportunityStatusBadge,
  OpportunityTypeBadge,
  SelectField,
  SubmitButton,
  TextAreaField
} from "@/components/ui";
import { applicationStatusLabels, opportunityStatusLabels, opportunityTypeLabels } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { asApplicationStatus, asOpportunityStatus, asOpportunityType, opportunityStatuses } from "@/lib/model-types";
import { formatDate, formatDateTime, moneylessMetric } from "@/lib/utils";

type PortalUser = Prisma.UserGetPayload<{
  include: { profile: true; company: true; ownedCompany: true };
}>;

export const employerPageTitles: Record<string, string> = {
  dashboard: "Employer Dashboard",
  opportunities: "Opportunities",
  applicants: "Applicants",
  company: "Company Profile",
  interviews: "Interviews and Sessions",
  messages: "Messages",
  analytics: "Analytics",
  settings: "Settings"
};

export async function renderEmployerPage(page: string, user: PortalUser) {
  const company = user.ownedCompany ?? user.company;
  if (!company) return <MissingCompany />;

  switch (page) {
    case "opportunities":
      return <OpportunitiesPage companyId={company.id} />;
    case "applicants":
      return <ApplicantsPage companyId={company.id} />;
    case "company":
      return <CompanyPage companyId={company.id} />;
    case "interviews":
      return <SessionsPage companyId={company.id} />;
    case "messages":
      return <MessagesPage companyId={company.id} user={user} />;
    case "analytics":
      return <AnalyticsPage companyId={company.id} />;
    case "settings":
      return <SettingsPage user={user} />;
    default:
      return <DashboardPage companyId={company.id} />;
  }
}

async function DashboardPage({ companyId }: { companyId: string }) {
  const [opportunityCount, applicantCount, acceptedCount, sessions, opportunities] = await Promise.all([
    prisma.opportunity.count({ where: { companyId } }),
    prisma.application.count({ where: { opportunity: { companyId } } }),
    prisma.application.count({ where: { opportunity: { companyId }, status: "ACCEPTED" } }),
    prisma.sessionEvent.findMany({
      where: { companyId, status: "SCHEDULED" },
      include: { applicant: true, opportunity: true },
      orderBy: { scheduledAt: "asc" },
      take: 4
    }),
    prisma.opportunity.findMany({
      where: { companyId },
      include: { applications: true },
      orderBy: { updatedAt: "desc" },
      take: 4
    })
  ]);

  return (
    <div className="grid gap-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Opportunities" value={opportunityCount}>
          Published, draft, paused, and closed
        </MetricCard>
        <MetricCard accent="gold" label="Applicants" value={applicantCount}>
          Across all opportunity types
        </MetricCard>
        <MetricCard accent="coral" label="Accepted" value={acceptedCount}>
          Confirmed candidates or participants
        </MetricCard>
        <MetricCard accent="violet" label="Sessions" value={sessions.length}>
          Upcoming interviews and sessions
        </MetricCard>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-ink">Recent opportunities</h2>
              <p className="text-sm text-slate-500">Monitor activity and publishing status.</p>
            </div>
            <ButtonLink href="/employer/opportunities" variant="secondary">
              Manage
            </ButtonLink>
          </div>
          <div className="mt-4 grid gap-3">
            {opportunities.map((opportunity) => (
              <OpportunityAdminCard key={opportunity.id} opportunity={opportunity} />
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
          <h2 className="text-xl font-black text-ink">Upcoming sessions</h2>
          <div className="mt-4 grid gap-3">
            {sessions.length ? (
              sessions.map((session) => (
                <div className="rounded-xl bg-slate-50 p-4" key={session.id}>
                  <p className="font-bold text-ink">{session.title}</p>
                  <p className="text-sm text-slate-500">{session.applicant.name}</p>
                  <p className="mt-2 text-sm font-semibold text-brand-700">{formatDateTime(session.scheduledAt)}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No upcoming sessions.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

async function OpportunitiesPage({ companyId }: { companyId: string }) {
  const opportunities = await prisma.opportunity.findMany({
    where: { companyId },
    include: { applications: true },
    orderBy: { updatedAt: "desc" }
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
      <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
        <h2 className="text-xl font-black text-ink">Manage opportunities</h2>
        <div className="mt-4 grid gap-3">
          {opportunities.length ? (
            opportunities.map((opportunity) => <OpportunityAdminCard key={opportunity.id} opportunity={opportunity} />)
          ) : (
            <EmptyState body="Create your first job, training, hackathon, scholarship, internship, or event." title="No opportunities yet" />
          )}
        </div>
      </section>
      <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200 xl:sticky xl:top-24 xl:self-start">
        <h2 className="text-xl font-black text-ink">Create opportunity</h2>
        <form action={createOpportunityAction} className="mt-4 grid gap-4">
          <FormField label="Title" name="title" required />
          <SelectField defaultValue="JOB" label="Type" name="type">
            {Object.entries(opportunityTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
          <SelectField defaultValue="PUBLISHED" label="Status" name="status">
            <option value="PUBLISHED">Publish now</option>
            <option value="DRAFT">Save draft</option>
          </SelectField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Location" name="location" required />
            <FormField defaultValue="Hybrid" label="Remote mode" name="remoteMode" required />
          </div>
          <TextAreaField label="Summary" name="summary" required rows={3} />
          <TextAreaField label="Description" name="description" required rows={5} />
          <TextAreaField label="Requirements" name="requirements" required rows={4} />
          <TextAreaField label="Benefits" name="perks" required rows={3} />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Deadline" name="deadline" type="date" />
            <FormField label="Capacity" name="capacity" type="number" />
            <FormField label="Start date" name="startDate" type="date" />
            <FormField label="End date" name="endDate" type="date" />
          </div>
          <SubmitButton>Create opportunity</SubmitButton>
        </form>
      </section>
    </div>
  );
}

async function ApplicantsPage({ companyId }: { companyId: string }) {
  const applications = await prisma.application.findMany({
    where: { opportunity: { companyId } },
    include: { user: { include: { profile: true } }, opportunity: true },
    orderBy: { updatedAt: "desc" }
  });

  return (
    <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
      <h2 className="text-xl font-black text-ink">Applicant pipeline</h2>
      <div className="mt-4 grid gap-4">
        {applications.length ? (
          applications.map((application) => (
            <article className="rounded-xl bg-slate-50 p-4" key={application.id}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex gap-3">
                  <Avatar name={application.user.name} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <ApplicationStatusBadge status={application.status} />
                      <OpportunityTypeBadge type={application.opportunity.type} />
                    </div>
                    <h3 className="mt-2 text-lg font-black text-ink">{application.user.name}</h3>
                    <p className="text-sm text-slate-500">{application.user.profile?.headline}</p>
                    <p className="mt-2 text-sm font-semibold text-brand-700">{application.opportunity.title}</p>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{application.coverNote}</p>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:w-72 lg:grid-cols-1">
                  <form action={updateApplicationStatusAction} className="grid gap-2">
                    <input name="applicationId" type="hidden" value={application.id} />
                    <select className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm" defaultValue={application.status} name="status">
                      {Object.entries(applicationStatusLabels).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <SubmitButton variant="secondary">Update status</SubmitButton>
                  </form>
                  <form action={sendMessageAction} className="grid gap-2">
                    <input name="recipientId" type="hidden" value={application.userId} />
                    <input name="opportunityId" type="hidden" value={application.opportunityId} />
                    <input name="body" type="hidden" value={`Thanks for applying to ${application.opportunity.title}. We will keep you updated from NamiConnect.`} />
                    <SubmitButton variant="secondary">Send update</SubmitButton>
                  </form>
                </div>
              </div>
            </article>
          ))
        ) : (
          <EmptyState body="Applications will arrive here when users apply or enroll." title="No applicants yet" />
        )}
      </div>
    </section>
  );
}

async function CompanyPage({ companyId }: { companyId: string }) {
  const company = await prisma.company.findUniqueOrThrow({ where: { id: companyId } });
  return (
    <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
      <h2 className="text-xl font-black text-ink">Company profile</h2>
      <form action={updateCompanyAction} className="mt-5 grid gap-4 md:grid-cols-2">
        <FormField defaultValue={company.name} label="Company name" name="name" required />
        <FormField defaultValue={company.industry} label="Industry" name="industry" required />
        <FormField defaultValue={company.location} label="Location" name="location" required />
        <FormField defaultValue={company.website} label="Website" name="website" />
        <FormField defaultValue={company.logoColor} label="Brand color" name="logoColor" />
        <div className="md:col-span-2">
          <TextAreaField defaultValue={company.description} label="Description" name="description" required rows={5} />
        </div>
        <SubmitButton className="md:w-fit">Save company</SubmitButton>
      </form>
    </section>
  );
}

async function SessionsPage({ companyId }: { companyId: string }) {
  const [sessions, applications] = await Promise.all([
    prisma.sessionEvent.findMany({
      where: { companyId },
      include: { applicant: true, opportunity: true },
      orderBy: { scheduledAt: "asc" }
    }),
    prisma.application.findMany({
      where: { opportunity: { companyId }, status: { in: ["SUBMITTED", "SHORTLISTED", "WAITLISTED", "ACCEPTED"] } },
      include: { user: true, opportunity: true },
      orderBy: { updatedAt: "desc" }
    })
  ]);

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
        <h2 className="text-xl font-black text-ink">Scheduled interviews and sessions</h2>
        <div className="mt-4 grid gap-3">
          {sessions.length ? (
            sessions.map((session) => (
              <div className="rounded-xl bg-slate-50 p-4" key={session.id}>
                <p className="font-black text-ink">{session.title}</p>
                <p className="text-sm text-slate-500">{session.applicant.name} · {session.opportunity?.title}</p>
                <p className="mt-2 text-sm font-semibold text-brand-700">{formatDateTime(session.scheduledAt)}</p>
                <p className="mt-2 text-sm text-slate-600">{session.location}</p>
              </div>
            ))
          ) : (
            <EmptyState body="Schedule interviews for jobs or onboarding sessions for trainings and hackathons." title="No sessions scheduled" />
          )}
        </div>
      </section>
      <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200 xl:sticky xl:top-24 xl:self-start">
        <h2 className="text-xl font-black text-ink">Schedule new session</h2>
        {applications.length ? (
          <form action={scheduleSessionAction} className="mt-4 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              Applicant
              <select className="min-h-11 rounded-lg border border-slate-200 px-3" name="applicationId">
                {applications.map((application) => (
                  <option key={application.id} value={application.id}>
                    {application.user.name} · {application.opportunity.title}
                  </option>
                ))}
              </select>
            </label>
            <FormField label="Title" name="title" placeholder="Interview or orientation session" required />
            <FormField label="Date and time" name="scheduledAt" required type="datetime-local" />
            <FormField defaultValue="Google Meet" label="Location" name="location" required />
            <TextAreaField label="Notes" name="notes" rows={4} />
            <SubmitButton>Schedule</SubmitButton>
          </form>
        ) : (
          <p className="mt-4 text-sm text-slate-500">No active applicants are available to schedule.</p>
        )}
      </section>
    </div>
  );
}

async function MessagesPage({ companyId, user }: { companyId: string; user: PortalUser }) {
  const [messages, applicants] = await Promise.all([
    prisma.message.findMany({
      where: {
        OR: [
          { senderId: user.id },
          { recipientId: user.id },
          { opportunity: { companyId } }
        ]
      },
      include: { sender: true, recipient: true, opportunity: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.application.findMany({
      where: { opportunity: { companyId } },
      include: { user: true, opportunity: true },
      distinct: ["userId"]
    })
  ]);

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
        <h2 className="text-xl font-black text-ink">Messages</h2>
        <div className="mt-4 grid gap-3">
          {messages.length ? (
            messages.map((message) => (
              <div className="rounded-xl bg-slate-50 p-4" key={message.id}>
                <div className="flex items-center gap-3">
                  <Avatar name={message.sender.name} />
                  <div>
                    <p className="font-bold text-ink">{message.sender.name}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(message.createdAt)}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">{message.body}</p>
                {message.opportunity ? <p className="mt-2 text-xs font-bold text-brand-700">{message.opportunity.title}</p> : null}
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">No messages yet.</p>
          )}
        </div>
      </section>
      <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
        <h2 className="text-xl font-black text-ink">Message applicant</h2>
        {applicants.length ? (
          <form action={sendMessageAction} className="mt-4 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              Applicant
              <select className="min-h-11 rounded-lg border border-slate-200 px-3" name="recipientId">
                {applicants.map((application) => (
                  <option key={application.userId} value={application.userId}>
                    {application.user.name}
                  </option>
                ))}
              </select>
            </label>
            <TextAreaField label="Message" name="body" required rows={5} />
            <SubmitButton>Send message</SubmitButton>
          </form>
        ) : (
          <p className="mt-4 text-sm text-slate-500">Applicants will appear here after users apply.</p>
        )}
      </section>
    </div>
  );
}

async function AnalyticsPage({ companyId }: { companyId: string }) {
  const [byType, byStatus, applications] = await Promise.all([
    prisma.opportunity.groupBy({ by: ["type"], where: { companyId }, _count: true }),
    prisma.opportunity.groupBy({ by: ["status"], where: { companyId }, _count: true }),
    prisma.application.groupBy({ by: ["status"], where: { opportunity: { companyId } }, _count: true })
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <AnalyticsBlock title="By opportunity type" rows={byType.map((row) => [opportunityTypeLabels[asOpportunityType(row.type)], row._count])} />
      <AnalyticsBlock title="Publishing status" rows={byStatus.map((row) => [opportunityStatusLabels[asOpportunityStatus(row.status)], row._count])} />
      <AnalyticsBlock title="Applicant pipeline" rows={applications.map((row) => [applicationStatusLabels[asApplicationStatus(row.status)], row._count])} />
    </div>
  );
}

function SettingsPage({ user }: { user: PortalUser }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
      <h2 className="text-xl font-black text-ink">Employer account settings</h2>
      <form action={updateProfileAction} className="mt-5 grid gap-4 md:grid-cols-2">
        <FormField defaultValue={user.profile?.headline} label="Headline" name="headline" required />
        <FormField defaultValue={user.profile?.location} label="Location" name="location" required />
        <FormField defaultValue={user.profile?.phone} label="Phone" name="phone" />
        <FormField defaultValue={user.profile?.resumePath} label="Reference file path" name="resumePath" />
        <div className="md:col-span-2">
          <TextAreaField defaultValue={user.profile?.skills} label="Skills" name="skills" required rows={3} />
        </div>
        <div className="md:col-span-2">
          <TextAreaField defaultValue={user.profile?.bio} label="Bio" name="bio" required rows={5} />
        </div>
        <SubmitButton className="md:w-fit">Save settings</SubmitButton>
      </form>
    </section>
  );
}

function OpportunityAdminCard({
  opportunity
}: {
  opportunity: Prisma.OpportunityGetPayload<{ include: { applications: true } }>;
}) {
  return (
    <article className="rounded-xl bg-slate-50 p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap gap-2">
            <OpportunityTypeBadge type={opportunity.type} />
            <OpportunityStatusBadge status={opportunity.status} />
          </div>
          <Link href={`/opportunities/${opportunity.slug}`}>
            <h3 className="mt-2 text-lg font-black text-ink hover:text-brand-700">{opportunity.title}</h3>
          </Link>
          <p className="mt-1 text-sm text-slate-500">
            {opportunity.location} · Deadline {formatDate(opportunity.deadline)}
          </p>
          <p className="mt-2 text-sm font-semibold text-brand-700">
            {moneylessMetric(opportunity.applications.length)} applicants
          </p>
        </div>
        <form action={updateOpportunityStatusAction} className="grid min-w-44 gap-2">
          <input name="opportunityId" type="hidden" value={opportunity.id} />
          <select className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm" defaultValue={opportunity.status} name="status">
            {opportunityStatuses.map((status) => (
              <option key={status} value={status}>
                {opportunityStatusLabels[status]}
              </option>
            ))}
          </select>
          <SubmitButton variant="secondary">Update</SubmitButton>
        </form>
      </div>
    </article>
  );
}

function AnalyticsBlock({ title, rows }: { title: string; rows: Array<[string, number]> }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
      <h2 className="text-xl font-black text-ink">{title}</h2>
      <div className="mt-4 grid gap-3">
        {rows.length ? (
          rows.map(([label, count]) => (
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4" key={label}>
              <span className="text-sm font-bold text-slate-600">{label}</span>
              <span className="text-lg font-black text-ink">{count}</span>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-500">No data yet.</p>
        )}
      </div>
    </section>
  );
}

function MissingCompany() {
  return (
    <EmptyState
      body="This employer account does not have a company profile. Create a new employer account or seed the database again."
      title="Company profile missing"
    />
  );
}
