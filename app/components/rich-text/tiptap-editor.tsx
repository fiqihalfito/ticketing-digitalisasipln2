"use client";

import * as React from "react";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Code2,
  Italic,
  List,
  ListOrdered,
  Quote,
  Strikethrough,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { Separator } from "~/components/ui/separator";
import { emptyTiptapDoc, type TiptapDoc } from "~/lib/tiptap";
import { cn } from "~/lib/utils";

interface TiptapEditorProps {
  name?: string;
  placeholder?: string;
  initialContent?: TiptapDoc;
  resetKey?: string | number;
  minHeightClass?: string;
  onChangeJson?: (json: TiptapDoc) => void;
  ariaInvalid?: boolean;
}

export function TiptapEditor({
  name,
  placeholder = "Tulis detail atau pesan...",
  initialContent,
  resetKey,
  minHeightClass = "min-h-32",
  onChangeJson,
  ariaInvalid,
}: TiptapEditorProps) {
  const [serialized, setSerialized] = React.useState<string>(() =>
    JSON.stringify(initialContent ?? emptyTiptapDoc())
  );

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Placeholder.configure({
        placeholder,
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "underline underline-offset-2 text-primary",
        },
      }),
    ],
    content: initialContent ?? emptyTiptapDoc(),
    editorProps: {
      attributes: {
        class: cn(
          "prose prose-sm max-w-none px-3 py-2.5 text-sm outline-none focus:outline-none [&_p.is-editor-empty:first-child::before]:pointer-events-none [&_p.is-editor-empty:first-child::before]:float-left [&_p.is-editor-empty:first-child::before]:h-0 [&_p.is-editor-empty:first-child::before]:text-muted-foreground [&_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]",
          minHeightClass
        ),
      },
    },
    onUpdate: ({ editor: ed }) => {
      const json = ed.getJSON() as TiptapDoc;
      setSerialized(JSON.stringify(json));
      onChangeJson?.(json);
    },
  });

  React.useEffect(() => {
    if (editor && resetKey !== undefined) {
      const doc = emptyTiptapDoc();
      editor.commands.setContent(doc);
      setSerialized(JSON.stringify(doc));
      onChangeJson?.(doc);
    }
  }, [resetKey, editor]);

  return (
    <div
      data-invalid={ariaInvalid || undefined}
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-input bg-background transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30",
        ariaInvalid && "border-destructive ring-3 ring-destructive/20"
      )}
    >
      {name ? <input type="hidden" name={name} value={serialized} /> : null}

      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/40 px-2 py-1.5">
        <Button
          type="button"
          size="icon-xs"
          variant={editor?.isActive("bold") ? "secondary" : "ghost"}
          onClick={() => editor?.chain().focus().toggleBold().run()}
          aria-label="Bold"
        >
          <Bold />
        </Button>
        <Button
          type="button"
          size="icon-xs"
          variant={editor?.isActive("italic") ? "secondary" : "ghost"}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          aria-label="Italic"
        >
          <Italic />
        </Button>
        <Button
          type="button"
          size="icon-xs"
          variant={editor?.isActive("strike") ? "secondary" : "ghost"}
          onClick={() => editor?.chain().focus().toggleStrike().run()}
          aria-label="Strikethrough"
        >
          <Strikethrough />
        </Button>
        <Separator orientation="vertical" className="mx-1 h-4" />
        <Button
          type="button"
          size="icon-xs"
          variant={editor?.isActive("bulletList") ? "secondary" : "ghost"}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          aria-label="Bullet list"
        >
          <List />
        </Button>
        <Button
          type="button"
          size="icon-xs"
          variant={editor?.isActive("orderedList") ? "secondary" : "ghost"}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          aria-label="Ordered list"
        >
          <ListOrdered />
        </Button>
        <Button
          type="button"
          size="icon-xs"
          variant={editor?.isActive("blockquote") ? "secondary" : "ghost"}
          onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          aria-label="Quote"
        >
          <Quote />
        </Button>
        <Button
          type="button"
          size="icon-xs"
          variant={editor?.isActive("codeBlock") ? "secondary" : "ghost"}
          onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
          aria-label="Code block"
        >
          <Code2 />
        </Button>
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}
