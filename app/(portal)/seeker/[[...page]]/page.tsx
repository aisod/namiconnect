import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal-shell";
import { renderSeekerPage, seekerPageTitles } from "@/components/seeker-portal";
import { requireRole } from "@/lib/auth";

export default async function SeekerPortalPage({
  params
}: {
  params: Promise<{ page?: string[] }>;
}) {
  const routeParams = await params;
  const user = await requireRole("JOB_SEEKER");
  const page = routeParams.page?.[0] ?? "dashboard";
  if (!seekerPageTitles[page]) redirect("/seeker/dashboard");

  return (
    <PortalShell role="JOB_SEEKER" title={seekerPageTitles[page]} user={user}>
      {await renderSeekerPage(page, user)}
    </PortalShell>
  );
}
