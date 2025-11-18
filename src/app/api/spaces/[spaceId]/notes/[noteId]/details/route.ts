import { NextRequest, NextResponse } from 'next/server';
import { ensureUser } from '@/lib/ensure-user';
import { prisma } from '@/lib/prisma';

// GET /api/spaces/[spaceId]/notes/[noteId]/details - Récupérer les détails de la note
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string; noteId: string }> }
) {
  try {
    const user = await ensureUser();
    const { spaceId, noteId } = await params;

    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    // Récupérer la note avec vérification de l'espace et des permissions
    const note = await prisma.note.findUnique({
      where: { id: noteId },
      include: {
        space: {
          include: {
            shares: {
              where: { userId: user.id },
              select: { role: true },
            },
          },
        },
      },
    });

    if (!note) {
      return NextResponse.json(
        { error: 'Note non trouvée' },
        { status: 404 }
      );
    }

    // Vérifier que la note appartient au bon space
    if (note.spaceId !== spaceId) {
      return NextResponse.json(
        { error: 'Note non trouvée dans ce space' },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur a accès (propriétaire ou partage)
    const isOwner = note.space.userId === user.id;
    const hasSharedAccess = note.space.shares.length > 0;

    if (!isOwner && !hasSharedAccess) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 403 }
      );
    }

    // Retourner les détails de la note (sans le pdfData qui est binaire)
    return NextResponse.json({
      id: note.id,
      title: note.title,
      filename: note.filename,
      fileSize: note.fileSize,
      mimeType: note.mimeType,
      extractedText: note.extractedText,
      generatedNotes: note.generatedNotes,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des détails de la note:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

