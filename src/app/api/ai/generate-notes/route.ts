import { NextRequest, NextResponse } from 'next/server';
import { generateNotesFromPDF } from '@/lib/claude';
import { ensureUser } from '@/lib/ensure-user';
import { prisma } from '@/lib/prisma';

/**
 * POST /api/ai/generate-notes
 * Generate AI-powered notes from a PDF's extracted text
 * 
 * Request body:
 * {
 *   "noteId": "string" - The ID of the note/PDF to generate notes from
 * }
 */
export async function POST(request: NextRequest) {
  let requestBody: any = null;
  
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

    requestBody = await request.json();
    const { noteId } = requestBody;

    console.log('🤖 Requête de génération reçue:', {
      noteId,
      userId: user.id,
      timestamp: new Date().toISOString()
    });

    if (!noteId) {
      console.error('❌ noteId manquant dans la requête');
      return NextResponse.json(
        { error: 'noteId requis dans le corps de la requête' },
        { status: 400 }
      );
    }

    // Get the note with extracted text
    console.log('🔍 Recherche de la note:', noteId);
    const note = await prisma.note.findUnique({
      where: { id: noteId },
      include: {
        space: {
          select: { userId: true },
        },
      },
    });

    if (!note) {
      console.error('❌ Note non trouvée:', noteId);
      return NextResponse.json(
        { error: `Note avec l'ID ${noteId} non trouvée` },
        { status: 404 }
      );
    }

    console.log('✅ Note trouvée:', {
      id: note.id,
      title: note.title,
      spaceUserId: note.space.userId,
      currentUserId: user.id,
      hasExtractedText: !!note.extractedText,
      extractedTextLength: note.extractedText?.length || 0
    });

    // Verify user owns this note
    if (note.space.userId !== user.id) {
      console.error('❌ Utilisateur non autorisé:', {
        userId: user.id,
        spaceUserId: note.space.userId,
        noteId: note.id
      });
      return NextResponse.json(
        { error: 'Vous n\'êtes pas autorisé à générer des notes pour cette note' },
        { status: 403 }
      );
    }

    console.log('=== DÉBUT GÉNÉRATION DE NOTES ===');
    console.log('Note ID:', note.id);
    console.log('Note titre:', note.title);
    console.log('Texte extrait présent?', !!note.extractedText);
    console.log('Longueur du texte extrait:', note.extractedText?.length || 0);
    
    if (note.extractedText) {
      console.log('Aperçu du texte (100 premiers caractères):', note.extractedText.substring(0, 100));
    }

    if (!note.extractedText || note.extractedText.trim().length === 0) {
      console.error('❌ ERREUR: Aucun texte extrait du PDF pour la note', note.id);
      return NextResponse.json(
        { error: 'Aucun texte extrait du PDF. Vérifiez que le PDF contient du texte sélectionnable (pas une image scannée).' },
        { status: 400 }
      );
    }

    // Limit text length to avoid excessive API costs
    const MAX_TEXT_LENGTH = 50000; // ~12,500 tokens
    const textToProcess = note.extractedText.slice(0, MAX_TEXT_LENGTH);
    
    console.log('Longueur du texte à traiter:', textToProcess.length);
    console.log('🤖 Envoi à Claude API...');

    // Generate notes using Claude
    const generatedNotes = await generateNotesFromPDF(textToProcess);
    
    console.log('✅ Notes générées avec succès');
    console.log('Longueur des notes générées:', generatedNotes.length);

    // Save generated notes to database
    await prisma.note.update({
      where: { id: note.id },
      data: { generatedNotes }
    });

    return NextResponse.json({
      success: true,
      notes: generatedNotes,
      noteId: note.id,
      title: note.title,
    });
  } catch (error) {
    console.error('❌ Erreur lors de la génération de notes:', error);
    
    let errorMessage = 'Erreur lors de la génération des notes';
    let statusCode = 500;
    
    if (error instanceof Error) {
      errorMessage = error.message;
      
      // Catégoriser les erreurs pour un meilleur diagnostic
      if (error.message.includes('Claude API') || error.message.includes('API_KEY')) {
        errorMessage = 'Erreur de configuration de l\'IA. Contactez l\'administrateur.';
      } else if (error.message.includes('Non authentifié')) {
        statusCode = 401;
      } else if (error.message.includes('Non autorisé') || error.message.includes('autorisé')) {
        statusCode = 403;
      } else if (error.message.includes('non trouvé') || error.message.includes('not found')) {
        statusCode = 404;
      } else if (error.message.includes('texte extrait')) {
        statusCode = 400;
        errorMessage = 'Le document ne contient pas de texte extractible. Vérifiez qu\'il ne s\'agit pas d\'une image scannée.';
      }
    }
    
    console.error('❌ Réponse d\'erreur:', { statusCode, errorMessage });
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : 'Unknown error') : undefined,
        timestamp: new Date().toISOString(),
        noteId: requestBody?.noteId
      },
      { status: statusCode }
    );
  }
}

