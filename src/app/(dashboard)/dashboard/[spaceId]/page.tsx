"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Download,
  Trash2,
  Eye,
  ArrowLeft,
  Search,
  Share2,
  Sparkles,
  Loader2,
  ListChecks,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddNoteDialog } from "@/components/add-note-dialog";
import { SpaceShare } from "@/components/space-share";
import { MarkdownNoteViewer } from "@/components/markdown-note-viewer";
import { PdfViewerModal } from "@/components/pdf-viewer-modal";
import { CreateQuizDialog } from "@/components/create-quiz-dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import Link from "next/link";
import { refreshSpaces } from "@/hooks/use-spaces";

type Note = {
  id: string;
  title: string;
  filename: string;
  fileSize: number;
  mimeType: string;
  language?: string;
  extractedText?: string | null;
  generatedNotes?: string | null;
  createdAt: string;
  updatedAt: string;
};

type Quiz = {
  id: string;
  name: string;
  description?: string | null;
  difficulty: string;
  academicLevel: string;
  language?: string;
  noteId?: string | null;
  note?: { title: string } | null;
  _count: { questions: number };
  createdAt: string;
};

type Space = {
  id: string;
  name: string;
  description?: string | null;
  color?: string | null;
  subject?: string | null;
  notes: Note[];
  isOwner: boolean;
  userRole: "OWNER" | "ADMIN" | "EDITOR" | "VIEWER";
};

const LANGUAGE_LABELS: Record<string, string> = {
  FR: "Français",
  EN: "English",
  ES: "Español",
};

export default function SpacePage({
  params,
}: {
  params: Promise<{ spaceId: string }>;
}) {
  const { spaceId } = React.use(params);
  const router = useRouter();
  const [space, setSpace] = useState<Space | null>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);
  const [quizToDelete, setQuizToDelete] = useState<Quiz | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [viewingNote, setViewingNote] = useState<Note | null>(null);
  const [deleteSpaceOpen, setDeleteSpaceOpen] = useState(false);
  const [deletingSpace, setDeletingSpace] = useState(false);
  const [loadingNoteDetails, setLoadingNoteDetails] = useState(false);
  const [activeTab, setActiveTab] = useState("notes");

  const fetchSpace = async () => {
    try {
      const response = await fetch(`/api/spaces/${spaceId}`);
      if (response.ok) {
        const data = await response.json();
        setSpace(data);
      } else if (response.status === 404) {
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Erreur lors du chargement du space:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuizzes = async () => {
    try {
      const response = await fetch(`/api/spaces/${spaceId}/quizzes`);
      if (response.ok) {
        const data = await response.json();
        setQuizzes(data);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des quiz:", error);
    }
  };

  useEffect(() => {
    fetchSpace();
    fetchQuizzes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spaceId]);

  const handleUploadComplete = () => {
    fetchSpace();
    // Refresh sidebar to update note count
    refreshSpaces();
  };

  const handleDelete = async () => {
    if (!noteToDelete) return;

    setDeleting(true);
    try {
      const response = await fetch(
        `/api/spaces/${spaceId}/notes/${noteToDelete.id}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        setNoteToDelete(null);
        fetchSpace();
        // Refresh sidebar to update note count
        refreshSpaces();
      }
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteQuiz = async () => {
    if (!quizToDelete) return;

    setDeleting(true);
    try {
      const response = await fetch(
        `/api/spaces/${spaceId}/quizzes/${quizToDelete.id}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        setQuizToDelete(null);
        fetchQuizzes();
      }
    } catch (error) {
      console.error("Erreur lors de la suppression du quiz:", error);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteSpace = async () => {
    setDeletingSpace(true);
    try {
      const res = await fetch(`/api/spaces/${spaceId}`, { method: "DELETE" });
      if (res.ok) {
        // Refresh the sidebar spaces list before navigating
        refreshSpaces();
        // Navigate to dashboard after a brief delay to ensure state updates
        setTimeout(() => {
          router.push("/dashboard");
        }, 100);
      } else {
        console.error(
          "Échec lors de la suppression de l'espace:",
          await res.text()
        );
      }
    } catch (err) {
      console.error("Erreur lors de la suppression de l'espace:", err);
    } finally {
      setDeletingSpace(false);
      setDeleteSpaceOpen(false);
    }
  };

  const handleViewNote = async (note: Note) => {
    // Si la note a potentiellement des notes générées, recharger les détails complets
    if (note.generatedNotes !== undefined && note.generatedNotes !== null) {
      console.log("Note a déjà generatedNotes, affichage direct");
      setViewingNote(note);
    } else {
      // Recharger les détails complets de la note
      console.log("Rechargement des détails complets de la note...");
      setLoadingNoteDetails(true);
      try {
        const response = await fetch(
          `/api/spaces/${spaceId}/notes/${note.id}/details`
        );
        if (response.ok) {
          const fullNote = await response.json();
          console.log(
            "Note complète chargée, a generatedNotes?",
            !!fullNote.generatedNotes
          );
          setViewingNote(fullNote);
        } else {
          // Fallback: afficher la note telle quelle
          setViewingNote(note);
        }
      } catch (error) {
        console.error("Erreur chargement détails:", error);
        setViewingNote(note);
      } finally {
        setLoadingNoteDetails(false);
      }
    }
  };

  const handleDownload = (note: Note) => {
    const url = `/api/spaces/${spaceId}/notes/${note.id}`;
    const link = document.createElement("a");
    link.href = url;
    link.download = note.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredNotes = space?.notes.filter((note) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      note.title.toLowerCase().includes(query) ||
      note.filename.toLowerCase().includes(query) ||
      note.extractedText?.toLowerCase().includes(query)
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    );
  }

  if (!space) {
    return null;
  }

  // Si on visualise une note, afficher le visualiseur
  if (viewingNote) {
    // Si la note a du markdown généré, l'afficher; sinon afficher le PDF
    if (viewingNote.generatedNotes) {
      return (
        <div className="space-y-6">
          {/* Header du visualiseur */}
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewingNote(null)}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{viewingNote.title}</h1>
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Sparkles className="h-3 w-3" />
                Notes générées par l'IA
              </p>
            </div>
            <PdfViewerModal
              noteId={viewingNote.id}
              spaceId={spaceId}
              noteTitle={viewingNote.title}
            />
            <Button
              variant="outline"
              onClick={() => handleDownload(viewingNote)}
            >
              <Download className="mr-2 h-4 w-4" />
              Télécharger
            </Button>
            <Button
              variant="destructive"
              onClick={() => setNoteToDelete(viewingNote)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Supprimer
            </Button>
          </div>

          {/* Visualiseur Markdown */}
          <Card className="p-0">
            <MarkdownNoteViewer content={viewingNote.generatedNotes} />
          </Card>
        </div>
      );
    }

    // Affichage PDF par défaut
    return (
      <div className="space-y-6">
        {/* Header du visualiseur */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setViewingNote(null)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{viewingNote.title}</h1>
            <p className="text-sm text-muted-foreground">
              {viewingNote.filename}
            </p>
          </div>
          <Button variant="outline" onClick={() => handleDownload(viewingNote)}>
            <Download className="mr-2 h-4 w-4" />
            Télécharger
          </Button>
          <Button
            variant="destructive"
            onClick={() => setNoteToDelete(viewingNote)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Supprimer
          </Button>
        </div>

        {/* Visualiseur PDF */}
        <div className="w-full h-[calc(100vh-12rem)] border rounded-lg overflow-hidden bg-muted/50">
          <iframe
            src={`/api/spaces/${spaceId}/notes/${viewingNote.id}`}
            className="w-full h-full"
            title={viewingNote.title}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: space.color || "#3b82f6" }}
            >
              <FileText className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex flex-col">
                <div className="flex items-center gap-3">
                  <h1 className="text-3xl font-bold">{space.name}</h1>
                </div>
                {space.description && (
                  <p className="text-muted-foreground mt-1">
                    {space.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Objet/matière au-dessus du bouton partager */}
        <div className="flex flex-col items-end gap-3">
          {space.subject && (
            <span
              className="inline-flex items-center rounded-md px-2 py-1 text-sm font-bold text-white"
              style={{ backgroundColor: space.color || "#3b82f6" }}
            >
              {space.subject}
            </span>
          )}
          <div className="flex items-center gap-2">
            {/* Quiz button for entire space */}
            <CreateQuizDialog
              spaceId={spaceId}
              spaceName={space.name}
              onQuizCreated={fetchQuizzes}
            />

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Share2 className="h-4 w-4" />
                  Partager
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    Partager l&apos;espace &quot;{space.name}&quot;
                  </DialogTitle>
                </DialogHeader>
                <SpaceShare
                  spaceId={spaceId}
                  spaceName={space.name}
                  isOwner={space.isOwner}
                  userRole={space.userRole}
                />
              </DialogContent>
            </Dialog>

            <AlertDialog
              open={deleteSpaceOpen}
              onOpenChange={(open) => setDeleteSpaceOpen(open)}
            >
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Supprimer cet espace ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Cette action supprimera définitivement l&apos;espace{" "}
                    <strong>{space.name}</strong> et toutes les notes qu&apos;il
                    contient.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={deletingSpace}>
                    Annuler
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteSpace}
                    disabled={deletingSpace}
                    className="bg-red-500 hover:bg-red-600"
                  >
                    {deletingSpace ? "Suppression..." : "Supprimer l'espace"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>

              <Button
                variant="outline"
                onClick={() => setDeleteSpaceOpen(true)}
                className="gap-2"
                title="Supprimer l'espace"
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </AlertDialog>
          </div>
        </div>
      </div>

      {/* Tabs for Notes and Quizzes */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="notes" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Notes ({space.notes.length})
          </TabsTrigger>
          <TabsTrigger value="quizzes" className="flex items-center gap-2">
            <ListChecks className="h-4 w-4" />
            Quiz ({quizzes.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="notes" className="space-y-4 mt-4">
          {/* Add Note Section */}
          <div className="flex justify-center">
            <AddNoteDialog
              spaceId={spaceId}
              onUploadComplete={handleUploadComplete}
            />
          </div>

          {/* Search and Notes List */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher dans vos notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <span className="text-sm text-muted-foreground whitespace-nowrap">
                {filteredNotes?.length || 0} note
                {filteredNotes?.length !== 1 ? "s" : ""}
              </span>
            </div>

            {filteredNotes && filteredNotes.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    {searchQuery
                      ? "Aucune note trouvée"
                      : "Aucune note dans ce space"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {filteredNotes?.map((note) => (
                  <Card
                    key={note.id}
                    className="hover:shadow-md transition-shadow"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg truncate flex items-center gap-2">
                            {note.title}
                            {note.generatedNotes && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300">
                                <Sparkles className="h-3 w-3" />
                                Notes IA
                              </span>
                            )}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-4 mt-2">
                            <span>{note.filename}</span>
                            <span>•</span>
                            <span>
                              {(note.fileSize / 1024 / 1024).toFixed(2)} MB
                            </span>
                            <span>•</span>
                            <span>
                              {formatDistanceToNow(new Date(note.createdAt), {
                                addSuffix: true,
                                locale: fr,
                              })}
                            </span>
                            <span>•</span>
                            {note.language && (
                              <Badge variant="outline" className="text-xs">
                                {LANGUAGE_LABELS[note.language] ||
                                  note.language}
                              </Badge>
                            )}
                          </CardDescription>
                          {note.extractedText && searchQuery && (
                            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                              {note.extractedText.substring(0, 200)}...
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2 ml-4">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleViewNote(note)}
                            disabled={loadingNoteDetails}
                            title="Visualiser"
                          >
                            {loadingNoteDetails ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                          <CreateQuizDialog
                            spaceId={spaceId}
                            noteId={note.id}
                            noteName={note.title}
                            onQuizCreated={fetchQuizzes}
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDownload(note)}
                            title="Télécharger"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setNoteToDelete(note)}
                            title="Supprimer"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="quizzes" className="space-y-4 mt-4">
          {quizzes.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <ListChecks className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">
                  Aucun quiz dans cet espace
                </p>
                <CreateQuizDialog
                  spaceId={spaceId}
                  spaceName={space.name}
                  onQuizCreated={fetchQuizzes}
                />
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {quizzes.map((quiz) => (
                <Card
                  key={quiz.id}
                  className="hover:shadow-md transition-shadow"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg truncate flex items-center gap-2">
                          {quiz.name}
                          <Badge variant="secondary" className="text-xs">
                            {quiz._count.questions} question
                            {quiz._count.questions !== 1 ? "s" : ""}
                          </Badge>
                        </CardTitle>
                        <CardDescription className="flex items-center gap-4 mt-2 flex-wrap">
                          <span className="capitalize">
                            {quiz.difficulty === "easy" && "Facile"}
                            {quiz.difficulty === "medium" && "Moyen"}
                            {quiz.difficulty === "difficult" && "Difficile"}
                            {quiz.difficulty === "expert" && "Expert"}
                          </span>

                          {/* <span>•</span> */}

                          <span className="capitalize">
                            {quiz.academicLevel === "primary" && "Primaire"}
                            {quiz.academicLevel === "elementary" &&
                              "Secondaire"}
                            {quiz.academicLevel === "collegial" && "Collégial"}
                            {quiz.academicLevel === "bachelor" &&
                              "Baccalauréat"}
                            {quiz.academicLevel === "master" && "Maîtrise"}
                            {quiz.academicLevel === "doctorate" && "Doctorat"}
                          </span>

                          {/* <span>•</span> */}

                          {quiz.note && (
                            <>
                              <span className="text-xs bg-muted px-2 py-0.5 rounded">
                                Basé sur: {quiz.note.title}
                              </span>
                              <span>•</span>
                            </>
                          )}

                          {quiz.language && (
                            <>
                              <Badge variant="outline" className="text-xs">
                                {LANGUAGE_LABELS[quiz.language] ||
                                  quiz.language}
                              </Badge>
                              <span>•</span>
                            </>
                          )}

                          <span>
                            {formatDistanceToNow(new Date(quiz.createdAt), {
                              addSuffix: true,
                              locale: fr,
                            })}
                          </span>
                        </CardDescription>
                        {quiz.description && (
                          <>
                            <span>•</span>
                            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                              {quiz.description}
                            </p>
                          </>
                        )}
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() =>
                            router.push(`/dashboard/${spaceId}/quiz/${quiz.id}`)
                          }
                        >
                          <ListChecks className="mr-2 h-4 w-4" />
                          Commencer
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setQuizToDelete(quiz)}
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Delete Note Confirmation Dialog */}
      <AlertDialog
        open={!!noteToDelete}
        onOpenChange={() => setNoteToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette note ?</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer &ldquo;{noteToDelete?.title}
              &rdquo; ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-500 hover:bg-red-600"
            >
              {deleting ? "Suppression..." : "Supprimer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Quiz Confirmation Dialog */}
      <AlertDialog
        open={!!quizToDelete}
        onOpenChange={() => setQuizToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce quiz ?</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer le quiz &ldquo;
              {quizToDelete?.name}
              &rdquo; ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteQuiz}
              disabled={deleting}
              className="bg-red-500 hover:bg-red-600"
            >
              {deleting ? "Suppression..." : "Supprimer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
