import Link from "next/link";
import type { ReactNode } from "react";
import { cn, formatDate, initials } from "@/lib/utils";
import {
  applicationStatusLabels,
  applicationStatusTone,
  opportunityStatusLabels,
  opportunityTypeLabels,
  opportunityTypeTone
} from "@/lib/constants";
import { asApplicationStatus, asOpportunityStatus, asOpportunityType } from "@/lib/model-types";

export function ButtonLink({
  href,
  children,
  variant = "primary"
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
}) {
  return (
    <Link
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold transition",
        variant === "primary" && "bg-brand-600 text-white hover:bg-brand-700",
        variant === "secondary" && "bg-white text-ink ring-1 ring-slate-200 hover:bg-slate-50",
        variant === "ghost" && "text-slate-600 hover:bg-slate-100"
      )}
      href={href}
    >
      {children}
    </Link>
  );
}

export function SubmitButton({
  children,
  variant = "primary",
  className
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
}) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold transition",
        variant === "primary" && "bg-brand-600 text-white hover:bg-brand-700",
        variant === "secondary" && "bg-white text-ink ring-1 ring-slate-200 hover:bg-slate-50",
        variant === "danger" && "bg-red-600 text-white hover:bg-red-700",
        className
      )}
      type="submit"
    >
      {children}
    </button>
  );
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1", className)}>
      {children}
    </span>
  );
}

export function OpportunityTypeBadge({ type }: { type: string }) {
  const value = asOpportunityType(type);
  return <Badge className={opportunityTypeTone[value]}>{opportunityTypeLabels[value]}</Badge>;
}

export function OpportunityStatusBadge({ status }: { status: string }) {
  const value = asOpportunityStatus(status);
  const tone =
    value === "PUBLISHED"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
      : value === "PAUSED"
        ? "bg-gold/15 text-amber-700 ring-gold/25"
        : value === "CLOSED"
          ? "bg-slate-100 text-slate-600 ring-slate-200"
          : "bg-violet/10 text-violet ring-violet/20";
  return <Badge className={tone}>{opportunityStatusLabels[value]}</Badge>;
}

export function ApplicationStatusBadge({ status }: { status: string }) {
  const value = asApplicationStatus(status);
  return <Badge className={applicationStatusTone[value]}>{applicationStatusLabels[value]}</Badge>;
}

export function MetricCard({
  label,
  value,
  accent = "brand",
  children
}: {
  label: string;
  value: string | number;
  accent?: "brand" | "gold" | "coral" | "violet";
  children?: ReactNode;
}) {
  const accents = {
    brand: "bg-brand-50 text-brand-700",
    gold: "bg-gold/15 text-amber-700",
    coral: "bg-coral/10 text-red-700",
    violet: "bg-violet/10 text-violet"
  };

  return (
    <div className="rounded-xl bg-white p-4 shadow-soft ring-1 ring-slate-200">
      <div className={cn("mb-3 inline-flex rounded-lg px-2.5 py-1 text-xs font-bold", accents[accent])}>{label}</div>
      <div className="text-2xl font-black text-ink">{value}</div>
      {children ? <div className="mt-2 text-sm text-slate-500">{children}</div> : null}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-700">
        <span className="text-lg font-black">N</span>
      </div>
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{body}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Avatar({ name, color = "#0f9f8d" }: { name: string; color?: string }) {
  return (
    <div
      className="flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-black text-white"
      style={{ backgroundColor: color }}
    >
      {initials(name)}
    </div>
  );
}

export function FormField({
  label,
  name,
  type = "text",
  defaultValue,
  placeholder,
  required = false
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | number | null;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-slate-700">
      {label}
      <input
        className="min-h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
        defaultValue={defaultValue ?? ""}
        name={name}
        placeholder={placeholder}
        required={required}
        type={type}
      />
    </label>
  );
}

export function TextAreaField({
  label,
  name,
  defaultValue,
  placeholder,
  required = false,
  rows = 4
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  placeholder?: string;
  required?: boolean;
  rows?: number;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-slate-700">
      {label}
      <textarea
        className="rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
        defaultValue={defaultValue ?? ""}
        name={name}
        placeholder={placeholder}
        required={required}
        rows={rows}
      />
    </label>
  );
}

export function SelectField({
  label,
  name,
  defaultValue,
  children
}: {
  label: string;
  name: string;
  defaultValue?: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-slate-700">
      {label}
      <select
        className="min-h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
        defaultValue={defaultValue}
        name={name}
      >
        {children}
      </select>
    </label>
  );
}

export function OpportunityMeta({
  location,
  deadline,
  company
}: {
  location: string;
  deadline?: Date | null;
  company?: string;
}) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
      {company ? <span>{company}</span> : null}
      <span>{location}</span>
      <span>Deadline: {formatDate(deadline)}</span>
    </div>
  );
}
