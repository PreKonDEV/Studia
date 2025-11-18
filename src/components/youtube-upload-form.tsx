"use client";

import { useState } from "react";
import { Loader2, Sparkles, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type ProcessStep = 'idle' | 'importing' | 'imported' | 'generating' | 'completed' | 'error';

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
  const [error, setError] = useState("");
  const [currentStep, setCurrentStep] = useState<ProcessStep>('idle');

  const importYoutube = async () => {
    if (!url.trim()) {
      setError("Veuillez entrer une URL YouTube");
      return null;
    }

    setCurrentStep('importing');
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

      const data = await response.json();
      setCurrentStep('imported');
      return data.id;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur serveur");
      setCurrentStep('error');
      return null;
    }
  };

  const handleCancel = () => {
    setUrl("");
    setTitle("");
    setError("");
    setCurrentStep('idle');
  };

  const handleGenerate = async () => {
    setError("");

    try {
      // Étape 1: Importer la transcription YouTube
      const noteId = await importYoutube();
      
      if (!noteId) {
        throw new Error('Erreur lors de l\'import YouTube');
      }

      // Étape 2: Générer les notes avec l'IA
      setCurrentStep('generating');
      const response = await fetch('/api/ai/generate-notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ noteId }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Erreur lors de la génération');
      }

      setCurrentStep('completed');
      toast.success('Notes générées avec succès!');
      
      // Attendre un peu pour montrer le succès, puis fermer
      setTimeout(() => {
        handleCancel();
        onUploadComplete?.();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur serveur');
      setCurrentStep('error');
      toast.error(err instanceof Error ? err.message : 'Erreur');
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="youtube-url">URL YouTube</Label>
        <Input
          id="youtube-url"
          type="url"
          placeholder="https://www.youtube.com/watch?v=..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={currentStep !== 'idle'}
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
          disabled={currentStep !== 'idle'}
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

      {/* Affichage des étapes de progression */}
      {currentStep !== 'idle' && currentStep !== 'error' && (
        <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
          <h4 className="text-sm font-medium mb-3">Progression :</h4>
          
          {/* Étape 1: Import YouTube */}
          <div className="flex items-center gap-3">
            {currentStep === 'importing' ? (
              <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
            ) : ['imported', 'generating', 'completed'].includes(currentStep) ? (
              <Check className="h-5 w-5 text-green-500" />
            ) : (
              <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
            )}
            <span className={`text-sm ${
              ['imported', 'generating', 'completed'].includes(currentStep)
                ? 'text-foreground font-medium'
                : currentStep === 'importing'
                ? 'text-blue-500 font-medium'
                : 'text-muted-foreground'
            }`}>
              Import de la transcription YouTube
            </span>
          </div>

          {/* Étape 2: Génération */}
          <div className="flex items-center gap-3">
            {currentStep === 'generating' ? (
              <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
            ) : currentStep === 'completed' ? (
              <Check className="h-5 w-5 text-green-500" />
            ) : (
              <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
            )}
            <span className={`text-sm ${
              currentStep === 'completed'
                ? 'text-foreground font-medium'
                : currentStep === 'generating'
                ? 'text-blue-500 font-medium'
                : 'text-muted-foreground'
            }`}>
              Génération des notes avec l'IA
            </span>
          </div>
        </div>
      )}

      {currentStep === 'idle' && (
        <>
          <Button
            onClick={handleGenerate}
            disabled={!url.trim()}
            className="w-full gap-2"
          >
            <Sparkles className="h-4 w-4" />
            Importer et Générer des notes
          </Button>

          <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 p-3">
            <p className="text-xs text-blue-600 dark:text-blue-400">
              💡 La vidéo doit avoir des sous-titres disponibles. La transcription sera importée et des notes seront générées automatiquement avec l'IA.
            </p>
          </div>

          <Button variant="outline" onClick={handleCancel} className="w-full">
            Annuler
          </Button>
        </>
      )}
    </div>
  );
}
