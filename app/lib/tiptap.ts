export interface TiptapMark {
  type: string;
  attrs?: Record<string, unknown>;
}

export interface TiptapNode {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: TiptapMark[];
  content?: TiptapNode[];
}

export interface TiptapDoc {
  type: "doc";
  content: TiptapNode[];
}

export function emptyTiptapDoc(): TiptapDoc {
  return {
    type: "doc",
    content: [{ type: "paragraph" }],
  };
}

export function plainTextToTiptapDoc(text: string): TiptapDoc {
  const lines = text.split(/\r?\n/).filter((l) => l.length > 0);
  if (lines.length === 0) {
    return emptyTiptapDoc();
  }
  return {
    type: "doc",
    content: lines.map((line) => ({
      type: "paragraph",
      content: [{ type: "text", text: line }],
    })),
  };
}

export function parseTiptapJson(raw: unknown): TiptapDoc | null {
  let value = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) {
      return null;
    }
    try {
      value = JSON.parse(trimmed);
    } catch {
      return plainTextToTiptapDoc(trimmed);
    }
  }
  if (
    value &&
    typeof value === "object" &&
    (value as { type?: unknown }).type === "doc" &&
    Array.isArray((value as { content?: unknown }).content)
  ) {
    return value as TiptapDoc;
  }
  return null;
}

export function extractPlainText(node: unknown): string {
  if (!node || typeof node !== "object") {
    return "";
  }
  const n = node as TiptapNode;
  if (n.type === "text" && typeof n.text === "string") {
    return n.text;
  }
  if (n.type === "hardBreak") {
    return "\n";
  }
  if (!Array.isArray(n.content)) {
    return "";
  }
  const parts = n.content.map(extractPlainText);
  if (
    n.type === "doc" ||
    n.type === "paragraph" ||
    n.type === "heading" ||
    n.type === "blockquote" ||
    n.type === "codeBlock" ||
    n.type === "listItem"
  ) {
    return parts.join("") + (n.type === "doc" ? "" : " ");
  }
  return parts.join(" ");
}

export function isTiptapEmpty(doc: unknown): boolean {
  const parsed = parseTiptapJson(doc);
  if (!parsed) {
    return true;
  }
  return extractPlainText(parsed).trim().length === 0;
}
