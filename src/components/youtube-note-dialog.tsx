"use client";

import { useState } from "react";
import { Youtube, Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface YoutubeNoteDialogProps {
  spaceId: string;
  onUploadComplete?: () => void;
}

export function YoutubeNoteDialog({
  spaceId,
  onUploadComplete,
}: YoutubeNoteDialogProps) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!url.trim()) {
      setError("Veuillez entrer une URL YouTube");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/spaces/${spaceId}/youtube`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: url.trim(),
          title: title.trim() || undefined,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Erreur lors de l'importation");
      }

      // Réinitialiser et fermer
      setUrl("");
      setTitle("");
      setOpen(false);
      onUploadComplete?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!loading) {
      setOpen(newOpen);
      if (!newOpen) {
        // Réinitialiser les champs quand le dialog se ferme
        setUrl("");
        setTitle("");
        setError("");
      }
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Youtube className="h-4 w-4" />
          Importer depuis YouTube
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Importer une vidéo YouTube</AlertDialogTitle>
          <AlertDialogDescription>
            Entrez l&apos;URL d&apos;une vidéo YouTube pour importer sa
            transcription comme note.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="youtube-url">URL YouTube</Label>
            <Input
              id="youtube-url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="note-title">Titre de la note (optionnel)</Label>
            <Input
              id="note-title"
              placeholder="Titre personnalisé..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
            />
            <p className="text-xs text-muted-foreground">
              Si vide, le titre de la vidéo sera utilisé
            </p>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Annuler</AlertDialogCancel>
          <AlertDialogAction onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Importation...
              </>
            ) : (
              "Importer"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
