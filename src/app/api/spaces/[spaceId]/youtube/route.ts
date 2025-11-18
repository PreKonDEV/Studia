import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ensureUser } from '@/lib/ensure-user';
import { YoutubeTranscript } from 'youtube-transcript';

// POST /api/spaces/[spaceId]/youtube - Import YouTube video transcript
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

    // Vérifier que l'utilisateur a accès à ce space
    const space = await prisma.space.findUnique({
      where: { id: spaceId },
    });

    if (!space) {
      return NextResponse.json(
        { error: 'Space non trouvé' },
        { status: 404 }
      );
    }

    // Vérifier si l'utilisateur est propriétaire
    const isOwner = space.userId === user.id;

    // Vérifier si l'utilisateur a un partage avec permissions suffisantes
    let hasEditPermission = false;
    if (!isOwner) {
      const spaceShare = await prisma.spaceShare.findUnique({
        where: {
          spaceId_userId: {
            spaceId: spaceId,
            userId: user.id,
          },
        },
      });

      hasEditPermission = spaceShare && (spaceShare.role === 'EDITOR' || spaceShare.role === 'ADMIN');
    }

    if (!isOwner && !hasEditPermission) {
      return NextResponse.json(
        { error: 'Permissions insuffisantes pour ajouter des notes' },
        { status: 403 }
      );
    }

    // Récupérer l'URL et le titre depuis le body
    const body = await request.json();
    const { url, title } = body;

    if (!url || typeof url !== 'string') {
      return NextResponse.json(
        { error: 'URL YouTube requise' },
        { status: 400 }
      );
    }

    // Extraire l'ID de la vidéo YouTube
    let videoId: string | null = null;
    try {
      const urlObj = new URL(url);
      if (urlObj.hostname.includes('youtube.com')) {
        videoId = urlObj.searchParams.get('v');
      } else if (urlObj.hostname.includes('youtu.be')) {
        videoId = urlObj.pathname.slice(1);
      }
    } catch {
      return NextResponse.json(
        { error: 'URL YouTube invalide' },
        { status: 400 }
      );
    }

    if (!videoId) {
      return NextResponse.json(
        { error: 'Impossible d\'extraire l\'ID de la vidéo YouTube' },
        { status: 400 }
      );
    }

    // Récupérer la transcription
    let transcriptData;
    try {
      console.log('Fetching transcript for video ID:', videoId);
      transcriptData = await YoutubeTranscript.fetchTranscript(videoId);
      console.log('Transcript fetched successfully, entries:', transcriptData.length);
    } catch (error) {
      console.error('Erreur lors de la récupération de la transcription:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
      return NextResponse.json(
        { 
          error: 'Impossible de récupérer la transcription. Vérifiez que la vidéo a des sous-titres disponibles.',
          details: errorMessage 
        },
        { status: 400 }
      );
    }

    // Formater la transcription en texte
    const transcriptText = transcriptData
      .map((entry: { text: string }) => entry.text)
      .join(' ');

    if (!transcriptText.trim()) {
      return NextResponse.json(
        { error: 'La transcription est vide' },
        { status: 400 }
      );
    }

    // Générer un titre par défaut si non fourni
    const noteTitle = title && title.trim() 
      ? title.trim() 
      : `Transcription YouTube - ${videoId}`;

    // Créer un PDF "virtuel" avec la transcription
    // On simule un fichier PDF en stockant la transcription comme texte
    const filename = `youtube-${videoId}.txt`;
    const textBuffer = Buffer.from(transcriptText, 'utf-8');

    // Créer la note dans la base de données
    const note = await prisma.note.create({
      data: {
        title: noteTitle,
        filename,
        pdfData: textBuffer, // Stocker le texte comme "pdfData"
        fileSize: textBuffer.length,
        mimeType: 'text/plain', // Type MIME pour texte
        extractedText: transcriptText,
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
    console.error('Erreur lors de l\'importation YouTube:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
