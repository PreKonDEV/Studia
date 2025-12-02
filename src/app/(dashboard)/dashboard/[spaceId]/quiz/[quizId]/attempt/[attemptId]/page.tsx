"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Loader2,
  Flag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import Link from "next/link";

type QuestionType = "MULTIPLE_CHOICE" | "SHORT_ANSWER" | "TRUE_FALSE" | "LONG_ANSWER";

type Question = {
  id: string;
  type: QuestionType;
  question: string;
  options: string[] | null;
  points: number;
  orderIndex: number;
  correctAnswer?: string;
  explanation?: string;
};

type Answer = {
  id: string;
  questionId: string;
  userAnswer: string;
  isCorrect?: boolean;
  correctAnswer?: string;
  explanation?: string;
  feedback?: string;
  grade?: number; // Grade out of 100 for SHORT_ANSWER and LONG_ANSWER
};

type Attempt = {
  id: string;
  liveFeedback: boolean;
  startedAt: string;
  completedAt: string | null;
  score: number | null;
  totalPoints: number | null;
  earnedPoints: number | null;
  quiz: {
    id: string;
    name: string;
    description: string | null;
    language?: string;
    questions: Question[];
  };
  answers: Array<Answer & { question: Question }>;
};

const LANGUAGE_LABELS: Record<string, string> = {
  FR: "Français",
  EN: "English",
  ES: "Español",
};

export default function QuizTakePage({
  params,
}: {
  params: Promise<{ spaceId: string; quizId: string; attemptId: string }>;
}) {
  const { spaceId, quizId, attemptId } = React.use(params);
  const router = useRouter();
  
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submittedAnswers, setSubmittedAnswers] = useState<Record<string, Answer>>({});
  const [submitting, setSubmitting] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);

  // Fetch attempt data
  useEffect(() => {
    const fetchAttempt = async () => {
      try {
        const response = await fetch(
          `/api/spaces/${spaceId}/quizzes/${quizId}/attempts/${attemptId}`
        );
        if (response.ok) {
          const data = await response.json();
          setAttempt(data);
          
          // Restore any previously submitted answers
          if (data.answers) {
            const restored: Record<string, Answer> = {};
            const restoredAnswers: Record<string, string> = {};
            data.answers.forEach((a: Answer & { question: Question }) => {
              restored[a.questionId] = a;
              restoredAnswers[a.questionId] = a.userAnswer;
            });
            setSubmittedAnswers(restored);
            setAnswers(restoredAnswers);
          }
        } else if (response.status === 404) {
          router.push(`/dashboard/${spaceId}`);
        }
      } catch (error) {
        console.error("Error fetching attempt:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAttempt();
  }, [spaceId, quizId, attemptId, router]);

  // Timer
  useEffect(() => {
    if (!attempt || attempt.completedAt) return;
    
    const startTime = new Date(attempt.startedAt).getTime();
    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [attempt]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">Tentative non trouvée</p>
        <Button asChild>
          <Link href={`/dashboard/${spaceId}`}>Retour à l&apos;espace</Link>
        </Button>
      </div>
    );
  }

  // If quiz is completed, redirect to results
  if (attempt.completedAt) {
    return (
      <QuizResults
        attempt={attempt}
        spaceId={spaceId}
      />
    );
  }

  const questions = attempt.quiz.questions;
  const totalQuestions = questions.length;

  // Handle case where there are no questions
  if (totalQuestions === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">Ce quiz ne contient aucune question</p>
        <Button asChild>
          <Link href={`/dashboard/${spaceId}`}>Retour à l&apos;espace</Link>
        </Button>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  
  // Handle case where current question is out of bounds
  if (!currentQuestion) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">Question non trouvée</p>
        <Button asChild>
          <Link href={`/dashboard/${spaceId}`}>Retour à l&apos;espace</Link>
        </Button>
      </div>
    );
  }

  // For non-live mode, count answers from the local state instead of submittedAnswers
  const answeredCount = attempt.liveFeedback 
    ? Object.keys(submittedAnswers).length
    : Object.keys(answers).filter(id => answers[id]?.trim()).length;
  const progress = (answeredCount / totalQuestions) * 100;

  const currentAnswer = answers[currentQuestion.id] || "";
  // For non-live mode, currentSubmitted is not used for UI locking
  const currentSubmitted = attempt.liveFeedback ? submittedAnswers[currentQuestion.id] : undefined;

  const handleAnswerChange = (value: string) => {
    // In live feedback mode, can't change submitted answers
    // In non-live mode, can always change answers until quiz is finished
    if (attempt.liveFeedback && currentSubmitted) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: value,
    }));
  };

  const handleSubmitAnswer = async () => {
    if (!currentAnswer.trim() || currentSubmitted) return;

    // Only submit to API if live feedback is enabled
    // Otherwise, just store locally and submit all at finish
    if (!attempt.liveFeedback) {
      // Just mark as "answered" locally without API call
      setSubmittedAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: {
          id: "",
          questionId: currentQuestion.id,
          userAnswer: currentAnswer,
        } as Answer,
      }));
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(
        `/api/spaces/${spaceId}/quizzes/${quizId}/attempts/${attemptId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            questionId: currentQuestion.id,
            answer: currentAnswer,
          }),
        }
      );

      if (response.ok) {
        const result = await response.json();
        setSubmittedAnswers((prev) => ({
          ...prev,
          [currentQuestion.id]: result,
        }));
        // No auto-advance - user will click Next manually
      }
    } catch (error) {
      console.error("Error submitting answer:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinishQuiz = async () => {
    setFinishing(true);
    try {
      // If not live feedback mode, submit all answers first
      if (!attempt.liveFeedback) {
        for (const questionId of Object.keys(answers)) {
          if (answers[questionId]?.trim()) {
            await fetch(
              `/api/spaces/${spaceId}/quizzes/${quizId}/attempts/${attemptId}`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  questionId,
                  answer: answers[questionId],
                }),
              }
            );
          }
        }
      }

      // Then complete the quiz
      const response = await fetch(
        `/api/spaces/${spaceId}/quizzes/${quizId}/attempts/${attemptId}`,
        { method: "PATCH" }
      );

      if (response.ok) {
        const result = await response.json();
        setAttempt(result);
      }
    } catch (error) {
      console.error("Error finishing quiz:", error);
    } finally {
      setFinishing(false);
      setConfirmFinish(false);
    }
  };

  const canFinish = answeredCount > 0;
  const allAnswered = answeredCount === totalQuestions;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/dashboard/${spaceId}`}>
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{attempt.quiz.name}</h1>
            {attempt.liveFeedback && (
              <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Feedback en direct activé
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span className="font-mono">{formatTime(elapsedTime)}</span>
          </div>
          {attempt.quiz.language && (
            <span className="text-xs px-2 py-1 rounded bg-muted">
              {LANGUAGE_LABELS[attempt.quiz.language] || attempt.quiz.language}
            </span>
          )}
          <Button
            onClick={() => setConfirmFinish(true)}
            disabled={!canFinish || finishing}
            variant={allAnswered ? "default" : "outline"}
          >
            <Flag className="mr-2 h-4 w-4" />
            Terminer
          </Button>
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>
            Question {currentQuestionIndex + 1} sur {totalQuestions}
          </span>
          <span>{answeredCount} répondue(s)</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question Navigation */}
      <div className="flex flex-wrap gap-2">
        {questions.map((q, index) => {
          // For live mode, check submittedAnswers; for non-live, check local answers
          const isAnswered = attempt.liveFeedback 
            ? !!submittedAnswers[q.id] 
            : !!answers[q.id]?.trim();
          const isCurrent = index === currentQuestionIndex;
          const isCorrect = submittedAnswers[q.id]?.isCorrect;

          return (
            <Button
              key={q.id}
              variant={isCurrent ? "default" : "outline"}
              size="sm"
              className={cn(
                "w-10 h-10",
                isAnswered && !isCurrent && (
                  attempt.liveFeedback
                    ? isCorrect
                      ? "bg-green-100 border-green-500 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                      : "bg-red-100 border-red-500 text-red-700 dark:bg-red-900/20 dark:text-red-400"
                    : "bg-blue-100 border-blue-500 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                )
              )}
              onClick={() => setCurrentQuestionIndex(index)}
            >
              {index + 1}
            </Button>
          );
        })}
      </div>

      {/* Question Card */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg font-medium">
              {currentQuestion.question}
            </CardTitle>
            <span className="text-sm text-muted-foreground whitespace-nowrap ml-4">
              {currentQuestion.points} pt{currentQuestion.points > 1 ? "s" : ""}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Answer Input based on question type */}
          {currentQuestion.type === "MULTIPLE_CHOICE" && currentQuestion.options && (
            <RadioGroup
              value={currentAnswer}
              onValueChange={handleAnswerChange}
              disabled={!!currentSubmitted}
              className="space-y-3"
            >
              {currentQuestion.options.map((option, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex items-center space-x-3 p-3 rounded-lg border transition-colors",
                    currentSubmitted && attempt.liveFeedback && (
                      String(index) === currentSubmitted.correctAnswer
                        ? "bg-green-50 border-green-500 dark:bg-green-900/20"
                        : currentAnswer === String(index) && !currentSubmitted.isCorrect
                          ? "bg-red-50 border-red-500 dark:bg-red-900/20"
                          : ""
                    ),
                    !currentSubmitted && currentAnswer === String(index) && "border-primary bg-primary/5"
                  )}
                >
                  <RadioGroupItem value={String(index)} id={`option-${index}`} />
                  <Label
                    htmlFor={`option-${index}`}
                    className="flex-1 cursor-pointer"
                  >
                    {option}
                  </Label>
                  {currentSubmitted && attempt.liveFeedback && (
                    String(index) === currentSubmitted.correctAnswer ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : currentAnswer === String(index) && !currentSubmitted.isCorrect ? (
                      <XCircle className="h-5 w-5 text-red-600" />
                    ) : null
                  )}
                </div>
              ))}
            </RadioGroup>
          )}

          {currentQuestion.type === "TRUE_FALSE" && (
            <RadioGroup
              value={currentAnswer}
              onValueChange={handleAnswerChange}
              disabled={!!currentSubmitted}
              className="space-y-3"
            >
              {["Vrai", "Faux"].map((option, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex items-center space-x-3 p-3 rounded-lg border transition-colors",
                    currentSubmitted && attempt.liveFeedback && (
                      String(index) === currentSubmitted.correctAnswer
                        ? "bg-green-50 border-green-500 dark:bg-green-900/20"
                        : currentAnswer === String(index) && !currentSubmitted.isCorrect
                          ? "bg-red-50 border-red-500 dark:bg-red-900/20"
                          : ""
                    ),
                    !currentSubmitted && currentAnswer === String(index) && "border-primary bg-primary/5"
                  )}
                >
                  <RadioGroupItem value={String(index)} id={`tf-${index}`} />
                  <Label htmlFor={`tf-${index}`} className="flex-1 cursor-pointer">
                    {option}
                  </Label>
                  {currentSubmitted && attempt.liveFeedback && (
                    String(index) === currentSubmitted.correctAnswer ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : currentAnswer === String(index) && !currentSubmitted.isCorrect ? (
                      <XCircle className="h-5 w-5 text-red-600" />
                    ) : null
                  )}
                </div>
              ))}
            </RadioGroup>
          )}

          {currentQuestion.type === "SHORT_ANSWER" && (
            <Input
              value={currentAnswer}
              onChange={(e) => handleAnswerChange(e.target.value)}
              disabled={!!currentSubmitted}
              placeholder="Votre réponse..."
              className={cn(
                currentSubmitted && attempt.liveFeedback && (
                  currentSubmitted.isCorrect
                    ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                    : "border-red-500 bg-red-50 dark:bg-red-900/20"
                )
              )}
            />
          )}

          {currentQuestion.type === "LONG_ANSWER" && (
            <Textarea
              value={currentAnswer}
              onChange={(e) => handleAnswerChange(e.target.value)}
              disabled={!!currentSubmitted}
              placeholder="Développez votre réponse..."
              rows={5}
              className={cn(
                currentSubmitted && attempt.liveFeedback && (
                  currentSubmitted.isCorrect
                    ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                    : "border-red-500 bg-red-50 dark:bg-red-900/20"
                )
              )}
            />
          )}

          {/* Feedback for live mode */}
          {currentSubmitted && attempt.liveFeedback && (
            <div
              className={cn(
                "p-4 rounded-lg",
                currentSubmitted.isCorrect
                  ? "bg-green-50 border border-green-200 dark:bg-green-900/20 dark:border-green-800"
                  : "bg-red-50 border border-red-200 dark:bg-red-900/20 dark:border-red-800"
              )}
            >
              <div className="flex items-center gap-2 mb-2">
                {currentSubmitted.isCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-green-700 dark:text-green-400">
                      Correct !
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-red-600" />
                    <span className="font-medium text-red-700 dark:text-red-400">
                      Incorrect
                    </span>
                  </>
                )}
                {/* Show grade only for short/long answers */}
                {currentSubmitted.grade !== undefined && 
                 (currentQuestion.type === "SHORT_ANSWER" || currentQuestion.type === "LONG_ANSWER") && (
                  <span className={cn(
                    "ml-auto px-2 py-1 rounded text-sm font-bold",
                    currentSubmitted.grade >= 80 ? "bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-200" :
                    currentSubmitted.grade >= 60 ? "bg-yellow-200 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200" :
                    "bg-red-200 text-red-800 dark:bg-red-800 dark:text-red-200"
                  )}>
                    {currentSubmitted.grade}/100
                  </span>
                )}
              </div>
              {currentSubmitted.explanation && (
                <p className="text-sm text-muted-foreground">
                  {currentSubmitted.explanation}
                </p>
              )}
              {currentSubmitted.feedback && (
                <p className="text-sm mt-2">{currentSubmitted.feedback}</p>
              )}
            </div>
          )}

          {/* Submit / Navigation */}
          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentQuestionIndex === 0}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Précédent
            </Button>

            {attempt.liveFeedback ? (
              // Live feedback mode: show Valider button, then Next after submission
              !currentSubmitted ? (
                <Button
                  onClick={handleSubmitAnswer}
                  disabled={!currentAnswer.trim() || submitting}
                >
                  {submitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                  )}
                  Valider
                </Button>
              ) : currentQuestionIndex < totalQuestions - 1 ? (
                <Button
                  onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                >
                  Suivant
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={() => setConfirmFinish(true)}>
                  <Flag className="mr-2 h-4 w-4" />
                  Terminer le quiz
                </Button>
              )
            ) : (
              // Non-live mode: just navigate freely
              currentQuestionIndex < totalQuestions - 1 ? (
                <Button
                  onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                >
                  Suivant
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={() => setConfirmFinish(true)}>
                  <Flag className="mr-2 h-4 w-4" />
                  Terminer le quiz
                </Button>
              )
            )}
          </div>
        </CardContent>
      </Card>

      {/* Confirm Finish Dialog */}
      <AlertDialog open={confirmFinish && !finishing} onOpenChange={setConfirmFinish}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Terminer le quiz ?</AlertDialogTitle>
            <AlertDialogDescription>
              {allAnswered ? (
                "Vous avez répondu à toutes les questions. Voulez-vous terminer le quiz et voir vos résultats ?"
              ) : (
                <>
                  Attention ! Vous n&apos;avez répondu qu&apos;à {answeredCount} question(s)
                  sur {totalQuestions}. Les questions sans réponse seront comptées comme
                  incorrectes.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={finishing}>Continuer le quiz</AlertDialogCancel>
            <AlertDialogAction onClick={handleFinishQuiz} disabled={finishing}>
              Terminer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Correcting Quiz Overlay - shown when submitting answers in non-live mode */}
      {finishing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 p-8 rounded-lg bg-card border shadow-lg">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <div className="text-center">
              <h3 className="text-lg font-semibold">Correction en cours...</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Veuillez patienter pendant que nous corrigeons vos réponses
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
// Quiz Results Component
function QuizResults({ attempt, spaceId }: { attempt: Attempt; spaceId: string }) {
  const score = attempt.score || 0;
  const scoreClass =
    score >= 80
      ? "text-green-600"
      : score >= 60
        ? "text-yellow-600"
        : "text-red-600";

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/dashboard/${spaceId}`}>
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Résultats : {attempt.quiz.name}</h1>
          <p className="text-sm text-muted-foreground">
            Terminé le{" "}
            {new Date(attempt.completedAt!).toLocaleDateString("fr-FR", {
              dateStyle: "long",
            })}
          </p>
        </div>
      </div>

      {/* Score Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className={cn("text-6xl font-bold", scoreClass)}>
              {Math.round(score)}%
            </div>
            <p className="text-muted-foreground">
              {attempt.earnedPoints} / {attempt.totalPoints} points
            </p>
            <Progress
              value={score}
              className={cn(
                "h-3",
                score >= 80
                  ? "[&>div]:bg-green-500"
                  : score >= 60
                    ? "[&>div]:bg-yellow-500"
                    : "[&>div]:bg-red-500"
              )}
            />
            <p className="text-lg">
              {score >= 80
                ? "🎉 Excellent travail !"
                : score >= 60
                  ? "👍 Bon effort, continuez !"
                  : "📚 Continuez à réviser !"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Questions Review */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Révision des questions</h2>
        {attempt.quiz.questions.map((question, index) => {
          const answer = attempt.answers.find((a) => a.questionId === question.id);
          const isCorrect = answer?.isCorrect;

          return (
            <Card
              key={question.id}
              className={cn(
                "border-l-4",
                isCorrect
                  ? "border-l-green-500"
                  : answer
                    ? "border-l-red-500"
                    : "border-l-gray-300"
              )}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base font-medium flex items-center gap-2">
                    <span className="text-muted-foreground">Q{index + 1}.</span>
                    {question.question}
                  </CardTitle>
                  {isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                  ) : answer ? (
                    <XCircle className="h-5 w-5 text-red-600 shrink-0" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-gray-400 shrink-0" />
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Show options for MC and T/F */}
                {(question.type === "MULTIPLE_CHOICE" || question.type === "TRUE_FALSE") &&
                  question.options && (
                    <div className="space-y-2">
                      {(question.type === "TRUE_FALSE" ? ["Vrai", "Faux"] : question.options).map(
                        (option, optIndex) => {
                          const isUserAnswer = answer?.userAnswer === String(optIndex);
                          const isCorrectAnswer = question.correctAnswer === String(optIndex);

                          return (
                            <div
                              key={optIndex}
                              className={cn(
                                "p-2 rounded-md text-sm",
                                isCorrectAnswer && "bg-green-100 dark:bg-green-900/20",
                                isUserAnswer && !isCorrectAnswer && "bg-red-100 dark:bg-red-900/20"
                              )}
                            >
                              <span className="flex items-center gap-2">
                                {option}
                                {isCorrectAnswer && (
                                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                                )}
                                {isUserAnswer && !isCorrectAnswer && (
                                  <XCircle className="h-4 w-4 text-red-600" />
                                )}
                              </span>
                            </div>
                          );
                        }
                      )}
                    </div>
                  )}

                {/* Show text answers */}
                {(question.type === "SHORT_ANSWER" || question.type === "LONG_ANSWER") && (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Votre réponse : </span>
                      <span className={isCorrect ? "text-green-600" : "text-red-600"}>
                        {answer?.userAnswer || "(Pas de réponse)"}
                      </span>
                      {/* Show grade badge for short/long answers */}
                      {answer?.grade !== undefined && (
                        <span className={cn(
                          "ml-auto px-2 py-1 rounded text-sm font-bold",
                          answer.grade >= 80 ? "bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-200" :
                          answer.grade >= 60 ? "bg-yellow-200 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200" :
                          "bg-red-200 text-red-800 dark:bg-red-800 dark:text-red-200"
                        )}>
                          {answer.grade}/100
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="font-medium">Éléments attendus : </span>
                      <span className="text-muted-foreground">{question.correctAnswer}</span>
                    </div>
                  </div>
                )}

                {/* Explanation */}
                {question.explanation && (
                  <div className="p-3 bg-muted rounded-md text-sm">
                    <span className="font-medium">Explication : </span>
                    {question.explanation}
                  </div>
                )}

                {/* AI Feedback */}
                {answer?.feedback && (
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md text-sm">
                    <span className="font-medium">Feedback : </span>
                    {answer.feedback}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4">
        <Button variant="outline" asChild>
          <Link href={`/dashboard/${spaceId}`}>Retour à l&apos;espace</Link>
        </Button>
        <Button asChild>
          <Link href={`/dashboard/${spaceId}/quiz/${attempt.quiz.id}`}>
            Réessayer le quiz
          </Link>
        </Button>
      </div>
    </div>
  );
}
