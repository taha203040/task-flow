import { createFileRoute } from "@tanstack/react-router";
import { BoardPage } from "@/components/workspace/board";
import { workspaceHead } from "@/lib/workspace-head";

export const Route = createFileRoute("/teams")({
  head: () => workspaceHead("Teams", "Teams you belong to and their members."),
  component: () => <BoardPage initialView="teams" />,
});
