"use server";

import { compare, hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSession, destroySession, getCurrentUser, getRoleHome, requireRole, requireUser } from "@/lib/auth";
import { demoPassword } from "@/lib/constants";
import { prisma } from "@/lib/db";
import {
  asApplicationStatus,
  asOpportunityStatus,
  asOpportunityType,
  asRole,
  type Role,
  type UserStatus
} from "@/lib/model-types";
import { slugify } from "@/lib/utils";

function field(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

function optionalDate(value: string) {
  return value ? new Date(value) : null;
}

function optionalNumber(value: string) {
  return value ? Number(value) : null;
}

async function audit(actorId: string | null, action: string, entityType: string, entityId: string, metadata = "") {
  await prisma.auditEvent.create({
    data: { actorId, action, entityType, entityId, metadata }
  });
}

export async function loginAction(formData: FormData) {
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password");
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await compare(password, user.passwordHash))) {
    redirect("/login?error=invalid");
  }

  if (user.status === "SUSPENDED") {
    redirect("/login?error=suspended");
  }

  await createSession(user.id);
  redirect(getRoleHome(asRole(user.role)));
}

export async function signupAction(formData: FormData) {
  const name = field(formData, "name");
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password") || demoPassword;
  const role = asRole(field(formData, "role") || "JOB_SEEKER");
  const companyName = field(formData, "companyName") || `${name}'s Company`;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) redirect("/signup?error=exists");

  const passwordHash = await hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: role === "EMPLOYER" ? "EMPLOYER" : "JOB_SEEKER",
      profile: {
        create: {
          headline: role === "EMPLOYER" ? "Employer account owner" : "Opportunity seeker",
          location: "Windhoek, Namibia",
          bio: "New to NamiConnect.",
          skills: role === "EMPLOYER" ? "Hiring, mentoring, program design" : "Communication, teamwork, learning"
        }
      }
    }
  });

  if (role === "EMPLOYER") {
    const company = await prisma.company.create({
      data: {
        ownerId: user.id,
        name: companyName,
        slug: `${slugify(companyName)}-${Date.now()}`,
        description: "A company creating opportunities on NamiConnect.",
        industry: "Technology",
        location: "Namibia",
        verified: false
      }
    });
    await prisma.user.update({ where: { id: user.id }, data: { companyId: company.id } });
  }

  await audit(user.id, "SIGN_UP", "User", user.id, user.role);
  await createSession(user.id);
  redirect(getRoleHome(asRole(user.role)));
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

export async function requestPasswordResetAction(formData: FormData) {
  const email = field(formData, "email").toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Password reset requested",
        body: "A local reset preview was generated. Use the demo reset form to set a new password.",
        category: "auth",
        link: "/reset-password"
      }
    });
  }
  redirect("/forgot-password?sent=1");
}

export async function resetPasswordAction(formData: FormData) {
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password");
  if (!password) redirect("/reset-password?error=missing");
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) redirect("/reset-password?error=missing");
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hash(password, 10) }
  });
  await audit(user.id, "PASSWORD_RESET", "User", user.id);
  redirect("/login?reset=1");
}

export async function createOpportunityAction(formData: FormData) {
  const user = await requireRole("EMPLOYER");
  const company = user.ownedCompany ?? user.company;
  if (!company) redirect("/employer/company?error=missing-company");

  const title = field(formData, "title");
  const type = asOpportunityType(field(formData, "type"));
  const status = asOpportunityStatus(field(formData, "status"));
  const slug = `${slugify(title)}-${Date.now().toString(36)}`;

  const opportunity = await prisma.opportunity.create({
    data: {
      title,
      slug,
      type,
      status,
      companyId: company.id,
      createdById: user.id,
      location: field(formData, "location"),
      remoteMode: field(formData, "remoteMode"),
      summary: field(formData, "summary"),
      description: field(formData, "description"),
      requirements: field(formData, "requirements"),
      perks: field(formData, "perks"),
      deadline: optionalDate(field(formData, "deadline")),
      startDate: optionalDate(field(formData, "startDate")),
      endDate: optionalDate(field(formData, "endDate")),
      capacity: optionalNumber(field(formData, "capacity"))
    }
  });

  await audit(user.id, "CREATE_OPPORTUNITY", "Opportunity", opportunity.id, opportunity.type);
  revalidatePath("/opportunities");
  redirect("/employer/opportunities");
}

export async function updateOpportunityStatusAction(formData: FormData) {
  const user = await requireUser();
  const id = field(formData, "opportunityId");
  const status = asOpportunityStatus(field(formData, "status"));
  const opportunity = await prisma.opportunity.findUnique({ where: { id }, include: { company: true } });
  if (!opportunity) redirect(getRoleHome(asRole(user.role)));

  const canEdit = user.role === "ADMIN" || (user.role === "EMPLOYER" && opportunity.companyId === (user.companyId ?? user.ownedCompany?.id));
  if (!canEdit) redirect(getRoleHome(asRole(user.role)));

  await prisma.opportunity.update({ where: { id }, data: { status } });
  await audit(user.id, "UPDATE_OPPORTUNITY_STATUS", "Opportunity", id, status);
  revalidatePath("/opportunities");
  revalidatePath("/employer/opportunities");
  revalidatePath("/admin/opportunities");
}

export async function applyToOpportunityAction(formData: FormData) {
  const user = await requireRole("JOB_SEEKER");
  const opportunityId = field(formData, "opportunityId");
  const coverNote = field(formData, "coverNote") || "I would like to be considered for this opportunity.";
  const resumePath = field(formData, "resumePath") || user.profile?.resumePath || null;

  const existing = await prisma.application.findUnique({
    where: { opportunityId_userId: { opportunityId, userId: user.id } }
  });

  if (!existing) {
    const application = await prisma.application.create({
      data: { opportunityId, userId: user.id, coverNote, resumePath }
    });
    const opportunity = await prisma.opportunity.findUnique({
      where: { id: opportunityId },
      include: { company: { include: { owner: true } } }
    });
    if (opportunity) {
      await prisma.notification.createMany({
        data: [
          {
            userId: user.id,
            title: "Application submitted",
            body: `Your application for ${opportunity.title} is now in review.`,
            category: "application",
            link: "/seeker/applications"
          },
          {
            userId: opportunity.company.ownerId,
            title: "New applicant",
            body: `${user.name} applied for ${opportunity.title}.`,
            category: "employer",
            link: "/employer/applicants"
          }
        ]
      });
      await audit(user.id, "APPLY", "Application", application.id, opportunity.type);
    }
  }

  revalidatePath("/seeker/applications");
  redirect("/seeker/applications");
}

export async function toggleSaveOpportunityAction(formData: FormData) {
  const user = await requireRole("JOB_SEEKER");
  const opportunityId = field(formData, "opportunityId");
  const existing = await prisma.savedOpportunity.findUnique({
    where: { opportunityId_userId: { opportunityId, userId: user.id } }
  });

  if (existing) {
    await prisma.savedOpportunity.delete({ where: { id: existing.id } });
  } else {
    await prisma.savedOpportunity.create({ data: { opportunityId, userId: user.id } });
  }

  revalidatePath("/seeker/saved");
  revalidatePath("/opportunities");
}

export async function updateApplicationStatusAction(formData: FormData) {
  const user = await requireRole("EMPLOYER");
  const applicationId = field(formData, "applicationId");
  const status = asApplicationStatus(field(formData, "status"));
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { opportunity: true, user: true }
  });

  if (!application || application.opportunity.companyId !== (user.companyId ?? user.ownedCompany?.id)) {
    redirect("/employer/applicants");
  }

  await prisma.application.update({ where: { id: applicationId }, data: { status } });
  await prisma.notification.create({
    data: {
      userId: application.userId,
      title: "Application status updated",
      body: `${application.opportunity.title} is now ${status.toLowerCase()}.`,
      category: "application",
      link: "/seeker/applications"
    }
  });
  await audit(user.id, "UPDATE_APPLICATION_STATUS", "Application", applicationId, status);
  revalidatePath("/employer/applicants");
  revalidatePath("/seeker/applications");
}

export async function scheduleSessionAction(formData: FormData) {
  const user = await requireRole("EMPLOYER");
  const applicationId = field(formData, "applicationId");
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { opportunity: true }
  });
  const company = user.ownedCompany ?? user.company;
  if (!application || !company || application.opportunity.companyId !== company.id) {
    redirect("/employer/interviews");
  }

  const session = await prisma.sessionEvent.create({
    data: {
      applicationId,
      applicantId: application.userId,
      companyId: company.id,
      opportunityId: application.opportunityId,
      title: field(formData, "title") || `Session for ${application.opportunity.title}`,
      scheduledAt: new Date(field(formData, "scheduledAt")),
      location: field(formData, "location"),
      notes: field(formData, "notes")
    }
  });

  await prisma.notification.create({
    data: {
      userId: application.userId,
      title: "Session scheduled",
      body: `${session.title} has been scheduled for ${application.opportunity.title}.`,
      category: "session",
      link: "/seeker/applications"
    }
  });
  await audit(user.id, "SCHEDULE_SESSION", "SessionEvent", session.id);
  revalidatePath("/employer/interviews");
  redirect("/employer/interviews");
}

export async function sendMessageAction(formData: FormData) {
  const user = await requireUser();
  const recipientId = field(formData, "recipientId");
  const opportunityId = field(formData, "opportunityId") || null;
  const body = field(formData, "body");
  if (!recipientId || !body) redirect(getRoleHome(asRole(user.role)));

  await prisma.message.create({
    data: { senderId: user.id, recipientId, opportunityId, body }
  });
  await prisma.notification.create({
    data: {
      userId: recipientId,
      title: "New message",
      body: `${user.name} sent you a message.`,
      category: "message",
      link: user.role === "JOB_SEEKER" ? "/employer/messages" : "/seeker/messages"
    }
  });
  revalidatePath("/seeker/messages");
  revalidatePath("/employer/messages");
}

export async function updateProfileAction(formData: FormData) {
  const user = await requireUser();
  await prisma.profile.upsert({
    where: { userId: user.id },
    update: {
      headline: field(formData, "headline"),
      location: field(formData, "location"),
      phone: field(formData, "phone"),
      bio: field(formData, "bio"),
      skills: field(formData, "skills"),
      resumePath: field(formData, "resumePath")
    },
    create: {
      userId: user.id,
      headline: field(formData, "headline"),
      location: field(formData, "location"),
      phone: field(formData, "phone"),
      bio: field(formData, "bio"),
      skills: field(formData, "skills"),
      resumePath: field(formData, "resumePath")
    }
  });
  revalidatePath("/seeker/profile");
  revalidatePath("/employer/settings");
}

export async function updateCompanyAction(formData: FormData) {
  const user = await requireRole("EMPLOYER");
  const company = user.ownedCompany ?? user.company;
  if (!company) redirect("/employer/company");

  await prisma.company.update({
    where: { id: company.id },
    data: {
      name: field(formData, "name"),
      description: field(formData, "description"),
      industry: field(formData, "industry"),
      location: field(formData, "location"),
      website: field(formData, "website"),
      logoColor: field(formData, "logoColor") || "#0f9f8d"
    }
  });
  await audit(user.id, "UPDATE_COMPANY", "Company", company.id);
  revalidatePath("/employer/company");
}

export async function markNotificationReadAction(formData: FormData) {
  const user = await requireUser();
  const id = field(formData, "notificationId");
  await prisma.notification.updateMany({
    where: { id, userId: user.id },
    data: { readAt: new Date() }
  });
  revalidatePath("/seeker/notifications");
}

export async function updateUserStatusAction(formData: FormData) {
  const user = await requireRole("ADMIN");
  const userId = field(formData, "userId");
  const status = (field(formData, "status") === "SUSPENDED" ? "SUSPENDED" : "ACTIVE") satisfies UserStatus;
  await prisma.user.update({ where: { id: userId }, data: { status } });
  await audit(user.id, "UPDATE_USER_STATUS", "User", userId, status);
  revalidatePath("/admin/users");
}
