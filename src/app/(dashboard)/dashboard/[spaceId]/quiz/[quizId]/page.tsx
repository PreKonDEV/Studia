"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ListChecks,
  Clock,
  FileText,
  Loader2,
  Play,
  AlertCircle,
  History,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

type Question = {
  id: string;
  type: string;
  question: string;
  points: number;
};

type Quiz = {
  id: string;
  name: string;
  description: string | null;
  difficulty: string;
  academicLevel: string;
  language?: string;
  createdAt: string;
  note: { id: string; title: string } | null;
  creator: { firstName: string | null; lastName: string | null; email: string };
  questions: Question[];
  _count: { attempts: number };
};

type Attempt = {
  id: string;
  score: number | null;
  startedAt: string;
  completedAt: string | null;
};

const DIFFICULTY_LABELS: Record<string, { label: string; color: string }> = {
  EASY: { label: "Facile", color: "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400" },
  MEDIUM: { label: "Moyen", color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400" },
  DIFFICULT: { label: "Difficile", color: "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400" },
  EXPERT: { label: "Expert", color: "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400" },
};

const LEVEL_LABELS: Record<string, string> = {
  PRIMARY: "Primaire",
  ELEMENTARY: "Secondaire",
  COLLEGIAL: "Collégial",
  BACHELOR: "Baccalauréat",
  MASTER: "Maîtrise",
  DOCTORATE: "Doctorat",
};

const LANGUAGE_LABELS: Record<string, string> = {
  FR: "Français",
  EN: "English",
  ES: "Español",
};

export default function QuizStartPage({
  params,
}: {
  params: Promise<{ spaceId: string; quizId: string }>;
}) {
  const { spaceId, quizId } = React.use(params);
  const router = useRouter();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [liveFeedback, setLiveFeedback] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [quizRes, attemptsRes] = await Promise.all([
          fetch(`/api/spaces/${spaceId}/quizzes/${quizId}`),
          fetch(`/api/spaces/${spaceId}/quizzes/${quizId}/attempts`),
        ]);

        if (quizRes.ok) {
          setQuiz(await quizRes.json());
        }
        if (attemptsRes.ok) {
          setAttempts(await attemptsRes.json());
        }
      } catch (error) {
        console.error("Error fetching quiz:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [spaceId, quizId]);

  const handleStartQuiz = async () => {
    setStarting(true);
    try {
      const response = await fetch(
        `/api/spaces/${spaceId}/quizzes/${quizId}/attempts`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ liveFeedback }),
        }
      );

      if (response.ok) {
        const attempt = await response.json();
        router.push(`/dashboard/${spaceId}/quiz/${quizId}/attempt/${attempt.id}`);
      }
    } catch (error) {
      console.error("Error starting quiz:", error);
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">Quiz non trouvé</p>
        <Button asChild>
          <Link href={`/dashboard/${spaceId}`}>Retour à l&apos;espace</Link>
        </Button>
      </div>
    );
  }

  const totalPoints = quiz.questions.reduce((sum, q) => sum + q.points, 0);
  const questionTypes = quiz.questions.reduce((acc, q) => {
    acc[q.type] = (acc[q.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const completedAttempts = attempts.filter((a) => a.completedAt);
  const bestScore = completedAttempts.length > 0
    ? Math.max(...completedAttempts.map((a) => a.score || 0))
    : null;

  const difficultyInfo = DIFFICULTY_LABELS[quiz.difficulty] || { label: quiz.difficulty, color: "bg-gray-100" };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/dashboard/${spaceId}`}>
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ListChecks className="h-6 w-6" />
            {quiz.name}
          </h1>
          {quiz.description && (
            <p className="text-muted-foreground mt-1">{quiz.description}</p>
          )}
        </div>
      </div>

      {/* Quiz Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Informations du quiz</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge className={difficultyInfo.color}>{difficultyInfo.label}</Badge>
            <Badge variant="outline">{LEVEL_LABELS[quiz.academicLevel] || quiz.academicLevel}</Badge>
            {quiz.language && (
              <Badge variant="secondary">
                {LANGUAGE_LABELS[quiz.language] || quiz.language}
              </Badge>
            )}
            {quiz.note && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <FileText className="h-3 w-3" />
                {quiz.note.title}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Questions :</span>
              <span className="ml-2 font-medium">{quiz.questions.length}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Points total :</span>
              <span className="ml-2 font-medium">{totalPoints}</span>
            </div>
          </div>

          <div className="text-sm">
            <span className="text-muted-foreground">Types de questions :</span>
            <div className="flex flex-wrap gap-2 mt-1">
              {questionTypes.MULTIPLE_CHOICE && (
                <Badge variant="outline">{questionTypes.MULTIPLE_CHOICE} choix multiples</Badge>
              )}
              {questionTypes.TRUE_FALSE && (
                <Badge variant="outline">{questionTypes.TRUE_FALSE} vrai/faux</Badge>
              )}
              {questionTypes.SHORT_ANSWER && (
                <Badge variant="outline">{questionTypes.SHORT_ANSWER} réponse courte</Badge>
              )}
              {questionTypes.LONG_ANSWER && (
                <Badge variant="outline">{questionTypes.LONG_ANSWER} réponse longue</Badge>
              )}
            </div>
          </div>

          <div className="text-sm text-muted-foreground">
            Créé{" "}
            {formatDistanceToNow(new Date(quiz.createdAt), {
              addSuffix: true,
              locale: fr,
            })}{" "}
            par {quiz.creator.firstName || quiz.creator.email}
          </div>
        </CardContent>
      </Card>

      {/* Previous Attempts */}
      {completedAttempts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <History className="h-5 w-5" />
              Tentatives précédentes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {bestScore !== null && (
              <div className="flex items-center gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <Trophy className="h-5 w-5 text-yellow-600" />
                <span className="font-medium">Meilleur score :</span>
                <span className="text-lg font-bold text-yellow-600">
                  {Math.round(bestScore)}%
                </span>
              </div>
            )}
            <div className="space-y-2">
              {completedAttempts.slice(0, 5).map((attempt) => (
                <Link
                  key={attempt.id}
                  href={`/dashboard/${spaceId}/quiz/${quizId}/attempt/${attempt.id}`}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-muted transition-colors"
                >
                  <span className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(attempt.completedAt!), {
                      addSuffix: true,
                      locale: fr,
                    })}
                  </span>
                  <span
                    className={
                      (attempt.score || 0) >= 80
                        ? "text-green-600 font-medium"
                        : (attempt.score || 0) >= 60
                          ? "text-yellow-600 font-medium"
                          : "text-red-600 font-medium"
                    }
                  >
                    {Math.round(attempt.score || 0)}%
                  </span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Start Quiz Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Options de démarrage</CardTitle>
          <CardDescription>
            Configurez vos préférences avant de commencer
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="live-feedback" className="text-base">
                Feedback en direct
              </Label>
              <p className="text-sm text-muted-foreground">
                Voir si votre réponse est correcte immédiatement après chaque question
              </p>
            </div>
            <Switch
              id="live-feedback"
              checked={liveFeedback}
              onCheckedChange={setLiveFeedback}
            />
          </div>

          <div className="p-4 bg-muted rounded-lg text-sm space-y-2">
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>Pas de limite de temps</span>
            </p>
            <p className="text-muted-foreground">
              {liveFeedback
                ? "Vous verrez les corrections après chaque réponse."
                : "Vous verrez les corrections à la fin du quiz."}
            </p>
          </div>

          <Button
            onClick={handleStartQuiz}
            disabled={starting}
            className="w-full"
            size="lg"
          >
            {starting ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Play className="mr-2 h-5 w-5" />
            )}
            Commencer le quiz
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
