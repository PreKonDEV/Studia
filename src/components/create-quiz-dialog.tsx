"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ListChecks, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";

const MAX_TOTAL_QUESTIONS = 20;

const DIFFICULTIES = [
  { value: "easy", label: "Facile" },
  { value: "medium", label: "Moyen" },
  { value: "difficult", label: "Difficile" },
  { value: "expert", label: "Expert" },
];

const LANGUAGES = [
  { value: "FR", label: "Français" },
  { value: "EN", label: "English" },
  { value: "ES", label: "Español" },
];

const ACADEMIC_LEVELS = [
  { value: "primary", label: "Primaire" },
  { value: "elementary", label: "Secondaire" },
  { value: "collegial", label: "Collégial" },
  { value: "bachelor", label: "Baccalauréat" },
  { value: "master", label: "Maîtrise" },
  { value: "doctorate", label: "Doctorat" },
];

type QuestionCounts = {
  multipleChoice: number;
  shortAnswer: number;
  trueFalse: number;
  longAnswer: number;
};

type CreateQuizDialogProps = {
  spaceId: string;
  noteId?: string;
  noteName?: string;
  spaceName?: string;
  onQuizCreated?: () => void;
};

export type QuizFormData = {
  name: string;
  description: string;
  difficulty: string;
  language: string;
  academicLevel: string;
  questionCounts: QuestionCounts;
  spaceId: string;
  noteId?: string;
};

export function CreateQuizDialog({
  spaceId,
  noteId,
  noteName,
  spaceName,
  onQuizCreated,
}: CreateQuizDialogProps) {
  const router = useRouter();
  const { lang: globalLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [language, setLanguage] = useState(globalLang);
  const [academicLevel, setAcademicLevel] = useState("collegial");
  const [questionCounts, setQuestionCounts] = useState<QuestionCounts>({
    multipleChoice: 5,
    shortAnswer: 0,
    trueFalse: 0,
    longAnswer: 0,
  });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalQuestions =
    questionCounts.multipleChoice +
    questionCounts.shortAnswer +
    questionCounts.trueFalse +
    questionCounts.longAnswer;

  const remainingQuestions = MAX_TOTAL_QUESTIONS - totalQuestions;

  const handleSliderChange = (key: keyof QuestionCounts, value: number[]) => {
    const newValue = value[0];
    const currentValue = questionCounts[key];
    const otherTotal = totalQuestions - currentValue;
    const maxAllowed = MAX_TOTAL_QUESTIONS - otherTotal;

    setQuestionCounts((prev) => ({
      ...prev,
      [key]: Math.min(newValue, maxAllowed),
    }));
  };

  useEffect(() => {
    // Keep dialog language in sync with global selection
    setLanguage(globalLang);
  }, [globalLang]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setDifficulty("medium");
    setLanguage(globalLang);
    setAcademicLevel("collegial");
    setQuestionCounts({
      multipleChoice: 5,
      shortAnswer: 0,
      trueFalse: 0,
      longAnswer: 0,
    });
    setError(null);
  };

  const handleSubmit = async () => {
    if (!name.trim() || totalQuestions === 0) return;

    setCreating(true);
    setError(null);

    try {
      const response = await fetch(`/api/spaces/${spaceId}/quizzes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          difficulty,
          language,
          academicLevel,
          noteId: noteId || null,
          questionCounts,
        }),
      });

      if (response.ok) {
        const quiz = await response.json();
        resetForm();
        setOpen(false);

        if (onQuizCreated) {
          onQuizCreated();
        }

        // Navigate to the quiz start page
        router.push(`/dashboard/${spaceId}/quiz/${quiz.id}`);
      } else {
        const data = await response.json();
        setError(data.error || "Erreur lors de la création du quiz");
      }
    } catch (err) {
      console.error("Error creating quiz:", err);
      setError("Erreur de connexion. Veuillez réessayer.");
    } finally {
      setCreating(false);
    }
  };

  const isFormValid = name.trim() !== "" && totalQuestions > 0;

  const sourceLabel = noteId
    ? `Quiz basé sur: ${noteName || "Document"}`
    : `Quiz basé sur l'espace: ${spaceName || "Espace"}`;

  return (
    <AlertDialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) {
          setError(null);
        }
      }}
    >
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          title={
            noteId
              ? "Créer un quiz à partir de ce document"
              : "Créer un quiz à partir de l'espace"
          }
        >
          <ListChecks className="h-4 w-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <ListChecks className="h-5 w-5" />
            Créer un Quiz
          </AlertDialogTitle>
          <AlertDialogDescription>{sourceLabel}</AlertDialogDescription>
        </AlertDialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-6 py-4">
          {/* Quiz Name */}
          <div className="space-y-2">
            <Label htmlFor="quiz-name">Nom du quiz *</Label>
            <Input
              id="quiz-name"
              placeholder="Ex: Quiz de révision - Chapitre 1"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={creating}
            />
          </div>

          {/* Quiz Description */}
          <div className="space-y-2">
            <Label htmlFor="quiz-description">Description</Label>
            <Textarea
              id="quiz-description"
              placeholder="Description optionnelle du quiz..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              disabled={creating}
            />
          </div>

          {/* Difficulty Select */}
          <div className="space-y-2">
            <Label htmlFor="difficulty">Difficulté</Label>
            <Select
              value={difficulty}
              onValueChange={setDifficulty}
              disabled={creating}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sélectionner la difficulté" />
              </SelectTrigger>
              <SelectContent>
                {DIFFICULTIES.map((d) => (
                  <SelectItem key={d.value} value={d.value}>
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Langage Select */}
          <div className="space-y-2">
            <Label htmlFor="language">Langue</Label>
            <Select
              value={language}
              onValueChange={setLanguage}
              disabled={creating}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sélectionner la langue voulue pour le quizz" />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((l) => (
                  <SelectItem key={l.value} value={l.value}>
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Academic Level Radio Group */}
          <div className="space-y-3">
            <Label>Niveau académique</Label>
            <RadioGroup
              value={academicLevel}
              onValueChange={setAcademicLevel}
              className="grid grid-cols-2 gap-3 sm:grid-cols-3"
              disabled={creating}
            >
              {ACADEMIC_LEVELS.map((level) => (
                <div key={level.value} className="flex items-center space-x-2">
                  <RadioGroupItem
                    value={level.value}
                    id={level.value}
                    disabled={creating}
                  />
                  <Label
                    htmlFor={level.value}
                    className="font-normal cursor-pointer"
                  >
                    {level.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Question Count Sliders */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Nombre de questions par type</Label>
              <span
                className={`text-sm font-medium ${
                  totalQuestions === MAX_TOTAL_QUESTIONS
                    ? "text-orange-500"
                    : "text-muted-foreground"
                }`}
              >
                Total: {totalQuestions} / {MAX_TOTAL_QUESTIONS}
              </span>
            </div>

            {/* Multiple Choice Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Choix multiples</span>
                <span className="font-medium">
                  {questionCounts.multipleChoice}
                </span>
              </div>
              <Slider
                value={[questionCounts.multipleChoice]}
                onValueChange={(value) =>
                  handleSliderChange("multipleChoice", value)
                }
                max={MAX_TOTAL_QUESTIONS}
                min={0}
                step={1}
                disabled={creating}
              />
            </div>

            {/* Short Answer Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Réponse courte</span>
                <span className="font-medium">
                  {questionCounts.shortAnswer}
                </span>
              </div>
              <Slider
                value={[questionCounts.shortAnswer]}
                onValueChange={(value) =>
                  handleSliderChange("shortAnswer", value)
                }
                max={MAX_TOTAL_QUESTIONS}
                min={0}
                step={1}
                disabled={creating}
              />
            </div>

            {/* True/False Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Vrai ou Faux</span>
                <span className="font-medium">{questionCounts.trueFalse}</span>
              </div>
              <Slider
                value={[questionCounts.trueFalse]}
                onValueChange={(value) =>
                  handleSliderChange("trueFalse", value)
                }
                max={MAX_TOTAL_QUESTIONS}
                min={0}
                step={1}
                disabled={creating}
              />
            </div>

            {/* Long Answer Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Réponse longue</span>
                <span className="font-medium">{questionCounts.longAnswer}</span>
              </div>
              <Slider
                value={[questionCounts.longAnswer]}
                onValueChange={(value) =>
                  handleSliderChange("longAnswer", value)
                }
                max={MAX_TOTAL_QUESTIONS}
                min={0}
                step={1}
                disabled={creating}
              />
            </div>

            {remainingQuestions > 0 && totalQuestions > 0 && (
              <p className="text-xs text-muted-foreground">
                Vous pouvez encore ajouter {remainingQuestions} question
                {remainingQuestions > 1 ? "s" : ""}.
              </p>
            )}
          </div>

          {creating && (
            <Alert>
              <Loader2 className="h-4 w-4 animate-spin" />
              <AlertDescription>
                Génération du quiz en cours... Cela peut prendre quelques
                secondes.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={creating}>Annuler</AlertDialogCancel>
          <Button onClick={handleSubmit} disabled={!isFormValid || creating}>
            {creating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Génération...
              </>
            ) : (
              "Créer le quiz"
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
