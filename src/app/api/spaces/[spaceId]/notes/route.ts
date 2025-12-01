import { NextRequest, NextResponse } from 'next/server';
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

    // Vérifier que l'utilisateur a accès à ce space (propriétaire ou partage)
    const space = await prisma.space.findFirst({
      where: {
        id: spaceId,
        OR: [
          { userId: user.id }, // Propriétaire
          {
            shares: {
              some: {
                userId: user.id, // Accès partagé
              },
            },
          },
        ],
      },
    });

    if (!space) {
      return NextResponse.json(
        { error: 'Space non trouvé ou accès refusé' },
        { status: 404 }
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
        generatedNotes: true, // Inclure les notes générées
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
  const { spaceId } = await params;
  
  try {
    const user = await ensureUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié - veuillez vous connecter' },
        { status: 401 }
      );
    }

    // Vérifier que l'utilisateur a accès à ce space et peut ajouter des notes
    const space = await prisma.space.findFirst({
      where: {
        id: spaceId,
        OR: [
          { userId: user.id }, // Propriétaire
          {
            shares: {
              some: {
                userId: user.id,
                role: { in: ['EDITOR', 'ADMIN'] }, // Seuls les éditeurs et admins peuvent ajouter des notes
              },
            },
          },
        ],
      },
    });

    if (!space) {
      return NextResponse.json(
        { error: 'Space non trouvé ou permissions insuffisantes pour ajouter des notes' },
        { status: 404 }
      );
    }

    // Récupérer le fichier depuis le FormData
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const title = formData.get('title') as string | null;
    const extractedTextFromClient = formData.get('extractedText') as string | null;

    console.log('📝 Requête d\'upload reçue:', {
      hasFile: !!file,
      fileName: file?.name,
      fileSize: file?.size,
      fileType: file?.type,
      title: title,
      spaceId: spaceId,
      hasExtractedText: !!extractedTextFromClient,
      extractedTextLength: extractedTextFromClient?.length || 0
    });

    if (!file) {
      console.error('❌ Aucun fichier fourni');
      return NextResponse.json(
        { error: 'Aucun fichier fourni dans la requête' },
        { status: 400 }
      );
    }

    // Valider le type de fichier
    if (file.type !== 'application/pdf') {
      console.error('❌ Type de fichier invalide:', file.type);
      return NextResponse.json(
        { error: `Type de fichier non supporté: ${file.type}. Seuls les fichiers PDF sont acceptés après conversion.` },
        { status: 400 }
      );
    }

    // Valider la taille (max 10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_FILE_SIZE) {
      console.error('❌ Fichier trop volumineux:', file.size, 'bytes');
      return NextResponse.json(
        { error: `Le fichier est trop volumineux (${(file.size / 1024 / 1024).toFixed(1)} MB). Taille maximale: 10 MB` },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      console.error('❌ Fichier vide');
      return NextResponse.json(
        { error: 'Le fichier est vide ou corrompu' },
        { status: 400 }
      );
    }

    // Convertir le fichier en buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Utiliser le texte extrait côté client si disponible, sinon extraire côté serveur
    let extractedText = extractedTextFromClient || '';
    
    console.log('=== EXTRACTION PDF ===');
    console.log('Taille du buffer PDF:', buffer.length, 'bytes');
    console.log('Type MIME:', file.type);
    console.log('Nom du fichier:', file.name);
    console.log('Texte extrait côté client?', !!extractedTextFromClient);
    
    // Si pas de texte du client, essayer d'extraire côté serveur avec unpdf
    if (!extractedText || extractedText.trim().length === 0) {
      console.log('Tentative d\'extraction côté serveur avec unpdf...');
      try {
        const { extractText, getDocumentProxy } = await import('unpdf');
        console.log('unpdf importé avec succès');
        
        // Créer le proxy du document
        const pdf = await getDocumentProxy(new Uint8Array(buffer));
        console.log('Document PDF chargé, pages:', pdf.numPages);
        
        // Extraire le texte
        const { text, totalPages } = await extractText(pdf, { mergePages: true });
        extractedText = text || '';
        
        console.log('✅ Texte extrait côté serveur avec unpdf:', extractedText.length, 'caractères');
        console.log('Nombre total de pages:', totalPages);
        
        if (extractedText.length > 0) {
          console.log('Aperçu (200 premiers caractères):');
          console.log(extractedText.substring(0, 200));
        }
      } catch (serverError) {
        console.error('❌ Extraction côté serveur échouée:', serverError);
        console.error('Détails:', serverError instanceof Error ? serverError.message : 'Unknown');
        extractedText = '';
      }
    }
    
    console.log('Longueur du texte final:', extractedText.length, 'caractères');
    
    if (extractedText.length > 0) {
      console.log('✅ Texte disponible pour la génération');
      console.log('Aperçu (200 premiers caractères):');
      console.log(extractedText.substring(0, 200));
    } else {
      console.warn('⚠️ Aucun texte extrait. Le PDF sera enregistré sans extraction.');
    }
    
    console.log('=== FIN EXTRACTION PDF ===');

    // Créer la note dans la base de données
    console.log('💾 Création de la note en base de données...');
    try {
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

      console.log('✅ Note créée avec succès:', {
        id: note.id,
        title: note.title,
        fileSize: note.fileSize,
        hasExtractedText: !!note.extractedText,
        extractedTextLength: note.extractedText?.length || 0
      });

      return NextResponse.json(note, { status: 201 });
    } catch (dbError) {
      console.error('❌ Erreur lors de la création en base de données:', dbError);
      throw new Error('Erreur lors de l\'enregistrement en base de données: ' + (dbError instanceof Error ? dbError.message : 'Erreur inconnue'));
    }
  } catch (error) {
    console.error('❌ Erreur lors de l\'upload du PDF:', error);
    
    // Déterminer le type d'erreur pour un message plus précis
    let errorMessage = 'Erreur serveur inconnue';
    let statusCode = 500;
    
    if (error instanceof Error) {
      errorMessage = error.message;
      
      // Si c'est une erreur de validation ou de permissions, utiliser 400
      if (error.message.includes('Non autorisé') || error.message.includes('permissions')) {
        statusCode = 403;
      } else if (error.message.includes('non trouvé') || error.message.includes('not found')) {
        statusCode = 404;
      } else if (error.message.includes('validation') || error.message.includes('format') || error.message.includes('taille')) {
        statusCode = 400;
      }
    }
    
    console.error('❌ Code d\'erreur:', statusCode, 'Message:', errorMessage);
    
    return NextResponse.json(
      { 
        error: errorMessage,
        timestamp: new Date().toISOString(),
        requestInfo: {
          spaceId,
          method: 'POST',
          endpoint: `/api/spaces/${spaceId}/notes`
        }
      },
      { status: statusCode }
    );
  }
}

