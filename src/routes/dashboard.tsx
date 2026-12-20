import { createFileRoute } from "@tanstack/react-router";
import { BoardPage } from "@/components/workspace/board";
import type { DashboardView } from "@/components/workspace/project-dashboard";
import { workspaceHead } from "@/lib/workspace-head";

const SHELL_VIEWS: DashboardView[] = ["dashboard", "tasks", "calendar", "settings"];
const isShellView = (value: unknown): value is DashboardView =>
  typeof value === "string" && SHELL_VIEWS.some((view) => view === value);

export const Route = createFileRoute("/dashboard")({
  validateSearch: (search: Record<string, unknown>): { view?: DashboardView } => ({
    view: isShellView(search.view) ? search.view : undefined,
  }),
  head: () => workspaceHead("Dashboard", "Your priorities, projects and team activity at a glance."),
  component: DashboardRoute,
});

function DashboardRoute() {
  const { view } = Route.useSearch();
  return <BoardPage initialView={view} />;
}
