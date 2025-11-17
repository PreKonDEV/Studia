"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Folder, Plus, Calendar, FileText, Users, Crown } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreateSpaceDialog } from "@/components/create-space-dialog";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

type Space = {
  id: string;
  name: string;
  description?: string | null;
  color?: string | null;
  subject?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    notes: number;
  };
  isOwner?: boolean;
  role?: string;
  owner?: {
    email: string;
    firstName?: string;
    lastName?: string;
  };
};

export default function Dashboard() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSpaces = async () => {
    try {
      const response = await fetch("/api/spaces");
      if (response.ok) {
        const data = await response.json();
        setSpaces(data);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des spaces:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpaces();
  }, []);

  const handleSpaceCreated = () => {
    fetchSpaces();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Chargement de vos spaces...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Mes Espaces</h1>
          <p className="text-muted-foreground mt-1">
            Organisez vos notes PDF par thème ou projet
          </p>
        </div>
        <CreateSpaceDialog onSpaceCreated={handleSpaceCreated} />
      </div>

      {spaces.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Folder className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">
              Aucun space pour le moment
            </h3>
            <p className="text-muted-foreground text-center mb-6">
              Créez votre premier space pour commencer à organiser vos notes PDF
            </p>
            <CreateSpaceDialog
              onSpaceCreated={handleSpaceCreated}
              trigger={
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Créer mon premier Space
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {spaces.map((space) => (
            <Link key={space.id} href={`/dashboard/${space.id}`}>
              <Card className="h-full transition-all hover:shadow-lg hover:scale-105 cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="h-10 w-10 rounded-lg flex items-center justify-center relative"
                        style={{ backgroundColor: space.color || "#3b82f6" }}
                      >
                        <Folder className="h-5 w-5 text-white" />
                        {/* Indicateur pour propriétaire */}
                        {space.isOwner && (
                          <Crown className="h-3 w-3 text-yellow-400 absolute -top-1 -right-1" />
                        )}
                        {/* Indicateur pour espace partagé */}
                        {!space.isOwner && (
                          <Users className="h-3 w-3 text-green-400 absolute -top-1 -right-1" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-xl">
                            {space.name}
                          </CardTitle>
                          {/* Badge pour le rôle si ce n'est pas le propriétaire */}
                          {!space.isOwner && space.role && (
                            <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                              {space.role === "ADMIN"
                                ? "Admin"
                                : space.role === "EDITOR"
                                ? "Éditeur"
                                : "Visualiseur"}
                            </span>
                          )}
                        </div>
                        {space.description && (
                          <CardDescription className="mt-1 line-clamp-2">
                            {space.description}
                          </CardDescription>
                        )}
                        {/* Afficher le propriétaire si ce n'est pas l'utilisateur actuel */}
                        {!space.isOwner && space.owner && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Partagé par{" "}
                            {space.owner.firstName || space.owner.email}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Badge subject aligné complètement à droite (haut) */}
                    {space.subject && (
                      <div className="flex items-start">
                        <span
                          className="inline-flex items-center rounded-sm px-2 py-1 text-xs font-bold text-white"
                          style={{ backgroundColor: space.color || "#3b82f6" }}
                        >
                          {space.subject}
                        </span>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <FileText className="h-4 w-4" />
                      <span>
                        {space._count?.notes || 0} note
                        {space._count?.notes !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {formatDistanceToNow(new Date(space.updatedAt), {
                          addSuffix: true,
                          locale: fr,
                        })}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
