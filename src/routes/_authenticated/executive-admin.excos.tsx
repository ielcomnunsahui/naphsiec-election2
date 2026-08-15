import { createFileRoute } from "@tanstack/react-router";
import { ContentCrud } from "@/components/content-crud";

const FIELDS = [
  { name: "full_name", label: "Full name", required: true },
  { name: "role_title", label: "Role title", required: true, placeholder: "President" },
  { name: "category", label: "Category", placeholder: "executive or legislative" },
  { name: "session_label", label: "Session", placeholder: "2025/2026" },
  { name: "level", label: "Level", placeholder: "400" },
  { name: "email", label: "Email" },
  { name: "photo_url", label: "Photo", type: "image" as const, folder: "executives" },
  { name: "display_order", label: "Display order", type: "number" as const },
  { name: "bio", label: "Bio", type: "textarea" as const },
];

const COLUMNS = [
  { name: "photo_url", label: "Photo", type: "image" as const },
  { name: "full_name", label: "Name" },
  { name: "role_title", label: "Role" },
  { name: "category", label: "Category" },
  { name: "session_label", label: "Session" },
  { name: "level", label: "Level" },
];

export const Route = createFileRoute("/_authenticated/executive-admin/excos")({
  component: () => (
    <ContentCrud
      table="executives"
      title="Executive council"
      description="Officers of the association. Use category “executive” here and “legislative” on the Legislators tab."
      orderBy="display_order"
      ascending
      fields={FIELDS}
      columns={COLUMNS}
    />
  ),
});
