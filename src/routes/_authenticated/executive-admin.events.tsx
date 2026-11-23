import { createFileRoute } from "@tanstack/react-router";
import { ContentCrud } from "@/components/content-crud";

export const Route = createFileRoute("/_authenticated/executive-admin/events")({
  component: () => (
    <ContentCrud
      table="events"
      title="Events"
      description="Public Health Week, seminars, outreaches and other association activities."
      orderBy="start_at"
      fields={[
        { name: "title", label: "Title", required: true, colSpan: 2 },
        { name: "category", label: "Category", placeholder: "Outreach" },
        { name: "venue", label: "Venue" },
        { name: "start_at", label: "Starts", type: "datetime" },
        { name: "end_at", label: "Ends", type: "datetime" },
        { name: "image_urls", label: "Event images", type: "images" as const, folder: "events", legacyField: "cover_url" },
        { name: "is_published", label: "Published", type: "boolean" },
        { name: "description", label: "Description", type: "textarea" },
      ]}
      columns={[
        { name: "image_urls", label: "Photos", type: "images" as const, legacyField: "cover_url" },
        { name: "title", label: "Title" },
        { name: "category", label: "Category" },
        { name: "venue", label: "Venue" },
        { name: "start_at", label: "Starts" },
        { name: "is_published", label: "Published" },
      ]}
    />
  ),
});
