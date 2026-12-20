import { createFileRoute } from "@tanstack/react-router";
import { BoardPage } from "@/components/workspace/board";
import { workspaceHead } from "@/lib/workspace-head";

export const Route = createFileRoute("/projects")({
  head: () => workspaceHead("Projects", "All projects across your teams."),
  component: () => <BoardPage initialView="projects" />,
});
