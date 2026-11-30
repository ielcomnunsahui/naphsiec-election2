import { createFileRoute } from "@tanstack/react-router";
import { ContentCrud } from "@/components/content-crud";
import { LEADERSHIP_CATEGORY_OPTIONS } from "@/lib/portal-content";

const FIELDS = [
  { name: "full_name", label: "Full name", required: true },
  { name: "role_title", label: "Role title", required: true, placeholder: "President" },
  { name: "category", label: "Council", type: "select" as const, required: true, options: LEADERSHIP_CATEGORY_OPTIONS },
  {
    name: "session_label",
    label: "Academic session",
    type: "select" as const,
    required: true,
    optionsSource: {
      table: "academic_sessions",
      valueColumn: "label",
      labelColumn: "label",
      orderBy: "start_date",
      ascending: false,
    },
  },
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
      title="Leadership & councils"
      description="Manage executive, legislative and NAPHSIEC members together. Choose each person’s council and academic session from the lists."
      orderBy="display_order"
      ascending
      fields={FIELDS}
      columns={COLUMNS}
    />
  ),
});
