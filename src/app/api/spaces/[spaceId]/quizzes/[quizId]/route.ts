import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ensureUser } from '@/lib/ensure-user';

// GET /api/spaces/[spaceId]/quizzes/[quizId] - Get a specific quiz with questions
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

    const quiz = await prisma.quiz.findFirst({
      where: {
        id: quizId,
        spaceId,
      },
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
        note: {
          select: { id: true, title: true },
        },
        creator: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        _count: {
          select: { attempts: true },
        },
      },
    });

    if (!quiz) {
      return NextResponse.json({ error: 'Quiz non trouvé' }, { status: 404 });
    }

    // Parse options from JSON strings
    const quizWithParsedOptions = {
      ...quiz,
      questions: quiz.questions.map((q) => ({
        ...q,
        options: q.options ? JSON.parse(q.options) : null,
      })),
    };

    return NextResponse.json(quizWithParsedOptions);
  } catch (error) {
    console.error('Error fetching quiz:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du quiz' },
      { status: 500 }
    );
  }
}

// DELETE /api/spaces/[spaceId]/quizzes/[quizId] - Delete a quiz
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string; quizId: string }> }
) {
  try {
    const user = await ensureUser();
    const { spaceId, quizId } = await params;

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    // Verify user owns the space or is an admin
    const space = await prisma.space.findFirst({
      where: {
        id: spaceId,
        OR: [
          { userId: user.id },
          { shares: { some: { userId: user.id, role: 'ADMIN' } } },
        ],
      },
    });

    if (!space) {
      return NextResponse.json(
        { error: 'Accès non autorisé' },
        { status: 403 }
      );
    }

    // Check if quiz exists and belongs to this space
    const quiz = await prisma.quiz.findFirst({
      where: {
        id: quizId,
        spaceId,
      },
    });

    if (!quiz) {
      return NextResponse.json({ error: 'Quiz non trouvé' }, { status: 404 });
    }

    // Delete the quiz (cascade will handle questions, attempts, answers)
    await prisma.quiz.delete({
      where: { id: quizId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting quiz:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du quiz' },
      { status: 500 }
    );
  }
}
