import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { ensureUser } from '@/lib/ensure-user';

// GET /api/spaces/[spaceId]/notes - Liste des notes du space
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const user = await ensureUser();
    const { spaceId } = await params;

    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    // Vérifier que l'utilisateur possède ce space
    const space = await prisma.space.findUnique({
      where: { id: spaceId },
      select: { userId: true },
    });

    if (!space) {
      return NextResponse.json(
        { error: 'Space non trouvé' },
        { status: 404 }
      );
    }

    if (space.userId !== user.id) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 403 }
      );
    }

    const notes = await prisma.note.findMany({
      where: { spaceId },
      select: {
        id: true,
        title: true,
        filename: true,
        fileSize: true,
        mimeType: true,
        extractedText: true,
        createdAt: true,
        updatedAt: true,
        // Ne pas inclure pdfData pour économiser de la bande passante
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(notes);
  } catch (error) {
    console.error('Erreur lors de la récupération des notes:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

// POST /api/spaces/[spaceId]/notes - Upload d'un PDF
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const user = await ensureUser();
    const { spaceId } = await params;

    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    // Vérifier que l'utilisateur possède ce space
    const space = await prisma.space.findUnique({
      where: { id: spaceId },
      select: { userId: true },
    });

    if (!space) {
      return NextResponse.json(
        { error: 'Space non trouvé' },
        { status: 404 }
      );
    }

    if (space.userId !== user.id) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 403 }
      );
    }

    // Récupérer le fichier depuis le FormData
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const title = formData.get('title') as string | null;

    if (!file) {
      return NextResponse.json(
        { error: 'Aucun fichier fourni' },
        { status: 400 }
      );
    }

    // Valider le type de fichier
    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'Seuls les fichiers PDF sont acceptés' },
        { status: 400 }
      );
    }

    // Valider la taille (max 10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'Le fichier est trop volumineux (max 10MB)' },
        { status: 400 }
      );
    }

    // Convertir le fichier en buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Extraire le texte du PDF
    let extractedText = '';
    try {
      // Utiliser dynamic import pour pdf-parse
      const pdfParse = await import('pdf-parse');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pdfData = await (pdfParse as any)(buffer);
      extractedText = pdfData.text;
    } catch (error) {
      console.error('Erreur lors de l\'extraction du texte PDF:', error);
      // Continuer même si l'extraction échoue
    }

    // Créer la note dans la base de données
    const note = await prisma.note.create({
      data: {
        title: title || file.name.replace('.pdf', ''),
        filename: file.name,
        pdfData: buffer,
        fileSize: file.size,
        mimeType: file.type,
        extractedText,
        spaceId,
      },
      select: {
        id: true,
        title: true,
        filename: true,
        fileSize: true,
        mimeType: true,
        extractedText: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(note, { status: 201 });
  } catch (error) {
    console.error('Erreur lors de l\'upload du PDF:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

