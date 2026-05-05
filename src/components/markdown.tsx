import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";

/**
 * Renders markdown safely. `rehype-sanitize` strips raw HTML / scripts.
 * Wrap in a `prose`-style container at the call site for vertical rhythm.
 */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="markdown space-y-4 leading-relaxed text-ink-2">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          h1: (props) => (
            <h2 className="mt-8 mb-3 font-mono text-xl font-semibold" {...props} />
          ),
          h2: (props) => (
            <h3 className="mt-6 mb-2 font-mono text-lg font-medium" {...props} />
          ),
          h3: (props) => (
            <h4 className="mt-4 mb-2 font-mono text-base font-medium" {...props} />
          ),
          p: (props) => <p {...props} />,
          ul: (props) => <ul className="list-disc pl-6 space-y-1" {...props} />,
          ol: (props) => <ol className="list-decimal pl-6 space-y-1" {...props} />,
          code: (props) => (
            <code
              className="font-mono text-sm bg-rule px-1 py-0.5"
              {...props}
            />
          ),
          pre: (props) => (
            <pre
              className="overflow-x-auto bg-rule p-4 font-mono text-sm"
              {...props}
            />
          ),
          a: (props) => (
            <a target="_blank" rel="noreferrer" {...props} />
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
