import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ensureUser } from '@/lib/ensure-user';

// GET /api/spaces/[spaceId]/quizzes/[quizId]/attempts - Get user's attempts for this quiz
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string; quizId: string }> }
) {
  try {
    const user = await ensureUser();
    const { spaceId, quizId } = await params;

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const attempts = await prisma.quizAttempt.findMany({
      where: {
        quizId,
        userId: user.id,
      },
      include: {
        answers: {
          include: {
            question: true,
          },
        },
      },
      orderBy: { startedAt: 'desc' },
    });

    // Parse options from JSON strings in questions
    const attemptsWithParsedOptions = attempts.map((attempt) => ({
      ...attempt,
      answers: attempt.answers.map((answer) => ({
        ...answer,
        question: {
          ...answer.question,
          options: answer.question.options ? JSON.parse(answer.question.options) : null,
        },
      })),
    }));

    return NextResponse.json(attemptsWithParsedOptions);
  } catch (error) {
    console.error('Error fetching attempts:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des tentatives' },
      { status: 500 }
    );
  }
}

// POST /api/spaces/[spaceId]/quizzes/[quizId]/attempts - Start a new quiz attempt
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string; quizId: string }> }
) {
  try {
    const user = await ensureUser();
    const { spaceId, quizId } = await params;

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    // Verify user has access to this space
    const space = await prisma.space.findFirst({
      where: {
        id: spaceId,
        OR: [
          { userId: user.id },
          { shares: { some: { userId: user.id } } },
        ],
      },
    });

    if (!space) {
      return NextResponse.json({ error: 'Space non trouvé' }, { status: 404 });
    }

    // Check if quiz exists
    const quiz = await prisma.quiz.findFirst({
      where: {
        id: quizId,
        spaceId,
      },
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    if (!quiz) {
      return NextResponse.json({ error: 'Quiz non trouvé' }, { status: 404 });
    }

    const body = await request.json();
    const { liveFeedback = false } = body;

    // Create new attempt
    const attempt = await prisma.quizAttempt.create({
      data: {
        quizId,
        userId: user.id,
        liveFeedback,
      },
      include: {
        quiz: {
          include: {
            questions: {
              orderBy: { orderIndex: 'asc' },
            },
          },
        },
      },
    });

    // Parse options and remove correct answers if not live feedback
    const attemptResponse = {
      ...attempt,
      quiz: {
        ...attempt.quiz,
        questions: attempt.quiz.questions.map((q) => ({
          id: q.id,
          type: q.type,
          question: q.question,
          options: q.options ? JSON.parse(q.options) : null,
          points: q.points,
          orderIndex: q.orderIndex,
          // Only include these if live feedback is enabled
          ...(liveFeedback ? {
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
          } : {}),
        })),
      },
    };

    return NextResponse.json(attemptResponse, { status: 201 });
  } catch (error) {
    console.error('Error creating attempt:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la tentative' },
      { status: 500 }
    );
  }
}
