export const roles = ["JOB_SEEKER", "EMPLOYER", "ADMIN"] as const;
export type Role = (typeof roles)[number];

export const userStatuses = ["ACTIVE", "SUSPENDED"] as const;
export type UserStatus = (typeof userStatuses)[number];

export const opportunityTypes = ["JOB", "HACKATHON", "TRAINING", "INTERNSHIP", "SCHOLARSHIP", "EVENT"] as const;
export type OpportunityType = (typeof opportunityTypes)[number];

export const opportunityStatuses = ["DRAFT", "PUBLISHED", "PAUSED", "CLOSED"] as const;
export type OpportunityStatus = (typeof opportunityStatuses)[number];

export const applicationStatuses = ["SUBMITTED", "SHORTLISTED", "WAITLISTED", "ACCEPTED", "REJECTED", "WITHDRAWN"] as const;
export type ApplicationStatus = (typeof applicationStatuses)[number];

export const sessionStatuses = ["SCHEDULED", "COMPLETED", "CANCELLED"] as const;
export type SessionStatus = (typeof sessionStatuses)[number];

export function isRole(value: string): value is Role {
  return roles.includes(value as Role);
}

export function asRole(value: string): Role {
  return isRole(value) ? value : "JOB_SEEKER";
}

export function asOpportunityType(value: string): OpportunityType {
  return opportunityTypes.includes(value as OpportunityType) ? (value as OpportunityType) : "JOB";
}

export function asOpportunityStatus(value: string): OpportunityStatus {
  return opportunityStatuses.includes(value as OpportunityStatus) ? (value as OpportunityStatus) : "DRAFT";
}

export function asApplicationStatus(value: string): ApplicationStatus {
  return applicationStatuses.includes(value as ApplicationStatus) ? (value as ApplicationStatus) : "SUBMITTED";
}
