import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { ensureUser } from '@/lib/ensure-user';

// GET /api/spaces/[spaceId]/notes/[noteId] - Télécharger le PDF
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

    // Retourner le PDF
    return new NextResponse(note.pdfData, {
      headers: {
        'Content-Type': note.mimeType,
        'Content-Disposition': `inline; filename="${encodeURIComponent(note.filename)}"`,
        'Content-Length': note.fileSize.toString(),
      },
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du PDF:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

// DELETE /api/spaces/[spaceId]/notes/[noteId] - Supprimer une note
export async function DELETE(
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

    // Récupérer la note avec vérification de l'espace et permissions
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

    // Vérifier que l'utilisateur a les permissions pour supprimer (propriétaire ou admin)
    const isOwner = note.space.userId === user.id;
    const isAdmin = note.space.shares.some(share => share.role === 'ADMIN');

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: 'Non autorisé - seuls le propriétaire et les admins peuvent supprimer' },
        { status: 403 }
      );
    }

    // Supprimer la note
    await prisma.note.delete({
      where: { id: noteId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erreur lors de la suppression de la note:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

