import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ensureUser } from '@/lib/ensure-user';
import { generateQuizQuestions } from '@/lib/claude';

// GET /api/spaces/[spaceId]/quizzes - Get all quizzes for a space
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const user = await ensureUser();
    const { spaceId } = await params;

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

    const quizzes = await prisma.quiz.findMany({
      where: { spaceId },
      include: {
        note: {
          select: { id: true, title: true },
        },
        creator: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        _count: {
          select: { questions: true, attempts: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(quizzes);
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des quiz' },
      { status: 500 }
    );
  }
}

// POST /api/spaces/[spaceId]/quizzes - Create a new quiz
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const user = await ensureUser();
    const { spaceId } = await params;

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    // Verify user has access to this space
    const space = await prisma.space.findFirst({
      where: {
        id: spaceId,
        OR: [
          { userId: user.id },
          { shares: { some: { userId: user.id, role: { in: ['EDITOR', 'ADMIN'] } } } },
        ],
      },
      include: {
        notes: {
          select: { id: true, extractedText: true, generatedNotes: true },
        },
      },
    });

    if (!space) {
      return NextResponse.json(
        { error: 'Space non trouvé ou accès insuffisant' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const {
      name,
      description,
      difficulty,
      language,
      academicLevel,
      noteId,
      questionCounts,
    } = body;

    // Validate required fields
    if (!name || !difficulty || !language || !academicLevel || !questionCounts) {
      return NextResponse.json(
        { error: 'Champs requis manquants' },
        { status: 400 }
      );
    }

    const totalQuestions =
      (questionCounts.multipleChoice || 0) +
      (questionCounts.shortAnswer || 0) +
      (questionCounts.trueFalse || 0) +
      (questionCounts.longAnswer || 0);

    if (totalQuestions === 0) {
      return NextResponse.json(
        { error: 'Au moins une question est requise' },
        { status: 400 }
      );
    }

    if (totalQuestions > 20) {
      return NextResponse.json(
        { error: 'Maximum 20 questions par quiz' },
        { status: 400 }
      );
    }

    // Get content to base the quiz on
    let content = '';
    
    if (noteId) {
      // Quiz based on a single note
      const note = space.notes.find((n) => n.id === noteId);
      if (!note) {
        return NextResponse.json(
          { error: 'Note non trouvée dans cet espace' },
          { status: 404 }
        );
      }
      content = note.generatedNotes || note.extractedText || '';
    } else {
      // Quiz based on entire space
      content = space.notes
        .map((n) => n.generatedNotes || n.extractedText || '')
        .filter(Boolean)
        .join('\n\n---\n\n');
    }

    if (!content || content.trim().length < 100) {
      return NextResponse.json(
        { error: 'Contenu insuffisant pour générer un quiz. Ajoutez plus de notes avec du texte extrait.' },
        { status: 400 }
      );
    }

    // Truncate content if too long (Claude has token limits)
    const maxContentLength = 50000;
    if (content.length > maxContentLength) {
      content = content.substring(0, maxContentLength) + '...';
    }

    // Generate quiz questions using Claude
    const generatedQuiz = await generateQuizQuestions({
      content,
      difficulty,
      language,
      academicLevel,
      multipleChoice: questionCounts.multipleChoice || 0,
      trueFalse: questionCounts.trueFalse || 0,
      shortAnswer: questionCounts.shortAnswer || 0,
      longAnswer: questionCounts.longAnswer || 0,
    });

    if (!generatedQuiz.questions || generatedQuiz.questions.length === 0) {
      return NextResponse.json(
        { error: 'Échec de la génération des questions' },
        { status: 500 }
      );
    }

    // Create quiz in database
    const quiz = await prisma.quiz.create({
      data: {
        name,
        description,
        difficulty: difficulty.toUpperCase() as any,
        language: language.toUpperCase() as any,
        academicLevel: academicLevel.toUpperCase() as any,
        spaceId,
        noteId: noteId || null,
        createdBy: user.id,
        questions: {
          create: generatedQuiz.questions.map((q, index) => ({
            type: q.type,
            question: q.question,
            options: q.options ? JSON.stringify(q.options) : null,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            orderIndex: index,
          })),
        },
      },
      include: {
        questions: true,
        note: {
          select: { id: true, title: true },
        },
        _count: {
          select: { questions: true },
        },
      },
    });

    return NextResponse.json(quiz, { status: 201 });
  } catch (error) {
    console.error('Error creating quiz:', error);
    return NextResponse.json(
      { error: `Erreur lors de la création du quiz: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  }
}
