import { createFileRoute } from "@tanstack/react-router";
import { ContentCrud } from "@/components/content-crud";

export const Route = createFileRoute("/_authenticated/executive-admin/research")({
  component: () => (
    <ContentCrud
      table="research_items"
      title="Research repository"
      description="Final-year projects, seminar papers and publications by members."
      fields={[
        { name: "title", label: "Title", required: true, colSpan: 2 },
        { name: "author", label: "Author" },
        { name: "supervisor", label: "Supervisor" },
        { name: "session_label", label: "Session" },
        { name: "category", label: "Category", placeholder: "Project" },
        { name: "file_url", label: "File", type: "file" as const, folder: "research" },
        { name: "abstract", label: "Abstract", type: "textarea" },
      ]}
      columns={[
        { name: "title", label: "Title" },
        { name: "author", label: "Author" },
        { name: "supervisor", label: "Supervisor" },
        { name: "session_label", label: "Session" },
      ]}
    />
  ),
});
