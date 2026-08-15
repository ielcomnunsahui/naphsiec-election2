import { createFileRoute } from "@tanstack/react-router";
import { ContentCrud } from "@/components/content-crud";

export const Route = createFileRoute("/_authenticated/executive-admin/library")({
  component: () => (
    <ContentCrud
      table="library_items"
      title="Digital library"
      description="Lecture notes, slides and reference material, organised by level and course."
      fields={[
        { name: "title", label: "Title", required: true, colSpan: 2 },
        { name: "course_code", label: "Course code", placeholder: "PUH 301" },
        { name: "level", label: "Level", placeholder: "300" },
        { name: "category", label: "Category", placeholder: "Lecture note" },
        { name: "file_url", label: "File", type: "file" as const, folder: "library" },
        { name: "external_url", label: "External link", colSpan: 2 },
        { name: "description", label: "Description", type: "textarea" },
      ]}
      columns={[
        { name: "level", label: "Level" },
        { name: "course_code", label: "Course" },
        { name: "title", label: "Title" },
        { name: "category", label: "Type" },
      ]}
    />
  ),
});
