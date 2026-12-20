import { createFileRoute } from "@tanstack/react-router";
import { BoardPage } from "@/components/workspace/board";
import { workspaceHead } from "@/lib/workspace-head";

export const Route = createFileRoute("/projects_/$projectId")({
  head: () => workspaceHead("Project", "Project tasks, progress and members."),
  component: ProjectRoute,
});

function ProjectRoute() {
  const { projectId } = Route.useParams();
  return <BoardPage initialView="projects" projectId={projectId} />;
}
