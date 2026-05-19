import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal-shell";
import { employerPageTitles, renderEmployerPage } from "@/components/employer-portal";
import { requireRole } from "@/lib/auth";

export default async function EmployerPortalPage({
  params
}: {
  params: Promise<{ page?: string[] }>;
}) {
  const routeParams = await params;
  const user = await requireRole("EMPLOYER");
  const page = routeParams.page?.[0] ?? "dashboard";
  if (!employerPageTitles[page]) redirect("/employer/dashboard");

  return (
    <PortalShell role="EMPLOYER" title={employerPageTitles[page]} user={user}>
      {await renderEmployerPage(page, user)}
    </PortalShell>
  );
}
