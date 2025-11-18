"use client";

import { useMemo } from "react";
import MarkdownIt from "markdown-it";

interface MarkdownNoteViewerProps {
  content: string;
}

export function MarkdownNoteViewer({ content }: MarkdownNoteViewerProps) {
  const md = useMemo(() => {
    return new MarkdownIt({
      html: true,
      linkify: true,
      typographer: true,
      breaks: true,
    });
  }, []);

  const htmlContent = useMemo(() => {
    return md.render(content);
  }, [content, md]);

  return (
    <div 
      className="prose prose-slate dark:prose-invert max-w-none"
      dangerouslySetInnerHTML={{ __html: htmlContent }}
    />
  );
}

