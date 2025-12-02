"use client";

import { useState, useCallback } from "react";
import { Upload, FileText, X, Loader2, File, Globe } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useLanguage } from "@/app/providers/LanguageProvider";

interface UploadPdfProps {
  spaceId: string;
  onUploadComplete?: () => void;
}

export function UploadPdf({ spaceId, onUploadComplete }: UploadPdfProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const { lang, setLang } = useLanguage();

  const validateFile = (file: File): boolean => {
    setError("");

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
      "application/vnd.openxmlformats-officedocument.presentationml.presentation", // .pptx
      "application/msword", // .doc
      "application/vnd.ms-powerpoint", // .ppt
    ];

    if (!allowedTypes.includes(file.type)) {
      setError(
        "Formats acceptés : PDF, Word (.docx recommandé, .doc limité), PowerPoint (.pptx, .ppt)"
      );
      return false;
    }

    // Avertissement pour les anciens formats
    if (file.type === "application/msword" || file.name.endsWith(".doc")) {
      setError(
        "⚠️ Fichier .doc détecté : Conversion limitée. Recommandé : convertir en .docx dans Word"
      );
      // Permettre quand même l'upload mais avec avertissement
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      setError("Le fichier est trop volumineux (max 10MB)");
      return false;
    }

    return true;
  };

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && validateFile(droppedFile)) {
      setFile(droppedFile);
      // Supprimer l'extension pour le titre
      const nameWithoutExt = droppedFile.name.replace(/\.[^/.]+$/, "");
      setTitle(nameWithoutExt);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && validateFile(selectedFile)) {
      setFile(selectedFile);
      // Supprimer l'extension pour le titre
      const nameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, "");
      setTitle(nameWithoutExt);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setError("");

    try {
      let fileToUpload = file;

      // Convertir le fichier en PDF si ce n'est pas déjà un PDF
      if (file.type !== "application/pdf") {
        setProgress(10);

        const convertFormData = new FormData();
        convertFormData.append("file", file);

        const convertResponse = await fetch("/api/convert-to-pdf", {
          method: "POST",
          body: convertFormData,
        });

        if (!convertResponse.ok) {
          const data = await convertResponse.json();
          throw new Error(data.error || "Erreur lors de la conversion");
        }

        setProgress(40);

        // Créer un nouveau fichier PDF à partir de la réponse
        const pdfBlob = await convertResponse.blob();
        const fileName = `${file.name.replace(/\.[^/.]+$/, "")}.pdf`;

        // Créer un objet File compatible
        const pdfFile = Object.assign(pdfBlob, {
          name: fileName,
          lastModified: Date.now(),
        }) as File;

        fileToUpload = pdfFile;
      }

      const formData = new FormData();
      formData.append("file", fileToUpload);
      formData.append("title", title || file.name.replace(/\.[^/.]+$/, ""));
      formData.append("language", lang);

      // Simuler la progression
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await fetch(`/api/spaces/${spaceId}/notes`, {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Erreur lors de l'upload");
      }

      setProgress(100);

      // Réinitialiser
      setTimeout(() => {
        setFile(null);
        setTitle("");
        setProgress(0);
        onUploadComplete?.();
      }, 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur serveur");
    } finally {
      setUploading(false);
    }
  };

  const handleCancel = () => {
    setFile(null);
    setTitle("");
    setError("");
    setProgress(0);
  };

  return (
    <Card className="p-6">
      {!file ? (
        <div
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-primary/50"
          }`}
        >
          <Upload
            className={`h-12 w-12 mx-auto mb-4 ${
              isDragging ? "text-primary" : "text-muted-foreground"
            }`}
          />
          <h3 className="text-lg font-semibold mb-2">
            Glissez-déposez vos documents ici
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            ou cliquez pour sélectionner un fichier
          </p>
          <Input
            type="file"
            accept="application/pdf,.docx,.doc,.pptx,.ppt"
            onChange={handleFileSelect}
            className="hidden"
            id="pdf-upload"
          />
          <Button asChild variant="outline">
            <label htmlFor="pdf-upload" className="cursor-pointer">
              Sélectionner un fichier
            </label>
          </Button>
          <p className="text-xs text-muted-foreground mt-4">
            Formats acceptés : PDF, Word (.docx recommandé, .doc limité),
            PowerPoint (.pptx, .ppt)
          </p>
          <p className="text-xs text-muted-foreground">
            Taille maximale : 10MB • Les documents Word/PowerPoint seront
            convertis en PDF automatiquement
          </p>
          <p className="text-xs text-yellow-600 dark:text-yellow-400">
            💡 Pour une meilleure conversion, utilisez .docx plutôt que .doc
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div
              className={`h-12 w-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                file.type === "application/pdf"
                  ? "bg-red-100 dark:bg-red-900/20"
                  : file.type.includes("word") || file.type.includes("msword")
                  ? "bg-blue-100 dark:bg-blue-900/20"
                  : file.type.includes("presentation") ||
                    file.type.includes("powerpoint")
                  ? "bg-orange-100 dark:bg-orange-900/20"
                  : "bg-gray-100 dark:bg-gray-900/20"
              }`}
            >
              {file.type === "application/pdf" ? (
                <FileText className="h-6 w-6 text-red-600 dark:text-red-400" />
              ) : (
                <File
                  className={`h-6 w-6 ${
                    file.type.includes("word") || file.type.includes("msword")
                      ? "text-blue-600 dark:text-blue-400"
                      : file.type.includes("presentation") ||
                        file.type.includes("powerpoint")
                      ? "text-orange-600 dark:text-orange-400"
                      : "text-gray-600 dark:text-gray-400"
                  }`}
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{file.name}</p>
              <p className="text-sm text-muted-foreground">
                {(file.size / 1024 / 1024).toFixed(2)} MB
                {file.type !== "application/pdf" && (
                  <span className="ml-2 text-blue-600 dark:text-blue-400">
                    • Sera converti en PDF
                  </span>
                )}
              </p>
            </div>
            {!uploading && (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleCancel}
                className="flex-shrink-0"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="note-title">Titre de la note</Label>
            <Input
              id="note-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Titre de la note..."
              disabled={uploading}
            />
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />

              <select
                className="bg-transparent text-sm text-foreground focus:outline-none cursor-pointer"
                value={lang}
                onChange={(e) => setLang(e.target.value as "FR" | "EN" | "ES")}
              >
                <option value="FR">Français</option>
                <option value="EN">English</option>
                <option value="ES">Español</option>
              </select>
            </div>
          </div>

          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>
                  {file.type !== "application/pdf"
                    ? "Conversion et upload en cours..."
                    : "Upload en cours..."}
                </span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} />
              {file.type !== "application/pdf" && (
                <p className="text-xs text-muted-foreground">
                  🔄 Conversion automatique en PDF en cours...
                </p>
              )}
            </div>
          )}

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex gap-2">
            <Button
              onClick={handleUpload}
              disabled={uploading}
              className="flex-1"
            >
              {uploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Upload en cours...
                </>
              ) : (
                "Uploader"
              )}
            </Button>
            {!uploading && (
              <Button variant="outline" onClick={handleCancel}>
                Annuler
              </Button>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
