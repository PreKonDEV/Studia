import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ensureUser } from '@/lib/ensure-user';
import { getAnswerFeedback } from '@/lib/claude';

// GET /api/spaces/[spaceId]/quizzes/[quizId]/attempts/[attemptId] - Get attempt details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string; quizId: string; attemptId: string }> }
) {
  try {
    const user = await ensureUser();
    const { attemptId } = await params;

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const attempt = await prisma.quizAttempt.findFirst({
      where: {
        id: attemptId,
        userId: user.id,
      },
      include: {
        quiz: {
          select: {
            id: true,
            name: true,
            description: true,
            language: true,
            questions: {
              orderBy: { orderIndex: 'asc' },
            },
          },
        },
        answers: {
          include: {
            question: true,
          },
        },
      },
    });

    if (!attempt) {
      return NextResponse.json({ error: 'Tentative non trouvée' }, { status: 404 });
    }

    // Parse options
    const attemptWithParsed = {
      ...attempt,
      quiz: {
        ...attempt.quiz,
        questions: attempt.quiz.questions.map((q) => ({
          ...q,
          options: q.options ? JSON.parse(q.options) : null,
        })),
      },
      answers: attempt.answers.map((a) => ({
        ...a,
        question: {
          ...a.question,
          options: a.question.options ? JSON.parse(a.question.options) : null,
        },
      })),
    };

    return NextResponse.json(attemptWithParsed);
  } catch (error) {
    console.error('Error fetching attempt:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de la tentative' },
      { status: 500 }
    );
  }
}

// POST /api/spaces/[spaceId]/quizzes/[quizId]/attempts/[attemptId] - Submit an answer
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string; quizId: string; attemptId: string }> }
) {
  try {
    const user = await ensureUser();
    const { attemptId } = await params;

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const attempt = await prisma.quizAttempt.findFirst({
      where: {
        id: attemptId,
        userId: user.id,
        completedAt: null, // Only allow answers on incomplete attempts
      },
      include: {
        quiz: {
          include: {
            questions: true,
          },
        },
      },
    });

    if (!attempt) {
      return NextResponse.json(
        { error: 'Tentative non trouvée ou déjà terminée' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { questionId, answer } = body;

    if (!questionId || answer === undefined) {
      return NextResponse.json(
        { error: 'Question ID et réponse requis' },
        { status: 400 }
      );
    }

    // Find the question
    const question = attempt.quiz.questions.find((q) => q.id === questionId);
    if (!question) {
      return NextResponse.json(
        { error: 'Question non trouvée dans ce quiz' },
        { status: 404 }
      );
    }

    // Check if already answered
    const existingAnswer = await prisma.quizAnswer.findUnique({
      where: {
        attemptId_questionId: {
          attemptId,
          questionId,
        },
      },
    });

    if (existingAnswer) {
      return NextResponse.json(
        { error: 'Cette question a déjà été répondue' },
        { status: 400 }
      );
    }

    // Determine if answer is correct
    let isCorrect = false;
    let grade: number | null = null;
    const userAnswerStr = String(answer).trim();
    
    switch (question.type) {
      case 'MULTIPLE_CHOICE':
      case 'TRUE_FALSE':
        isCorrect = userAnswerStr === question.correctAnswer;
        break;
      case 'SHORT_ANSWER':
      case 'LONG_ANSWER':
        // Short and long answers need AI evaluation with grading
        isCorrect = false; // Will be updated with feedback
        break;
    }

    // Get AI feedback if live feedback is enabled or for short/long answers
    let feedback = null;
    if (attempt.liveFeedback || question.type === 'LONG_ANSWER' || question.type === 'SHORT_ANSWER') {
      try {
        const feedbackResult = await getAnswerFeedback({
          question: question.question,
          questionType: question.type,
          correctAnswer: question.correctAnswer,
          userAnswer: userAnswerStr,
          explanation: question.explanation || '',
          language: attempt.quiz.language || 'FR',
        });
        feedback = feedbackResult.feedback;
        
        // For short/long answers, use the grade to determine correctness
        if (question.type === 'SHORT_ANSWER' || question.type === 'LONG_ANSWER') {
          grade = feedbackResult.grade ?? null;
          isCorrect = feedbackResult.isCorrect; // Already computed based on grade >= 60
        }
      } catch (error) {
        console.error('Error getting feedback:', error);
        feedback = null;
      }
    }

    // Save the answer
    const quizAnswer = await prisma.quizAnswer.create({
      data: {
        attemptId,
        questionId,
        userAnswer: userAnswerStr,
        isCorrect,
        grade,
        feedback,
      },
      include: {
        question: true,
      },
    });

    // Return response based on live feedback setting
    const response: any = {
      id: quizAnswer.id,
      questionId: quizAnswer.questionId,
      userAnswer: quizAnswer.userAnswer,
      answeredAt: quizAnswer.answeredAt,
    };

    if (attempt.liveFeedback) {
      response.isCorrect = isCorrect;
      response.correctAnswer = question.correctAnswer;
      response.explanation = question.explanation;
      response.feedback = feedback;
      // Only include grade for SHORT_ANSWER and LONG_ANSWER
      if (grade !== null && (question.type === 'SHORT_ANSWER' || question.type === 'LONG_ANSWER')) {
        response.grade = grade;
      }
      response.options = question.options ? JSON.parse(question.options) : null;
    }

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error submitting answer:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la soumission de la réponse' },
      { status: 500 }
    );
  }
}

// PATCH /api/spaces/[spaceId]/quizzes/[quizId]/attempts/[attemptId] - Complete the attempt
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string; quizId: string; attemptId: string }> }
) {
  try {
    const user = await ensureUser();
    const { attemptId } = await params;

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const attempt = await prisma.quizAttempt.findFirst({
      where: {
        id: attemptId,
        userId: user.id,
        completedAt: null,
      },
      include: {
        quiz: {
          include: {
            questions: true,
          },
        },
        answers: true,
      },
    });

    if (!attempt) {
      return NextResponse.json(
        { error: 'Tentative non trouvée ou déjà terminée' },
        { status: 404 }
      );
    }

    // Calculate score
    const totalPoints = attempt.quiz.questions.reduce((sum, q) => sum + q.points, 0);
    const earnedPoints = attempt.answers
      .filter((a) => a.isCorrect)
      .reduce((sum, a) => {
        const question = attempt.quiz.questions.find((q) => q.id === a.questionId);
        return sum + (question?.points || 0);
      }, 0);
    const score = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;

    // Update attempt with completion info
    const completedAttempt = await prisma.quizAttempt.update({
      where: { id: attemptId },
      data: {
        completedAt: new Date(),
        score,
        totalPoints,
        earnedPoints,
      },
      include: {
        quiz: {
          include: {
            questions: {
              orderBy: { orderIndex: 'asc' },
            },
          },
        },
        answers: {
          include: {
            question: true,
          },
        },
      },
    });

    // Parse options and include all answer details
    const response = {
      ...completedAttempt,
      quiz: {
        ...completedAttempt.quiz,
        questions: completedAttempt.quiz.questions.map((q) => ({
          ...q,
          options: q.options ? JSON.parse(q.options) : null,
        })),
      },
      answers: completedAttempt.answers.map((a) => ({
        ...a,
        question: {
          ...a.question,
          options: a.question.options ? JSON.parse(a.question.options) : null,
        },
      })),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error completing attempt:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la finalisation de la tentative' },
      { status: 500 }
    );
  }
}
