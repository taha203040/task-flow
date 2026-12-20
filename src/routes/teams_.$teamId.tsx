import { createFileRoute } from "@tanstack/react-router";
import { BoardPage } from "@/components/workspace/board";
import { workspaceHead } from "@/lib/workspace-head";

export const Route = createFileRoute("/teams_/$teamId")({
  head: () => workspaceHead("Team", "Team members, roles and projects."),
  component: TeamRoute,
});

function TeamRoute() {
  const { teamId } = Route.useParams();
  return <BoardPage initialView="teams" teamId={teamId} />;
}
