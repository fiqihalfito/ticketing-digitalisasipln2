import * as React from "react";
import {
  parseTiptapJson,
  type TiptapMark,
  type TiptapNode,
} from "~/lib/tiptap";

function renderMarks(
  text: string,
  marks: TiptapMark[] | undefined,
  keyPrefix: string
): React.ReactNode {
  if (!marks || marks.length === 0) {
    return text;
  }

  return marks.reduce<React.ReactNode>((acc, mark, idx) => {
    const key = `${keyPrefix}-m-${idx}`;
    switch (mark.type) {
      case "bold":
        return <strong key={key} className="font-semibold">{acc}</strong>;
      case "italic":
        return <em key={key}>{acc}</em>;
      case "strike":
        return <s key={key}>{acc}</s>;
      case "code":
        return (
          <code
            key={key}
            className="rounded bg-muted px-1 py-0.5 font-mono text-xs"
          >
            {acc}
          </code>
        );
      case "link": {
        const href =
          typeof mark.attrs?.href === "string" ? mark.attrs.href : "#";
        const safeHref =
          href.startsWith("http://") ||
          href.startsWith("https://") ||
          href.startsWith("/")
            ? href
            : "#";
        return (
          <a
            key={key}
            href={safeHref}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2"
          >
            {acc}
          </a>
        );
      }
      default:
        return acc;
    }
  }, text);
}

function renderNode(node: TiptapNode, key: string): React.ReactNode {
  const children = node.content?.map((child, idx) =>
    renderNode(child, `${key}-${idx}`)
  );

  switch (node.type) {
    case "doc":
      return <div className="flex flex-col gap-2 text-sm leading-relaxed">{children}</div>;
    case "paragraph":
      if (!children || children.length === 0) {
        return <p key={key} className="min-h-4" />;
      }
      return <p key={key}>{children}</p>;
    case "heading": {
      const level = Number(node.attrs?.level ?? 3);
      if (level <= 2) {
        return (
          <h3 key={key} className="text-base font-semibold">
            {children}
          </h3>
        );
      }
      return (
        <h4 key={key} className="text-sm font-semibold">
          {children}
        </h4>
      );
    }
    case "bulletList":
      return (
        <ul key={key} className="flex list-disc flex-col gap-1 pl-5">
          {children}
        </ul>
      );
    case "orderedList":
      return (
        <ol key={key} className="flex list-decimal flex-col gap-1 pl-5">
          {children}
        </ol>
      );
    case "listItem":
      return <li key={key}>{children}</li>;
    case "blockquote":
      return (
        <blockquote
          key={key}
          className="border-l-2 border-border pl-3 italic opacity-90"
        >
          {children}
        </blockquote>
      );
    case "codeBlock":
      return (
        <pre
          key={key}
          className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs text-foreground"
        >
          <code>{children}</code>
        </pre>
      );
    case "hardBreak":
      return <br key={key} />;
    case "text":
      return (
        <React.Fragment key={key}>
          {renderMarks(node.text ?? "", node.marks, key)}
        </React.Fragment>
      );
    default:
      return children ? <span key={key}>{children}</span> : null;
  }
}

export function TiptapRenderer({ content }: { content: unknown }) {
  const doc = parseTiptapJson(content);
  if (!doc) {
    return null;
  }
  return <>{renderNode(doc, "doc")}</>;
}
