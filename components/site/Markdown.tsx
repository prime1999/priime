import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renders Markdown with the site's reading styles. Raw HTML in posts is never executed. */
export default function Markdown({ children, className = "" }: { children: string; className?: string }) {
  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => <h2 className="mb-3 mt-8 font-display text-3xl font-semibold tracking-tight">{children}</h2>,
          h2: ({ children }) => <h2 className="mb-3 mt-9 font-display text-2xl font-semibold tracking-tight">{children}</h2>,
          h3: ({ children }) => <h3 className="mb-2 mt-7 font-display text-xl font-semibold">{children}</h3>,
          p: ({ children, node }) => {
            // A paragraph holding only an image becomes a figure below, and a figure can't sit inside a <p>.
            const kids = (node as { children?: { tagName?: string }[] } | undefined)?.children;
            if (kids?.length === 1 && kids[0].tagName === "img") return <>{children}</>;
            return <p className="my-4 leading-[1.75] text-fog/85">{children}</p>;
          },
          a: ({ href, children }) => (
            <a href={href} target={href?.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="text-sun underline underline-offset-4 hover:brightness-110">
              {children}
            </a>
          ),
          ul: ({ children }) => <ul className="my-4 list-disc space-y-1.5 pl-6 text-fog/85 marker:text-fog/40">{children}</ul>,
          ol: ({ children }) => <ol className="my-4 list-decimal space-y-1.5 pl-6 text-fog/85 marker:text-fog/40">{children}</ol>,
          blockquote: ({ children }) => <blockquote className="my-6 border-l-2 border-sun pl-5 text-fog/75 [&>p]:my-2">{children}</blockquote>,
          hr: () => <hr className="my-8 border-white/10" />,
          img: ({ src, alt, title }) => (
            // Write ![what the picture shows](/illustrations/name.svg "A short caption") in a post.
            <figure className="my-7">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={typeof src === "string" ? src : ""} alt={alt ?? ""} loading="lazy" className="mx-auto w-full max-w-[640px] rounded-xl border border-white/10" />
              {title && <figcaption className="mt-2.5 text-center text-sm text-fog/55">{title}</figcaption>}
            </figure>
          ),
          pre: ({ children }) => (
            <pre className="my-5 overflow-x-auto rounded-lg border border-white/10 bg-black/40 p-4 font-mono text-[13px] leading-relaxed">{children}</pre>
          ),
          code: ({ children }) => {
            const block = /\n/.test(String(children));
            return block ? <code>{children}</code> : <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em]">{children}</code>;
          },
          table: ({ children }) => (
            <div className="my-5 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">{children}</table>
            </div>
          ),
          th: ({ children }) => <th className="border-b border-white/20 px-3 py-2 font-semibold">{children}</th>,
          td: ({ children }) => <td className="border-b border-white/10 px-3 py-2 text-fog/80">{children}</td>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
