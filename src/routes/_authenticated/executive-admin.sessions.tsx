import { createFileRoute } from "@tanstack/react-router";
import { ContentCrud } from "@/components/content-crud";

export const Route = createFileRoute("/_authenticated/executive-admin/sessions")({
  component: () => (
    <ContentCrud
      table="academic_sessions"
      title="Academic sessions"
      description="Define each academic session and mark the current one."
      orderBy="label"
      ascending={false}
      fields={[
        { name: "label", label: "Session label", required: true, placeholder: "2025/2026" },
        { name: "is_current", label: "Current session", type: "boolean" },
        { name: "start_date", label: "Start date", type: "date" },
        { name: "end_date", label: "End date", type: "date" },
      ]}
      columns={[
        { name: "label", label: "Session" },
        { name: "is_current", label: "Current" },
        { name: "start_date", label: "Start" },
        { name: "end_date", label: "End" },
      ]}
    />
  ),
});
