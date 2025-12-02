import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { ensureUser } from "@/lib/ensure-user";

// GET /api/spaces/[spaceId]/notes - Liste des notes du space
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const user = await ensureUser();
    const { spaceId } = await params;

    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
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
        { error: "Space non trouvé ou accès refusé" },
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
        createdAt: "desc",
      },
    });

    return NextResponse.json(notes);
  } catch (error) {
    console.error("Erreur lors de la récupération des notes:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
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
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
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
                role: { in: ["EDITOR", "ADMIN"] }, // Seuls les éditeurs et admins peuvent ajouter des notes
              },
            },
          },
        ],
      },
    });

    if (!space) {
      return NextResponse.json(
        {
          error:
            "Space non trouvé ou permissions insuffisantes pour ajouter des notes",
        },
        { status: 404 }
      );
    }

    // Récupérer le fichier depuis le FormData
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const title = formData.get("title") as string | null;
    const extractedTextFromClient = formData.get("extractedText") as
      | string
      | null;
    const language =
      (formData.get("language") as string | null)?.toUpperCase() || "FR";
    const allowedLanguages = ["FR", "EN", "ES"];

    if (!file) {
      return NextResponse.json(
        { error: "Aucun fichier fourni" },
        { status: 400 }
      );
    }

    // Valider le type de fichier
    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Seuls les fichiers PDF sont acceptés" },
        { status: 400 }
      );
    }

    // Valider la taille (max 10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Le fichier est trop volumineux (max 10MB)" },
        { status: 400 }
      );
    }

    // Convertir le fichier en buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Utiliser le texte extrait côté client si disponible, sinon extraire côté serveur
    let extractedText = extractedTextFromClient || "";

    console.log("=== EXTRACTION PDF ===");
    console.log("Taille du buffer PDF:", buffer.length, "bytes");
    console.log("Type MIME:", file.type);
    console.log("Nom du fichier:", file.name);
    console.log("Texte extrait côté client?", !!extractedTextFromClient);

    // Si pas de texte du client, essayer d'extraire côté serveur avec unpdf
    if (!extractedText || extractedText.trim().length === 0) {
      console.log("Tentative d'extraction côté serveur avec unpdf...");
      try {
        const { extractText, getDocumentProxy } = await import("unpdf");
        console.log("unpdf importé avec succès");

        // Créer le proxy du document
        const pdf = await getDocumentProxy(new Uint8Array(buffer));
        console.log("Document PDF chargé, pages:", pdf.numPages);

        // Extraire le texte
        const { text, totalPages } = await extractText(pdf, {
          mergePages: true,
        });
        extractedText = text || "";

        console.log(
          "✅ Texte extrait côté serveur avec unpdf:",
          extractedText.length,
          "caractères"
        );
        console.log("Nombre total de pages:", totalPages);

        if (extractedText.length > 0) {
          console.log("Aperçu (200 premiers caractères):");
          console.log(extractedText.substring(0, 200));
        }
      } catch (serverError) {
        console.error("❌ Extraction côté serveur échouée:", serverError);
        console.error(
          "Détails:",
          serverError instanceof Error ? serverError.message : "Unknown"
        );
        extractedText = "";
      }
    }

    console.log("Longueur du texte final:", extractedText.length, "caractères");

    if (extractedText.length > 0) {
      console.log("✅ Texte disponible pour la génération");
      console.log("Aperçu (200 premiers caractères):");
      console.log(extractedText.substring(0, 200));
    } else {
      console.warn(
        "⚠️ Aucun texte extrait. Le PDF sera enregistré sans extraction."
      );
    }

    console.log("=== FIN EXTRACTION PDF ===");

    // Créer la note dans la base de données
    const note = await prisma.note.create({
      data: {
        title: title || file.name.replace(".pdf", ""),
        filename: file.name,
        pdfData: buffer,
        fileSize: file.size,
        mimeType: file.type,
        extractedText,
        spaceId,
        language: (allowedLanguages.includes(language)
          ? language
          : "FR") as any,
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
    console.error("Erreur lors de l'upload du PDF:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
