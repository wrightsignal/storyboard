"use client";

import { useState } from "react";
import { Pin, Reply, Shield } from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import type { CommentWithAuthor } from "@/lib/queries";
import { Markdown } from "@/components/markdown";
import { CommentForm } from "./comment-form";

function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diff = Math.max(0, now - then);
  const min = Math.floor(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  const month = Math.floor(day / 30);
  if (month < 12) return `${month}mo ago`;
  return `${Math.floor(month / 12)}y ago`;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function CommentItem({
  comment,
  replies,
  itemId,
  user,
  depth = 0,
}: {
  comment: CommentWithAuthor;
  replies: CommentWithAuthor[];
  itemId: string;
  user: SessionUser | null;
  depth?: number;
}) {
  const [replying, setReplying] = useState(false);
  const author = comment.author;
  const displayName = author?.display_name || "Anonymous";
  const avatar = author?.avatar_url;
  const isAdmin = comment.is_admin || author?.is_admin;

  return (
    <div
      className={
        "py-4 " +
        (depth > 0 ? "border-l border-rule pl-4 ml-1.5" : "border-b border-rule")
      }
    >
      <div className="flex items-start gap-3">
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatar}
            alt={displayName}
            width={28}
            height={28}
            className="rounded-full border border-rule"
          />
        ) : (
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full bg-rule text-ink-2 meta"
            aria-hidden
          >
            {initials(displayName) || "?"}
          </span>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm text-ink">{displayName}</span>
            {isAdmin ? (
              <span className="meta inline-flex items-center gap-1 border border-accent px-1.5 py-0.5 text-accent">
                <Shield size={11} strokeWidth={1.5} />
                Team
              </span>
            ) : null}
            {comment.is_pinned ? (
              <span className="meta inline-flex items-center gap-1 text-warning">
                <Pin size={11} strokeWidth={1.5} />
                Pinned
              </span>
            ) : null}
            <span className="meta text-mid">
              {timeAgo(comment.created_at)}
            </span>
          </div>
          <div className="mt-2 text-sm">
            <Markdown>{comment.body}</Markdown>
          </div>
          {user && depth === 0 ? (
            <div className="mt-2">
              {replying ? (
                <CommentForm
                  itemId={itemId}
                  parentId={comment.id}
                  userId={user.id}
                  isAdmin={user.isAdmin}
                  onCancel={() => setReplying(false)}
                  placeholder={`Reply to ${displayName}...`}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setReplying(true)}
                  className="meta inline-flex items-center gap-1 text-mid hover:text-ink"
                >
                  <Reply size={12} strokeWidth={1.5} />
                  Reply
                </button>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {replies.length > 0 ? (
        <div className="mt-2 ml-10">
          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              replies={[]}
              itemId={itemId}
              user={user}
              depth={depth + 1}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
