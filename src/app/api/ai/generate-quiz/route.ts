import { NextRequest, NextResponse } from 'next/server';
import { generateQuizFromPDF } from '@/lib/claude';
import { ensureUser } from '@/lib/ensure-user';
import { prisma } from '@/lib/prisma';

/**
 * POST /api/ai/generate-quiz
 * Generate AI-powered quiz questions from a PDF's extracted text
 * 
 * Request body:
 * {
 *   "noteId": "string" - The ID of the note/PDF to generate quiz from
 *   "numberOfQuestions": number - Optional, defaults to 5
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const user = await ensureUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    // Verify Claude API key is configured
    if (!process.env.CLAUDE_API_KEY) {
      console.error('CLAUDE_API_KEY is not configured');
      return NextResponse.json(
        { error: 'Configuration IA manquante' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { noteId, numberOfQuestions = 5 } = body;

    if (!noteId) {
      return NextResponse.json(
        { error: 'noteId requis' },
        { status: 400 }
      );
    }

    // Get the note with extracted text
    const note = await prisma.note.findUnique({
      where: { id: noteId },
      include: {
        space: {
          select: { userId: true },
        },
      },
    });

    if (!note) {
      return NextResponse.json(
        { error: 'Note non trouvée' },
        { status: 404 }
      );
    }

    // Verify user owns this note
    if (note.space.userId !== user.id) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 403 }
      );
    }

    if (!note.extractedText) {
      return NextResponse.json(
        { error: 'Aucun texte extrait du PDF' },
        { status: 400 }
      );
    }

    // Limit text length to avoid excessive API costs
    const MAX_TEXT_LENGTH = 50000; // ~12,500 tokens
    const textToProcess = note.extractedText.slice(0, MAX_TEXT_LENGTH);

    // Generate quiz using Claude
    const generatedQuiz = await generateQuizFromPDF(
      textToProcess,
      numberOfQuestions
    );

    // Parse the JSON response
    let quizData;
    try {
      quizData = JSON.parse(generatedQuiz);
    } catch (parseError) {
      console.error('Failed to parse quiz JSON:', parseError);
      return NextResponse.json(
        { error: 'Erreur lors du formatage du quiz' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      quiz: quizData,
      noteId: note.id,
      title: note.title,
    });
  } catch (error) {
    console.error('Error generating quiz with Claude:', error);
    return NextResponse.json(
      { 
        error: 'Erreur lors de la génération du quiz',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

