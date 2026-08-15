import { createFileRoute } from "@tanstack/react-router";
import { ContentCrud } from "@/components/content-crud";

export const Route = createFileRoute("/_authenticated/executive-admin/legislators")({
  component: () => (
    <ContentCrud
      table="executives"
      title="Legislative council"
      description="House of Representatives members and other legislative officers — set category to “legislative”."
      orderBy="display_order"
      ascending
      fields={[
        { name: "full_name", label: "Full name", required: true },
        { name: "role_title", label: "Role title", required: true, placeholder: "Speaker" },
        { name: "category", label: "Category", placeholder: "legislative" },
        { name: "session_label", label: "Session" },
        { name: "level", label: "Level" },
        { name: "email", label: "Email" },
        { name: "photo_url", label: "Photo", type: "image" as const, folder: "legislators" },
        { name: "display_order", label: "Display order", type: "number" },
        { name: "bio", label: "Bio", type: "textarea" },
      ]}
      columns={[
        { name: "photo_url", label: "Photo", type: "image" as const },
        { name: "full_name", label: "Name" },
        { name: "role_title", label: "Role" },
        { name: "category", label: "Category" },
        { name: "session_label", label: "Session" },
        { name: "level", label: "Level" },
      ]}
    />
  ),
});
