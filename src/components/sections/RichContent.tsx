/**
 * Renders a Tiptap JSON document from a whitelist of nodes and marks.
 * Text is escaped by React; links only allow http(s), mailto, tel and site paths;
 * images only allow files uploaded to the CMS.
 */
import type { ReactNode } from "react";

type Mark = { type: string; attrs?: Record<string, unknown> };
type Node = { type: string; text?: string; marks?: Mark[]; attrs?: Record<string, unknown>; content?: Node[] };

const safeHref = (h: unknown) => {
  const v = typeof h === "string" ? h.trim() : "";
  return /^(https?:\/\/|mailto:|tel:|\/)/i.test(v) ? v : null;
};
const safeImg = (s: unknown) => (typeof s === "string" && /^\/(api\/media\/|images\/)/.test(s) ? s : null);

function renderText(n: Node, key: number): ReactNode {
  let el: ReactNode = n.text ?? "";
  for (const m of n.marks ?? []) {
    if (m.type === "bold") el = <strong>{el}</strong>;
    else if (m.type === "italic") el = <em>{el}</em>;
    else if (m.type === "underline") el = <u>{el}</u>;
    else if (m.type === "link") {
      const href = safeHref(m.attrs?.href);
      if (href) {
        const external = /^https?:\/\//i.test(href) && !href.includes("noscova");
        el = <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{el}</a>;
      }
    }
  }
  return <span key={key}>{el}</span>;
}

function render(nodes: Node[] | undefined): ReactNode[] {
  return (nodes ?? []).map((n, i) => {
    const kids = render(n.content);
    switch (n.type) {
      case "text": return renderText(n, i);
      case "paragraph": return <p key={i}>{kids}</p>;
      case "heading": return Number(n.attrs?.level) === 3 ? <h3 key={i}>{kids}</h3> : <h2 key={i}>{kids}</h2>;
      case "bulletList": return <ul key={i}>{kids}</ul>;
      case "orderedList": return <ol key={i}>{kids}</ol>;
      case "listItem": return <li key={i}>{kids}</li>;
      case "blockquote": return <blockquote key={i}>{kids}</blockquote>;
      case "hardBreak": return <br key={i} />;
      case "image": {
        const src = safeImg(n.attrs?.src);
        if (!src) return null;
        const caption = typeof n.attrs?.title === "string" ? n.attrs.title : "";
        return (
          <figure key={i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={String(n.attrs?.alt ?? caption ?? "")} loading="lazy" />
            {caption && <figcaption>{caption}</figcaption>}
          </figure>
        );
      }
      default: return null;
    }
  });
}

export function RichContent({ doc, className }: { doc: unknown; className?: string }) {
  const d = doc as Node | undefined;
  if (!d || d.type !== "doc") return null;
  return <div className={className}>{render(d.content)}</div>;
}
