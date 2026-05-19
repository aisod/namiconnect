import {
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  ChartNoAxesCombined,
  ClipboardList,
  Compass,
  FileText,
  Gauge,
  Inbox,
  LayoutDashboard,
  ListChecks,
  MessageSquare,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
  type LucideIcon
} from "lucide-react";
import type { ApplicationStatus, OpportunityStatus, OpportunityType, Role } from "@/lib/model-types";

export const demoPassword = "NamiConnect2026!";

export const roleHomes: Record<Role, string> = {
  JOB_SEEKER: "/seeker/dashboard",
  EMPLOYER: "/employer/dashboard",
  ADMIN: "/admin/overview"
};

export const roleLabels: Record<Role, string> = {
  JOB_SEEKER: "Job seeker",
  EMPLOYER: "Employer",
  ADMIN: "Admin"
};

export const opportunityTypeLabels: Record<OpportunityType, string> = {
  JOB: "Job",
  HACKATHON: "Hackathon",
  TRAINING: "Training",
  INTERNSHIP: "Internship",
  SCHOLARSHIP: "Scholarship",
  EVENT: "Event"
};

export const opportunityTypeTone: Record<OpportunityType, string> = {
  JOB: "bg-brand-50 text-brand-700 ring-brand-100",
  HACKATHON: "bg-violet/10 text-violet ring-violet/20",
  TRAINING: "bg-gold/15 text-amber-700 ring-gold/25",
  INTERNSHIP: "bg-sky-50 text-sky-700 ring-sky-100",
  SCHOLARSHIP: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  EVENT: "bg-coral/10 text-red-700 ring-coral/20"
};

export const opportunityStatusLabels: Record<OpportunityStatus, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  PAUSED: "Paused",
  CLOSED: "Closed"
};

export const applicationStatusLabels: Record<ApplicationStatus, string> = {
  SUBMITTED: "Submitted",
  SHORTLISTED: "Shortlisted",
  WAITLISTED: "Waitlisted",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn"
};

export const applicationStatusTone: Record<ApplicationStatus, string> = {
  SUBMITTED: "bg-slate-100 text-slate-700 ring-slate-200",
  SHORTLISTED: "bg-brand-50 text-brand-700 ring-brand-100",
  WAITLISTED: "bg-gold/15 text-amber-700 ring-gold/25",
  ACCEPTED: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  REJECTED: "bg-red-50 text-red-700 ring-red-100",
  WITHDRAWN: "bg-zinc-100 text-zinc-600 ring-zinc-200"
};

export type NavItem = { label: string; href: string; icon: LucideIcon };

export const seekerNav: NavItem[] = [
  { label: "Dashboard", href: "/seeker/dashboard", icon: LayoutDashboard },
  { label: "Discover", href: "/seeker/discover", icon: Compass },
  { label: "Saved", href: "/seeker/saved", icon: BriefcaseBusiness },
  { label: "Applications", href: "/seeker/applications", icon: ClipboardList },
  { label: "Messages", href: "/seeker/messages", icon: MessageSquare },
  { label: "Notifications", href: "/seeker/notifications", icon: Bell },
  { label: "Profile", href: "/seeker/profile", icon: UserCircle },
  { label: "Settings", href: "/seeker/settings", icon: Settings }
];

export const employerNav: NavItem[] = [
  { label: "Dashboard", href: "/employer/dashboard", icon: LayoutDashboard },
  { label: "Opportunities", href: "/employer/opportunities", icon: BriefcaseBusiness },
  { label: "Applicants", href: "/employer/applicants", icon: Users },
  { label: "Company Profile", href: "/employer/company", icon: Building2 },
  { label: "Interviews/Sessions", href: "/employer/interviews", icon: CalendarClock },
  { label: "Messages", href: "/employer/messages", icon: MessageSquare },
  { label: "Analytics", href: "/employer/analytics", icon: ChartNoAxesCombined },
  { label: "Settings", href: "/employer/settings", icon: Settings }
];

export const adminNav: NavItem[] = [
  { label: "Overview", href: "/admin/overview", icon: Gauge },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Opportunities", href: "/admin/opportunities", icon: ListChecks },
  { label: "Companies", href: "/admin/companies", icon: Building2 },
  { label: "Reports", href: "/admin/reports", icon: FileText },
  { label: "Audit Logs", href: "/admin/audit-logs", icon: ShieldCheck },
  { label: "Settings", href: "/admin/settings", icon: Settings }
];

export const navByRole = {
  JOB_SEEKER: seekerNav,
  EMPLOYER: employerNav,
  ADMIN: adminNav
} satisfies Record<Role, NavItem[]>;

export const publicOpportunityTabs = [
  "ALL",
  "JOB",
  "HACKATHON",
  "TRAINING",
  "INTERNSHIP",
  "SCHOLARSHIP",
  "EVENT"
] as const;

export const inboxIcon = Inbox;
