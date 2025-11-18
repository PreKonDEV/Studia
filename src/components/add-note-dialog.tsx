"use client";

import { useState } from "react";
import { Plus, FileUp, Youtube } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileUploadForm } from "@/components/file-upload-form";
import { YoutubeUploadForm } from "@/components/youtube-upload-form";

interface AddNoteDialogProps {
  spaceId: string;
  onUploadComplete?: () => void;
}

export function AddNoteDialog({
  spaceId,
  onUploadComplete,
}: AddNoteDialogProps) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("file");

  const handleComplete = () => {
    setOpen(false);
    onUploadComplete?.();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Ajouter une note
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ajouter une nouvelle note</DialogTitle>
          <DialogDescription>
            Choisissez comment vous souhaitez ajouter du contenu à votre espace.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="file" className="gap-2">
              <FileUp className="h-4 w-4" />
              Fichier
            </TabsTrigger>
            <TabsTrigger value="youtube" className="gap-2">
              <Youtube className="h-4 w-4" />
              YouTube
            </TabsTrigger>
            {/* Future tabs can be added here easily:
            <TabsTrigger value="url" className="gap-2">
              <Link className="h-4 w-4" />
              URL
            </TabsTrigger>
            <TabsTrigger value="text" className="gap-2">
              <FileText className="h-4 w-4" />
              Texte
            </TabsTrigger>
            */}
          </TabsList>

          <TabsContent value="file" className="mt-6">
            <FileUploadForm
              spaceId={spaceId}
              onUploadComplete={handleComplete}
            />
          </TabsContent>

          <TabsContent value="youtube" className="mt-6">
            <YoutubeUploadForm
              spaceId={spaceId}
              onUploadComplete={handleComplete}
            />
          </TabsContent>

          {/* Future content tabs can be added here */}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
