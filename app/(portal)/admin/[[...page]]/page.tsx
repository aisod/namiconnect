import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal-shell";
import { adminPageTitles, renderAdminPage } from "@/components/admin-portal";
import { requireRole } from "@/lib/auth";

export default async function AdminPortalPage({
  params
}: {
  params: Promise<{ page?: string[] }>;
}) {
  const routeParams = await params;
  const user = await requireRole("ADMIN");
  const page = routeParams.page?.[0] ?? "overview";
  if (!adminPageTitles[page]) redirect("/admin/overview");

  return (
    <PortalShell role="ADMIN" title={adminPageTitles[page]} user={user}>
      {await renderAdminPage(page, user)}
    </PortalShell>
  );
}
