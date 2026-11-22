import { createFileRoute } from "@tanstack/react-router";
import { ContentCrud } from "@/components/content-crud";

export const Route = createFileRoute("/_authenticated/executive-admin/marketplace")({
  component: () => (
    <ContentCrud
      table="marketplace_items"
      title="Student marketplace"
      description="List textbooks, bags, perfumes and more. Images can be uploaded or pasted as a Google Drive share link."
      fields={[
        { name: "title", label: "Item name", required: true, colSpan: 2 },
        { name: "category", label: "Category", placeholder: "Textbook, School bag, Perfume…" },
        { name: "condition", label: "Condition", placeholder: "New / Used" },
        { name: "format", label: "Format (books)", placeholder: "Hardcopy / Softcopy" },
        { name: "price", label: "Price (₦)", type: "number" as const, required: true },
        { name: "discount_percent", label: "Discount (%)", type: "number" as const },
        { name: "image_url", label: "Image (upload or Google Drive URL)", type: "image" as const, folder: "marketplace" },
        { name: "seller_name", label: "Seller / contact name" },
        { name: "contact_phone", label: "Phone" },
        { name: "contact_whatsapp", label: "WhatsApp number", placeholder: "2348012345678" },
        { name: "contact_email", label: "Email" },
        { name: "location", label: "Pickup location", placeholder: "Faculty building" },
        { name: "is_available", label: "Available", type: "boolean" as const },
        { name: "description", label: "Description", type: "textarea" },
      ]}
      columns={[
        { name: "title", label: "Item" },
        { name: "category", label: "Category" },
        { name: "price", label: "Price" },
        { name: "discount_percent", label: "Disc %" },
        { name: "is_available", label: "Available" },
      ]}
    />
  ),
});
