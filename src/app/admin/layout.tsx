import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { WorkspaceShell } from "@/components/dashboard/workspace-shell";
import type { SessionUser } from "@/types";

export const metadata: Metadata = {
  robots: { index: false, follow: false }
};

export default async function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/login");
  const user = session.user as SessionUser;
  if (user.role !== "ADMIN") redirect("/dashboard");

  return <WorkspaceShell user={user}>{children}</WorkspaceShell>;
}
