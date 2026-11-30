import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkspaceExplorer } from "@/components/workspace-explorer";
import { getWorkspace } from "@/lib/workspaces";

type PageProps = { params: Promise<{ workspaceId: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { workspaceId } = await params;
  const workspace = getWorkspace(workspaceId);
  return workspace
    ? { title: workspace.name, description: `${workspace.description} Browse and manage its shared JSON records.` }
    : { title: "Workspace not found" };
}

export default async function WorkspacePage({ params }: PageProps) {
  const { workspaceId } = await params;
  const workspace = getWorkspace(workspaceId);
  if (!workspace) notFound();

  return <WorkspaceExplorer workspace={workspace} />;
}
