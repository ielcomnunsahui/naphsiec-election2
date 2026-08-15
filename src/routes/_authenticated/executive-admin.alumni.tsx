import { createFileRoute } from "@tanstack/react-router";
import { ContentCrud } from "@/components/content-crud";

export const Route = createFileRoute("/_authenticated/executive-admin/alumni")({
  component: () => (
    <ContentCrud
      table="alumni"
      title="Alumni network"
      description="Graduates of the department and where they now serve."
      fields={[
        { name: "full_name", label: "Full name", required: true },
        { name: "graduation_year", label: "Graduation year", placeholder: "2023" },
        { name: "position", label: "Position" },
        { name: "organization", label: "Organisation" },
        { name: "photo_url", label: "Photo", type: "image" as const, folder: "alumni" },
        { name: "note", label: "Note", type: "textarea" },
      ]}
      columns={[
        { name: "photo_url", label: "Photo", type: "image" as const },
        { name: "full_name", label: "Name" },
        { name: "graduation_year", label: "Year" },
        { name: "position", label: "Position" },
        { name: "organization", label: "Organisation" },
      ]}
    />
  ),
});
