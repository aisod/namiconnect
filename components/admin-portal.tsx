import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { updateOpportunityStatusAction, updateUserStatusAction } from "@/app/actions";
import {
  Avatar,
  EmptyState,
  MetricCard,
  OpportunityStatusBadge,
  OpportunityTypeBadge,
  SubmitButton
} from "@/components/ui";
import {
  applicationStatusLabels,
  opportunityStatusLabels,
  opportunityTypeLabels,
  roleLabels
} from "@/lib/constants";
import { prisma } from "@/lib/db";
import {
  asApplicationStatus,
  asOpportunityStatus,
  asOpportunityType,
  asRole,
  opportunityStatuses,
  userStatuses
} from "@/lib/model-types";
import { formatDate, formatDateTime, moneylessMetric } from "@/lib/utils";

type PortalUser = Prisma.UserGetPayload<{
  include: { profile: true; company: true; ownedCompany: true };
}>;

export const adminPageTitles: Record<string, string> = {
  overview: "Admin Overview",
  users: "Users",
  opportunities: "Opportunities",
  companies: "Companies",
  reports: "Reports",
  "audit-logs": "Audit Logs",
  settings: "Settings"
};

export async function renderAdminPage(page: string, user: PortalUser) {
  switch (page) {
    case "users":
      return <UsersPage />;
    case "opportunities":
      return <OpportunitiesPage />;
    case "companies":
      return <CompaniesPage />;
    case "reports":
      return <ReportsPage />;
    case "audit-logs":
      return <AuditLogsPage />;
    case "settings":
      return <SettingsPage user={user} />;
    default:
      return <OverviewPage />;
  }
}

async function OverviewPage() {
  const [users, companies, opportunities, applications, recentAudit] = await Promise.all([
    prisma.user.count(),
    prisma.company.count(),
    prisma.opportunity.count(),
    prisma.application.count(),
    prisma.auditEvent.findMany({ include: { actor: true }, orderBy: { createdAt: "desc" }, take: 5 })
  ]);

  return (
    <div className="grid gap-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Users" value={users}>
          Job seekers, employers, and admins
        </MetricCard>
        <MetricCard accent="gold" label="Companies" value={companies}>
          Opportunity creators
        </MetricCard>
        <MetricCard accent="coral" label="Opportunities" value={opportunities}>
          Jobs, trainings, events and more
        </MetricCard>
        <MetricCard accent="violet" label="Applications" value={applications}>
          Total user submissions
        </MetricCard>
      </section>
      <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
        <h2 className="text-xl font-black text-ink">Recent audit activity</h2>
        <AuditList events={recentAudit} />
      </section>
    </div>
  );
}

async function UsersPage() {
  const users = await prisma.user.findMany({
    include: { profile: true, company: true, ownedCompany: true, _count: { select: { applications: true } } },
    orderBy: { createdAt: "desc" }
  });

  return (
    <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
      <h2 className="text-xl font-black text-ink">Manage users</h2>
      <div className="mt-4 grid gap-3">
        {users.map((user) => (
          <article className="flex flex-col gap-4 rounded-xl bg-slate-50 p-4 lg:flex-row lg:items-center lg:justify-between" key={user.id}>
            <div className="flex gap-3">
              <Avatar color={user.ownedCompany?.logoColor ?? user.company?.logoColor ?? undefined} name={user.name} />
              <div>
                <p className="font-black text-ink">{user.name}</p>
                <p className="text-sm text-slate-500">{user.email}</p>
                <p className="mt-1 text-xs font-bold text-brand-700">
                  {roleLabels[asRole(user.role)]} · {user._count.applications} applications
                </p>
              </div>
            </div>
            <form action={updateUserStatusAction} className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <input name="userId" type="hidden" value={user.id} />
              <select className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm" defaultValue={user.status} name="status">
                {userStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status === "ACTIVE" ? "Active" : "Suspended"}
                  </option>
                ))}
              </select>
              <SubmitButton variant="secondary">Update</SubmitButton>
            </form>
          </article>
        ))}
      </div>
    </section>
  );
}

async function OpportunitiesPage() {
  const opportunities = await prisma.opportunity.findMany({
    include: { company: true, applications: true },
    orderBy: { updatedAt: "desc" }
  });

  return (
    <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
      <h2 className="text-xl font-black text-ink">Moderate opportunities</h2>
      <div className="mt-4 grid gap-3">
        {opportunities.length ? (
          opportunities.map((opportunity) => (
            <article className="rounded-xl bg-slate-50 p-4" key={opportunity.id}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <OpportunityTypeBadge type={opportunity.type} />
                    <OpportunityStatusBadge status={opportunity.status} />
                  </div>
                  <Link href={`/opportunities/${opportunity.slug}`}>
                    <h3 className="mt-2 text-lg font-black text-ink hover:text-brand-700">{opportunity.title}</h3>
                  </Link>
                  <p className="mt-1 text-sm text-slate-500">{opportunity.company.name} · {opportunity.location}</p>
                  <p className="mt-2 text-sm font-semibold text-brand-700">
                    {moneylessMetric(opportunity.applications.length)} applications · Deadline {formatDate(opportunity.deadline)}
                  </p>
                </div>
                <form action={updateOpportunityStatusAction} className="grid min-w-48 gap-2">
                  <input name="opportunityId" type="hidden" value={opportunity.id} />
                  <select className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm" defaultValue={opportunity.status} name="status">
                    {opportunityStatuses.map((status) => (
                      <option key={status} value={status}>
                        {opportunityStatusLabels[status]}
                      </option>
                    ))}
                  </select>
                  <SubmitButton variant="secondary">Moderate</SubmitButton>
                </form>
              </div>
            </article>
          ))
        ) : (
          <EmptyState body="Company-created opportunities will appear here." title="No opportunities" />
        )}
      </div>
    </section>
  );
}

async function CompaniesPage() {
  const companies = await prisma.company.findMany({
    include: {
      owner: true,
      _count: { select: { opportunities: true, members: true } }
    },
    orderBy: { name: "asc" }
  });

  return (
    <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
      <h2 className="text-xl font-black text-ink">Companies</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {companies.map((company) => (
          <article className="rounded-xl bg-slate-50 p-4" key={company.id}>
            <div className="flex items-start gap-3">
              <Avatar color={company.logoColor} name={company.name} />
              <div>
                <h3 className="font-black text-ink">{company.name}</h3>
                <p className="text-sm text-slate-500">{company.industry} · {company.location}</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">{company.description}</p>
                <p className="mt-3 text-xs font-bold text-brand-700">
                  {company._count.opportunities} opportunities · owner {company.owner.name}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

async function ReportsPage() {
  const [byType, byStatus, byApplicationStatus] = await Promise.all([
    prisma.opportunity.groupBy({ by: ["type"], _count: true }),
    prisma.opportunity.groupBy({ by: ["status"], _count: true }),
    prisma.application.groupBy({ by: ["status"], _count: true })
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <ReportBlock title="Opportunity types" rows={byType.map((row) => [opportunityTypeLabels[asOpportunityType(row.type)], row._count])} />
      <ReportBlock title="Opportunity status" rows={byStatus.map((row) => [opportunityStatusLabels[asOpportunityStatus(row.status)], row._count])} />
      <ReportBlock title="Application status" rows={byApplicationStatus.map((row) => [applicationStatusLabels[asApplicationStatus(row.status)], row._count])} />
    </div>
  );
}

async function AuditLogsPage() {
  const events = await prisma.auditEvent.findMany({
    include: { actor: true },
    orderBy: { createdAt: "desc" },
    take: 50
  });
  return (
    <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
      <h2 className="text-xl font-black text-ink">Audit logs</h2>
      <AuditList events={events} />
    </section>
  );
}

function SettingsPage({ user }: { user: PortalUser }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
        <h2 className="text-xl font-black text-ink">Admin account</h2>
        <dl className="mt-4 grid gap-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Name</dt>
            <dd className="font-bold text-ink">{user.name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Email</dt>
            <dd className="font-bold text-ink">{user.email}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Role</dt>
            <dd className="font-bold text-ink">Platform admin</dd>
          </div>
        </dl>
      </section>
      <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
        <h2 className="text-xl font-black text-ink">Platform policy</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Admins can suspend users and pause or close opportunities. External compliance and payment workflows are out of
          scope for the local MVP.
        </p>
      </section>
    </div>
  );
}

function ReportBlock({ title, rows }: { title: string; rows: Array<[string, number]> }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
      <h2 className="text-xl font-black text-ink">{title}</h2>
      <div className="mt-4 grid gap-3">
        {rows.map(([label, count]) => (
          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4" key={label}>
            <span className="text-sm font-bold text-slate-600">{label}</span>
            <span className="text-lg font-black text-ink">{count}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function AuditList({
  events
}: {
  events: Array<Prisma.AuditEventGetPayload<{ include: { actor: true } }>>;
}) {
  return (
    <div className="mt-4 grid gap-3">
      {events.length ? (
        events.map((event) => (
          <div className="rounded-xl bg-slate-50 p-4" key={event.id}>
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-black text-ink">{event.action}</p>
              <p className="text-xs font-bold text-slate-500">{formatDateTime(event.createdAt)}</p>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {event.entityType} · {event.actor?.name ?? "System"}
            </p>
            {event.metadata ? <p className="mt-2 text-xs text-slate-500">{event.metadata}</p> : null}
          </div>
        ))
      ) : (
        <p className="text-sm text-slate-500">No audit events yet.</p>
      )}
    </div>
  );
}
