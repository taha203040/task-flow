import { createFileRoute } from "@tanstack/react-router";
import { BoardPage } from "@/components/workspace/board";
import { workspaceHead } from "@/lib/workspace-head";

export const Route = createFileRoute("/inbox")({
  head: () => workspaceHead("Inbox", "Your activity updates and team invitations."),
  component: () => <BoardPage initialView="inbox" />,
});
