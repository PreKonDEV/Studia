import { NextRequest, NextResponse } from "next/server";
import { generateNotesFromPDF } from "@/lib/claude";
import { ensureUser } from "@/lib/ensure-user";
import { prisma } from "@/lib/prisma";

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
  try {
    const user = await ensureUser();

    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    // Verify Claude API key is configured
    if (!process.env.CLAUDE_API_KEY) {
      console.error("CLAUDE_API_KEY is not configured");
      return NextResponse.json(
        { error: "Configuration IA manquante" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { noteId, language } = body;

    if (!noteId) {
      return NextResponse.json({ error: "noteId requis" }, { status: 400 });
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
      return NextResponse.json({ error: "Note non trouvée" }, { status: 404 });
    }

    // Verify user owns this note
    if (note.space.userId !== user.id) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
    }

    console.log("=== DÉBUT GÉNÉRATION DE NOTES ===");
    console.log("Note ID:", note.id);
    console.log("Note titre:", note.title);
    console.log("Texte extrait présent?", !!note.extractedText);
    console.log("Longueur du texte extrait:", note.extractedText?.length || 0);

    if (note.extractedText) {
      console.log(
        "Aperçu du texte (100 premiers caractères):",
        note.extractedText.substring(0, 100)
      );
    }

    if (!note.extractedText || note.extractedText.trim().length === 0) {
      console.error(
        "❌ ERREUR: Aucun texte extrait du PDF pour la note",
        note.id
      );
      return NextResponse.json(
        {
          error:
            "Aucun texte extrait du PDF. Vérifiez que le PDF contient du texte sélectionnable (pas une image scannée).",
        },
        { status: 400 }
      );
    }

    // Limit text length to avoid excessive API costs
    const MAX_TEXT_LENGTH = 50000; // ~12,500 tokens
    const textToProcess = note.extractedText.slice(0, MAX_TEXT_LENGTH);

    console.log("Longueur du texte à traiter:", textToProcess.length);
    console.log("🤖 Envoi à Claude API...");

    const targetLanguage = (language || note.language || "FR") as string;

    // Generate notes using Claude
    const generatedNotes = await generateNotesFromPDF(
      textToProcess,
      targetLanguage
    );

    console.log("✅ Notes générées avec succès");
    console.log("Longueur des notes générées:", generatedNotes.length);

    // Save generated notes to database
    await prisma.note.update({
      where: { id: note.id },
      data: { generatedNotes },
    });

    return NextResponse.json({
      success: true,
      notes: generatedNotes,
      noteId: note.id,
      title: note.title,
    });
  } catch (error) {
    console.error("Error generating notes with Claude:", error);
    return NextResponse.json(
      {
        error: "Erreur lors de la génération des notes",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
