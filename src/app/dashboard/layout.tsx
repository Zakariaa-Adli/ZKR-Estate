import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { WorkspaceShell } from "@/components/dashboard/workspace-shell";
import type { SessionUser } from "@/types";

export default async function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/login");

  const user = session.user as SessionUser;

  return <WorkspaceShell user={user}>{children}</WorkspaceShell>;
}
