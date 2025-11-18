"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface YoutubeUploadFormProps {
  spaceId: string;
  onUploadComplete?: () => void;
}

export function YoutubeUploadForm({
  spaceId,
  onUploadComplete,
}: YoutubeUploadFormProps) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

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

      // Réinitialiser et notifier
      setUrl("");
      setTitle("");
      onUploadComplete?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="youtube-url">URL YouTube</Label>
        <Input
          id="youtube-url"
          type="url"
          placeholder="https://www.youtube.com/watch?v=..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={loading}
          required
        />
        <p className="text-xs text-muted-foreground">
          Collez l&apos;URL complète d&apos;une vidéo YouTube
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="youtube-note-title">Titre de la note (optionnel)</Label>
        <Input
          id="youtube-note-title"
          placeholder="Titre personnalisé..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={loading}
        />
        <p className="text-xs text-muted-foreground">
          Si vide, le titre de la vidéo sera utilisé
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-3">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Importation en cours...
            </>
          ) : (
            "Importer la transcription"
          )}
        </Button>
      </div>

      <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 p-3">
        <p className="text-xs text-blue-600 dark:text-blue-400">
          💡 Astuce : La vidéo doit avoir des sous-titres disponibles pour que
          la transcription fonctionne.
        </p>
      </div>
    </form>
  );
}
