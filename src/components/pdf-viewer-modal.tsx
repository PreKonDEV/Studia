"use client";

import { useState } from "react";
import { FileText, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface PdfViewerModalProps {
  noteId: string;
  spaceId: string;
  noteTitle: string;
}

export function PdfViewerModal({
  noteId,
  spaceId,
  noteTitle,
}: PdfViewerModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <FileText className="h-4 w-4" />
          Voir l'original
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-5xl max-h-[90vh] p-0">
        <DialogHeader className="p-6 pb-0">
          <div className="flex items-center justify-between">
            <DialogTitle>{noteTitle}</DialogTitle>
          </div>
        </DialogHeader>
        <div className="h-[calc(90vh-80px)] w-full">
          <iframe
            src={`/api/spaces/${spaceId}/notes/${noteId}`}
            className="w-full h-full border-0"
            title={noteTitle}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

