import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/executive-admin/legislators")({
  beforeLoad: () => {
    throw redirect({ to: "/executive-admin/excos" });
  },
});
