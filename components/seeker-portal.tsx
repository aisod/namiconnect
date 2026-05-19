import Link from "next/link";
import type { Prisma } from "@prisma/client";
import {
  applyToOpportunityAction,
  markNotificationReadAction,
  sendMessageAction,
  toggleSaveOpportunityAction,
  updateProfileAction
} from "@/app/actions";
import {
  ApplicationStatusBadge,
  Avatar,
  ButtonLink,
  EmptyState,
  FormField,
  MetricCard,
  OpportunityMeta,
  OpportunityTypeBadge,
  SubmitButton,
  TextAreaField
} from "@/components/ui";
import { applicationStatusLabels, opportunityTypeLabels } from "@/lib/constants";
import { applicationStatuses } from "@/lib/model-types";
import { prisma } from "@/lib/db";
import { formatDate, formatDateTime, moneylessMetric } from "@/lib/utils";

type PortalUser = Prisma.UserGetPayload<{
  include: { profile: true; company: true; ownedCompany: true };
}>;

export const seekerPageTitles: Record<string, string> = {
  dashboard: "Dashboard",
  discover: "Discover",
  saved: "Saved Opportunities",
  applications: "Applications",
  messages: "Messages",
  notifications: "Notifications",
  profile: "Profile",
  settings: "Settings"
};

export async function renderSeekerPage(page: string, user: PortalUser) {
  switch (page) {
    case "discover":
      return <DiscoverPage user={user} />;
    case "saved":
      return <SavedPage user={user} />;
    case "applications":
      return <ApplicationsPage user={user} />;
    case "messages":
      return <MessagesPage user={user} />;
    case "notifications":
      return <NotificationsPage user={user} />;
    case "profile":
      return <ProfilePage user={user} />;
    case "settings":
      return <SettingsPage user={user} />;
    default:
      return <DashboardPage user={user} />;
  }
}

async function DashboardPage({ user }: { user: PortalUser }) {
  const [applications, saved, unread, upcoming, recommended] = await Promise.all([
    prisma.application.findMany({
      where: { userId: user.id },
      include: { opportunity: { include: { company: true } }, sessions: true },
      orderBy: { updatedAt: "desc" },
      take: 4
    }),
    prisma.savedOpportunity.count({ where: { userId: user.id } }),
    prisma.notification.count({ where: { userId: user.id, readAt: null } }),
    prisma.sessionEvent.findMany({
      where: { applicantId: user.id, status: "SCHEDULED" },
      include: { opportunity: true, company: true },
      orderBy: { scheduledAt: "asc" },
      take: 3
    }),
    prisma.opportunity.findMany({
      where: {
        status: "PUBLISHED",
        applications: { none: { userId: user.id } }
      },
      include: {
        company: true,
        savedBy: { where: { userId: user.id } },
        applications: { where: { userId: user.id } }
      },
      orderBy: [{ deadline: "asc" }],
      take: 3
    })
  ]);

  return (
    <div className="grid gap-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Applications" value={applications.length}>
          {applications.filter((item) => item.status === "ACCEPTED").length} accepted
        </MetricCard>
        <MetricCard accent="gold" label="Saved" value={saved}>
          Opportunities you are watching
        </MetricCard>
        <MetricCard accent="coral" label="Unread" value={unread}>
          Notifications waiting
        </MetricCard>
        <MetricCard accent="violet" label="Sessions" value={upcoming.length}>
          Upcoming interviews or program sessions
        </MetricCard>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-ink">Recommended opportunities</h2>
              <p className="text-sm text-slate-500">Fresh jobs, trainings, hackathons, and programs.</p>
            </div>
            <ButtonLink href="/seeker/discover" variant="secondary">
              Browse
            </ButtonLink>
          </div>
          <OpportunityList opportunities={recommended} userId={user.id} />
        </div>
        <div className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
          <h2 className="text-xl font-black text-ink">Upcoming sessions</h2>
          <div className="mt-4 grid gap-3">
            {upcoming.length ? (
              upcoming.map((session) => (
                <div className="rounded-xl bg-slate-50 p-4" key={session.id}>
                  <p className="font-bold text-ink">{session.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{session.company.name}</p>
                  <p className="mt-2 text-sm font-semibold text-brand-700">{formatDateTime(session.scheduledAt)}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No sessions scheduled yet.</p>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
        <h2 className="text-xl font-black text-ink">Recent applications</h2>
        <div className="mt-4 grid gap-3">
          {applications.length ? (
            applications.map((application) => <ApplicationRow application={application} key={application.id} />)
          ) : (
            <EmptyState
              action={<ButtonLink href="/seeker/discover">Find opportunities</ButtonLink>}
              body="Apply to a job, training, hackathon, scholarship, event, or internship to start tracking it here."
              title="No applications yet"
            />
          )}
        </div>
      </section>
    </div>
  );
}

async function DiscoverPage({ user }: { user: PortalUser }) {
  const opportunities = await prisma.opportunity.findMany({
    where: { status: "PUBLISHED" },
    include: {
      company: true,
      savedBy: { where: { userId: user.id } },
      applications: { where: { userId: user.id } }
    },
    orderBy: [{ deadline: "asc" }, { createdAt: "desc" }]
  });

  return (
    <div className="grid gap-5">
      <section className="rounded-xl bg-white p-4 shadow-soft ring-1 ring-slate-200">
        <div className="mb-4 flex flex-wrap gap-2">
          {Object.entries(opportunityTypeLabels).map(([type, label]) => (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600" key={type}>
              {label}
            </span>
          ))}
        </div>
        <OpportunityList opportunities={opportunities} userId={user.id} />
      </section>
    </div>
  );
}

async function SavedPage({ user }: { user: PortalUser }) {
  const saved = await prisma.savedOpportunity.findMany({
    where: { userId: user.id },
    include: { opportunity: { include: { company: true, savedBy: { where: { userId: user.id } }, applications: { where: { userId: user.id } } } } },
    orderBy: { createdAt: "desc" }
  });
  const opportunities = saved.map((item) => item.opportunity);

  return opportunities.length ? (
    <OpportunityList opportunities={opportunities} userId={user.id} />
  ) : (
    <EmptyState
      action={<ButtonLink href="/seeker/discover">Discover opportunities</ButtonLink>}
      body="Saved jobs, hackathons, trainings, and events will appear here."
      title="No saved opportunities yet"
    />
  );
}

async function ApplicationsPage({ user }: { user: PortalUser }) {
  const applications = await prisma.application.findMany({
    where: { userId: user.id },
    include: { opportunity: { include: { company: true } }, sessions: { orderBy: { scheduledAt: "asc" } } },
    orderBy: { updatedAt: "desc" }
  });

  if (!applications.length) {
    return (
      <EmptyState
        action={<ButtonLink href="/seeker/discover">Apply now</ButtonLink>}
        body="Your application pipeline will show submitted, shortlisted, waitlisted, accepted, rejected, and withdrawn statuses."
        title="No applications yet"
      />
    );
  }

  return (
    <div className="grid gap-4">
      {applicationStatuses.map((status) => {
        const group = applications.filter((application) => application.status === status);
        if (!group.length) return null;
        return (
          <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200" key={status}>
            <h2 className="mb-4 text-lg font-black text-ink">{applicationStatusLabels[status]}</h2>
            <div className="grid gap-3">
              {group.map((application) => (
                <ApplicationRow application={application} key={application.id} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

async function MessagesPage({ user }: { user: PortalUser }) {
  const [messages, applications] = await Promise.all([
    prisma.message.findMany({
      where: { OR: [{ senderId: user.id }, { recipientId: user.id }] },
      include: { sender: true, recipient: true, opportunity: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.application.findMany({
      where: { userId: user.id },
      include: { opportunity: { include: { company: { include: { owner: true } } } } }
    })
  ]);
  const contacts = applications.map((application) => application.opportunity.company.owner);

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
        <h2 className="text-xl font-black text-ink">Conversation history</h2>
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
        <h2 className="text-xl font-black text-ink">Send a message</h2>
        {contacts.length ? (
          <form action={sendMessageAction} className="mt-4 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              Company contact
              <select className="min-h-11 rounded-lg border border-slate-200 px-3" name="recipientId">
                {contacts.map((contact) => (
                  <option key={contact.id} value={contact.id}>
                    {contact.name}
                  </option>
                ))}
              </select>
            </label>
            <TextAreaField label="Message" name="body" required rows={5} />
            <SubmitButton>Send message</SubmitButton>
          </form>
        ) : (
          <p className="mt-4 text-sm text-slate-500">Apply to an opportunity to start messaging a company.</p>
        )}
      </section>
    </div>
  );
}

async function NotificationsPage({ user }: { user: PortalUser }) {
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" }
  });

  return (
    <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
      <h2 className="text-xl font-black text-ink">Notification center</h2>
      <div className="mt-4 grid gap-3">
        {notifications.length ? (
          notifications.map((notification) => (
            <div className="flex flex-col gap-3 rounded-xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between" key={notification.id}>
              <div>
                <p className="font-bold text-ink">{notification.title}</p>
                <p className="mt-1 text-sm text-slate-600">{notification.body}</p>
                <p className="mt-2 text-xs text-slate-500">{formatDateTime(notification.createdAt)}</p>
              </div>
              {notification.readAt ? (
                <span className="text-xs font-bold text-slate-400">Read</span>
              ) : (
                <form action={markNotificationReadAction}>
                  <input name="notificationId" type="hidden" value={notification.id} />
                  <SubmitButton variant="secondary">Mark read</SubmitButton>
                </form>
              )}
            </div>
          ))
        ) : (
          <EmptyState body="Application and message updates will appear here." title="No notifications" />
        )}
      </div>
    </section>
  );
}

function ProfilePage({ user }: { user: PortalUser }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
      <h2 className="text-xl font-black text-ink">Profile and resume</h2>
      <form action={updateProfileAction} className="mt-5 grid gap-4 md:grid-cols-2">
        <FormField defaultValue={user.profile?.headline} label="Headline" name="headline" required />
        <FormField defaultValue={user.profile?.location} label="Location" name="location" required />
        <FormField defaultValue={user.profile?.phone} label="Phone" name="phone" />
        <FormField defaultValue={user.profile?.resumePath} label="Resume path" name="resumePath" />
        <div className="md:col-span-2">
          <TextAreaField defaultValue={user.profile?.skills} label="Skills" name="skills" required rows={3} />
        </div>
        <div className="md:col-span-2">
          <TextAreaField defaultValue={user.profile?.bio} label="Bio" name="bio" required rows={5} />
        </div>
        <SubmitButton className="md:w-fit">Save profile</SubmitButton>
      </form>
    </section>
  );
}

function SettingsPage({ user }: { user: PortalUser }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
        <h2 className="text-xl font-black text-ink">Account</h2>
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
            <dt className="text-slate-500">Status</dt>
            <dd className="font-bold text-ink">{user.status}</dd>
          </div>
        </dl>
      </section>
      <section className="rounded-xl bg-white p-5 shadow-soft ring-1 ring-slate-200">
        <h2 className="text-xl font-black text-ink">Local MVP notes</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Resume uploads are represented by local paths in <span className="font-semibold">data/uploads</span>. Email
          and calendar delivery stay in-app for this first build.
        </p>
      </section>
    </div>
  );
}

function OpportunityList({
  opportunities,
  userId
}: {
  opportunities: Array<
    Prisma.OpportunityGetPayload<{
      include: {
        company: true;
        savedBy: true;
        applications?: true;
      };
    }>
  >;
  userId: string;
}) {
  if (!opportunities.length) {
    return <EmptyState body="New opportunities will appear here as companies publish them." title="Nothing here yet" />;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {opportunities.map((opportunity) => {
        const saved = opportunity.savedBy?.some((item) => item.userId === userId);
        const applied = opportunity.applications?.some((item) => item.userId === userId);
        return (
          <article className="flex min-h-64 flex-col rounded-xl border border-slate-200 bg-white p-4" key={opportunity.id}>
            <div className="mb-3 flex items-start justify-between gap-3">
              <OpportunityTypeBadge type={opportunity.type} />
              {applied ? <span className="text-xs font-bold text-brand-700">Applied</span> : null}
            </div>
            <Link href={`/opportunities/${opportunity.slug}`}>
              <h3 className="text-lg font-black text-ink hover:text-brand-700">{opportunity.title}</h3>
            </Link>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{opportunity.summary}</p>
            <div className="mt-3">
              <OpportunityMeta company={opportunity.company.name} deadline={opportunity.deadline} location={opportunity.location} />
            </div>
            <div className="mt-auto flex flex-wrap gap-2 pt-4">
              <ButtonLink href={`/opportunities/${opportunity.slug}`} variant="secondary">
                Details
              </ButtonLink>
              <form action={toggleSaveOpportunityAction}>
                <input name="opportunityId" type="hidden" value={opportunity.id} />
                <SubmitButton variant="secondary">{saved ? "Saved" : "Save"}</SubmitButton>
              </form>
              {!applied ? (
                <form action={applyToOpportunityAction}>
                  <input name="opportunityId" type="hidden" value={opportunity.id} />
                  <input name="coverNote" type="hidden" value="Quick apply from the NamiConnect dashboard." />
                  <SubmitButton>{opportunity.type === "JOB" ? "Apply" : "Enroll"}</SubmitButton>
                </form>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function ApplicationRow({
  application
}: {
  application: Prisma.ApplicationGetPayload<{
    include: { opportunity: { include: { company: true } }; sessions?: true };
  }>;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-slate-50 p-4 md:flex-row md:items-center md:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <ApplicationStatusBadge status={application.status} />
          <OpportunityTypeBadge type={application.opportunity.type} />
        </div>
        <Link href={`/opportunities/${application.opportunity.slug}`}>
          <h3 className="mt-2 font-black text-ink hover:text-brand-700">{application.opportunity.title}</h3>
        </Link>
        <p className="mt-1 text-sm text-slate-500">
          {application.opportunity.company.name} · Applied {formatDate(application.createdAt)}
        </p>
      </div>
      <div className="text-sm font-bold text-slate-600">
        {application.sessions?.length ? `${moneylessMetric(application.sessions.length)} session scheduled` : "No session yet"}
      </div>
    </div>
  );
}
