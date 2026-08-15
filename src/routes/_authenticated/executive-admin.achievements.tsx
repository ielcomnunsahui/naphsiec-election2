import { createFileRoute } from "@tanstack/react-router";
import { ContentCrud } from "@/components/content-crud";

export const Route = createFileRoute("/_authenticated/executive-admin/achievements")({
  component: () => (
    <ContentCrud
      table="achievements"
      title="Achievements"
      description="Awards, recognitions and milestones of the association."
      fields={[
        { name: "title", label: "Title", required: true, colSpan: 2 },
        { name: "year", label: "Year", placeholder: "2025" },
        { name: "category", label: "Category", placeholder: "Award" },
        { name: "image_url", label: "Image", type: "image" as const, folder: "achievements" },
        { name: "description", label: "Description", type: "textarea" },
      ]}
      columns={[
        { name: "image_url", label: "Image", type: "image" as const },
        { name: "title", label: "Title" },
        { name: "year", label: "Year" },
        { name: "category", label: "Category" },
      ]}
    />
  ),
});
