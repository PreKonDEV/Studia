"use client";

import { useState, useCallback } from "react";
import { Upload, FileText, X, Loader2, File, Eye, Sparkles, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type ProcessStep = 'idle' | 'extracting' | 'extracted' | 'uploading' | 'uploaded' | 'generating' | 'completed' | 'error';

interface FileUploadFormProps {
  spaceId: string;
  onUploadComplete?: () => void;
}

export function FileUploadForm({
  spaceId,
  onUploadComplete,
}: FileUploadFormProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [currentStep, setCurrentStep] = useState<ProcessStep>('idle');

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

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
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
    },
    []
  );

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && validateFile(selectedFile)) {
      setFile(selectedFile);
      // Supprimer l'extension pour le titre
      const nameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, "");
      setTitle(nameWithoutExt);
    }
  };

  const extractTextFromPDF = async (pdfFile: File): Promise<string> => {
    // TEMPORAIREMENT DÉSACTIVÉ: pdfjs-dist cause des erreurs webpack dans Next.js 15
    // Solution temporaire: envoyer le PDF au serveur sans extraction préalable
    // Le serveur essaiera d'extraire avec pdf-parse
    console.log('⚠️ Extraction côté client désactivée temporairement');
    console.log('Le serveur va tenter l\'extraction avec pdf-parse...');
    return '';
  };

  const uploadFile = async () => {
    if (!file) return null;

    setError("");

    try {
      let fileToUpload = file;
      let extractedText = '';

      console.log('🔄 Début du processus d\'upload:', {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        spaceId: spaceId
      });

      // Convertir le fichier en PDF si ce n'est pas déjà un PDF
      if (file.type !== "application/pdf") {
        console.log('🔄 Conversion en PDF requise pour:', file.type);
        const convertFormData = new FormData();
        convertFormData.append("file", file);

        const convertResponse = await fetch("/api/convert-to-pdf", {
          method: "POST",
          body: convertFormData,
        });

        if (!convertResponse.ok) {
          const data = await convertResponse.json();
          console.error('❌ Erreur de conversion:', data);
          throw new Error(data.error || "Erreur lors de la conversion du fichier");
        }

        // Créer un nouveau fichier PDF à partir de la réponse
        const pdfBlob = await convertResponse.blob();
        const fileName = `${file.name.replace(/\.[^/.]+$/, "")}.pdf`;

        // Créer un objet File compatible
        const pdfFile = Object.assign(pdfBlob, {
          name: fileName,
          lastModified: Date.now(),
        }) as File;

        fileToUpload = pdfFile;
        console.log('✅ Conversion réussie, nouveau fichier:', fileName);
      }

      // Extraire le texte côté client
      console.log('Tentative d\'extraction côté client...');
      extractedText = await extractTextFromPDF(fileToUpload);
      console.log('Résultat extraction client:', extractedText.length, 'caractères');

      // Upload du fichier
      setCurrentStep('uploading');
      console.log('🔄 Préparation de l\'upload vers:', `/api/spaces/${spaceId}/notes`);
      
      const formData = new FormData();
      formData.append("file", fileToUpload);
      formData.append("title", title || file.name.replace(/\.[^/.]+$/, ""));
      formData.append("extractedText", extractedText);

      console.log('🔄 Envoi de la requête d\'upload...');
      const response = await fetch(`/api/spaces/${spaceId}/notes`, {
        method: "POST",
        body: formData,
      });

      console.log('📝 Réponse upload reçue:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        url: response.url
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = { error: `Erreur HTTP ${response.status}: ${response.statusText}` };
        }
        console.error('❌ Erreur de l\'API d\'upload:', errorData);
        throw new Error(errorData.error || "Erreur lors de l'upload du fichier vers le serveur");
      }

      const data = await response.json();
      console.log('✅ Upload réussi, note créée:', data.id);
      setCurrentStep('uploaded');
      return data.id;
    } catch (err) {
      console.error('❌ Erreur dans uploadFile:', err);
      const errorMessage = err instanceof Error ? err.message : "Erreur serveur inconnue";
      console.error('❌ Message d\'erreur:', errorMessage);
      setError(errorMessage);
      setCurrentStep('error');
      return null;
    }
  };

  const handleCancel = () => {
    setFile(null);
    setTitle("");
    setError("");
    setCurrentStep('idle');
  };

  const handleVisualize = async () => {
    if (!file) return;

    // Upload le fichier sans génération
    const noteId = await uploadFile();
    
    if (noteId) {
      toast.success("Document enregistré avec succès!");
      handleCancel();
      onUploadComplete?.();
    }
  };

  const handleGenerate = async () => {
    if (!file) return;

    setError("");

    try {
      // Étape 1: Upload du fichier avec extraction
      const noteId = await uploadFile();
      
      if (!noteId) {
        throw new Error('L\'upload du fichier a échoué. Vérifiez le format du fichier et votre connexion.');
      }

      // Étape 2: Génération avec l'IA
      setCurrentStep('generating');
      console.log('🤖 Début de la génération de notes pour noteId:', noteId);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 120000); // 2 minutes timeout
      
      const response = await fetch('/api/ai/generate-notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ noteId }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      console.log('📝 Réponse génération reçue:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      if (!response.ok) {
        const data = await response.json();
        console.error('❌ Erreur de génération:', data);
        throw new Error(data.error || 'Erreur lors de la génération des notes par l\'IA');
      }

      console.log('✅ Génération réussie');
      setCurrentStep('completed');
      toast.success('Notes générées avec succès!');
      
      // Attendre un peu pour montrer le succès, puis fermer
      setTimeout(() => {
        handleCancel();
        onUploadComplete?.();
      }, 1500);
    } catch (err) {
      console.error('❌ Erreur dans handleGenerate:', err);
      
      let errorMessage = 'Erreur serveur';
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          errorMessage = 'La génération de notes a pris trop de temps (>2 min). Vérifiez si la note a été créée dans l\'espace.';
        } else {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
      setCurrentStep('error');
      toast.error(errorMessage);
    }
  };

  return (
    <div className="space-y-4">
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
            id="file-upload-input"
          />
          <Button asChild variant="outline">
            <label htmlFor="file-upload-input" className="cursor-pointer">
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
              className={`h-12 w-12 rounded-lg flex items-center justify-center shrink-0 ${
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
            {currentStep === 'idle' && (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleCancel}
                className="shrink-0"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="file-note-title">Titre de la note</Label>
            <Input
              id="file-note-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Titre de la note..."
              disabled={currentStep !== 'idle'}
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          {/* Affichage des étapes de progression */}
          {currentStep !== 'idle' && currentStep !== 'error' && (
            <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
              <h4 className="text-sm font-medium mb-3">Progression :</h4>
              
              {/* Étape 1: Extraction */}
              <div className="flex items-center gap-3">
                {currentStep === 'extracting' ? (
                  <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                ) : ['extracted', 'uploading', 'uploaded', 'generating', 'completed'].includes(currentStep) ? (
                  <Check className="h-5 w-5 text-green-500" />
                ) : (
                  <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
                )}
                <span className={`text-sm ${
                  ['extracted', 'uploading', 'uploaded', 'generating', 'completed'].includes(currentStep)
                    ? 'text-foreground font-medium'
                    : currentStep === 'extracting'
                    ? 'text-blue-500 font-medium'
                    : 'text-muted-foreground'
                }`}>
                  Extraction du texte
                </span>
              </div>

              {/* Étape 2: Upload */}
              <div className="flex items-center gap-3">
                {currentStep === 'uploading' ? (
                  <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                ) : ['uploaded', 'generating', 'completed'].includes(currentStep) ? (
                  <Check className="h-5 w-5 text-green-500" />
                ) : (
                  <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
                )}
                <span className={`text-sm ${
                  ['uploaded', 'generating', 'completed'].includes(currentStep)
                    ? 'text-foreground font-medium'
                    : currentStep === 'uploading'
                    ? 'text-blue-500 font-medium'
                    : 'text-muted-foreground'
                }`}>
                  Enregistrement du document
                </span>
              </div>

              {/* Étape 3: Génération (seulement pour Générer) */}
              {(currentStep === 'generating' || currentStep === 'completed') && (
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
              )}
            </div>
          )}

          {currentStep === 'idle' && (
            <>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Choisissez comment traiter ce document :
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    onClick={handleVisualize}
                    disabled={currentStep !== 'idle'}
                    className="gap-2"
                  >
                    <Eye className="h-4 w-4" />
                    Visualiser
                  </Button>
                  <Button
                    onClick={handleGenerate}
                    disabled={currentStep !== 'idle'}
                    className="gap-2"
                  >
                    <Sparkles className="h-4 w-4" />
                    Générer
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground space-y-1 pt-2">
                  <p>• <strong>Visualiser</strong> : Enregistre le PDF pour consultation ultérieure</p>
                  <p>• <strong>Générer</strong> : Enregistre et crée des notes structurées avec l'IA</p>
                </div>
              </div>

              <Button variant="outline" onClick={handleCancel} className="w-full">
                Annuler
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
