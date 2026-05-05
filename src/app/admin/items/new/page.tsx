import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ItemForm } from "@/components/admin/item-form";

export default function NewItemPage() {
  return (
    <div>
      <Link
        href="/admin/items"
        className="no-underline meta mb-6 inline-flex items-center gap-1 text-mid hover:text-ink"
      >
        <ArrowLeft size={13} strokeWidth={1.5} />
        Back to items
      </Link>

      <h2 className="mb-block">New item.</h2>

      <ItemForm />
    </div>
  );
}
