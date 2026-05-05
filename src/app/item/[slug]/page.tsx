import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MessageSquare } from "lucide-react";
import {
  fetchCommentsForItem,
  fetchItemDependencies,
  fetchRoadmapItemBySlug,
  fetchUserItemState,
  type DependencyLink,
} from "@/lib/queries";
import { getSessionUser } from "@/lib/auth";
import {
  CategoryBadge,
  EffortBadge,
  PriorityBadge,
  StatusBadge,
} from "@/components/badges";
import { Markdown } from "@/components/markdown";
import { VoteButton } from "@/components/vote-button";
import { WatchButton } from "@/components/watch-button";
import { CommentThread } from "@/components/comments/comment-thread";
import { TYPE_LABEL } from "@/lib/labels";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const item = await fetchRoadmapItemBySlug(params.slug);
  if (!item) {
    return { title: "Item not found · ProcessGraph Roadmap" };
  }
  const description = (item.description || "").slice(0, 160);
  return {
    title: `${item.title} · ProcessGraph Roadmap`,
    description: description || `Roadmap item: ${item.title}`,
    openGraph: {
      title: item.title,
      description: description || `Roadmap item: ${item.title}`,
      type: "article",
    },
  };
}

export default async function ItemPage({
  params,
}: {
  params: { slug: string };
}) {
  const item = await fetchRoadmapItemBySlug(params.slug);
  if (!item) notFound();

  const [user, deps, comments, userState] = await Promise.all([
    getSessionUser(),
    fetchItemDependencies(item.id),
    fetchCommentsForItem(item.id),
    fetchUserItemState(item.id),
  ]);
  const { dependsOn, blocks } = deps;

  return (
    <article className="mx-auto max-w-prose px-6 py-12">
      <Link
        href="/"
        className="no-underline meta mb-8 inline-flex items-center gap-1 text-mid hover:text-ink"
      >
        <ArrowLeft size={13} strokeWidth={1.5} />
        Back to roadmap
      </Link>

      <header className="mb-block">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <StatusBadge status={item.status} />
          <CategoryBadge category={item.category} />
          <PriorityBadge priority={item.priority} />
          <EffortBadge effort={item.effort} />
          {item.type ? (
            <span
              className="meta inline-flex items-center bg-bg border border-rule px-2 py-0.5 text-mid"
              title={`Type: ${TYPE_LABEL[item.type]}`}
            >
              {TYPE_LABEL[item.type]}
            </span>
          ) : null}
        </div>

        <h1 className="mb-6 font-mono text-3xl font-semibold not-italic text-ink leading-tight md:text-4xl">
          {item.title}
        </h1>

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <VoteButton
            itemId={item.id}
            initialCount={item.vote_count}
            initialVoted={userState.voted}
            isAuthenticated={user != null}
            variant="detail"
          />
          <WatchButton
            itemId={item.id}
            userId={user?.id ?? null}
            initialWatching={userState.watching}
            isAuthenticated={user != null}
          />
        </div>

        <div className="flex items-center gap-6 meta text-mid">
          <span className="inline-flex items-center gap-1.5">
            <MessageSquare size={14} strokeWidth={1.5} />
            {comments.length} {comments.length === 1 ? "comment" : "comments"}
          </span>
          {item.target_quarter ? (
            <span>Target: {item.target_quarter}</span>
          ) : null}
        </div>
      </header>

      {item.description ? (
        <section className="mb-block">
          <h2 className="nav-label mb-3 text-mid">Description</h2>
          <Markdown>{item.description}</Markdown>
        </section>
      ) : null}

      {item.admin_notes ? (
        <section className="mb-block border-l-2 border-accent bg-rule/40 p-4">
          <h2 className="nav-label mb-2 text-mid">Note from the team</h2>
          <Markdown>{item.admin_notes}</Markdown>
        </section>
      ) : null}

      {dependsOn.length > 0 ? (
        <DependencySection title="Depends on" links={dependsOn} />
      ) : null}

      {blocks.length > 0 ? (
        <DependencySection title="Blocks" links={blocks} />
      ) : null}

      {item.dependency_notes &&
      dependsOn.length === 0 &&
      blocks.length === 0 ? (
        <section className="mb-block">
          <h2 className="nav-label mb-2 text-mid">Notes on dependencies</h2>
          <p className="meta text-mid">{item.dependency_notes}</p>
        </section>
      ) : null}

      <section className="mt-block border-t border-rule pt-block">
        <CommentThread
          itemId={item.id}
          initialComments={comments}
          user={user}
        />
      </section>
    </article>
  );
}

function DependencySection({
  title,
  links,
}: {
  title: string;
  links: DependencyLink[];
}) {
  return (
    <section className="mb-block">
      <h2 className="nav-label mb-3 text-mid">{title}</h2>
      <div className="flex flex-wrap gap-2">
        {links.map((link) => (
          <Link
            key={link.id}
            href={`/item/${link.slug}`}
            className="no-underline meta inline-flex items-center gap-1.5 border border-rule bg-bg px-2.5 py-1 text-ink-2 transition-colors hover:border-ink"
          >
            {link.title}
          </Link>
        ))}
      </div>
    </section>
  );
}
