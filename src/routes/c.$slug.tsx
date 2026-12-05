import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/c/$slug")({
  component: CategoryLayout,
});

function CategoryLayout() {
  return <Outlet />;
}
