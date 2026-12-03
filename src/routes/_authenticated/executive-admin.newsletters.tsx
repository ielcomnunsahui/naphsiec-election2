import { createFileRoute } from "@tanstack/react-router";
import { ContentCrud } from "@/components/content-crud";

export const Route = createFileRoute("/_authenticated/executive-admin/newsletters")({
  component: () => (
    <ContentCrud
      table="newsletters"
      title="Newsletters"
      description="Association bulletins and publications released each session."
      orderBy="published_date"
      fields={[
        { name: "title", label: "Title", required: true, colSpan: 2 },
        { name: "edition", label: "Edition", placeholder: "Vol. 1, No. 2" },
        { name: "published_date", label: "Published date", type: "date" },
        { name: "file_url", label: "File", type: "file" as const, folder: "newsletters" },
        { name: "cover_url", label: "Cover image", type: "image" as const, folder: "newsletters" },
        { name: "summary", label: "Summary", type: "textarea" },
        { name: "content", label: "Full article", type: "textarea", placeholder: "Write or paste the newsletter text students can read on the site." },
      ]}
      columns={[
        { name: "title", label: "Title" },
        { name: "edition", label: "Edition" },
        { name: "published_date", label: "Published" },
      ]}
    />
  ),
});
