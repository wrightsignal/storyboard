import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { RequestForm } from "@/components/requests/request-form";

export const metadata: Metadata = {
  title: "Submit a request · ProcessGraph Roadmap",
  description: "Suggest a feature or improvement for ProcessGraph.",
};

export default async function RequestPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/request");

  return (
    <div className="mx-auto max-w-prose px-6 py-12">
      <Link
        href="/"
        className="no-underline meta mb-8 inline-flex items-center gap-1 text-mid hover:text-ink"
      >
        <ArrowLeft size={13} strokeWidth={1.5} />
        Back to roadmap
      </Link>

      <header className="mb-block">
        <p className="meta mb-3 text-mid">ProcessGraph / Submit a request</p>
        <h1 className="mb-4">Tell us what to build.</h1>
        <p className="text-lg text-ink-2">
          Describe a feature or improvement you&apos;d like to see. Requests
          land in our triage queue. We&apos;ll respond, merge it into an
          existing item, or promote it onto the public roadmap.
        </p>
      </header>

      <RequestForm userId={user.id} />
    </div>
  );
}
