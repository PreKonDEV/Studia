"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { refreshSpaces } from "@/hooks/use-spaces"

interface CreateSpaceDialogProps {
  onSpaceCreated?: () => void;
  trigger?: React.ReactNode;
}

const COLORS = [
  { name: "Bleu", value: "#3b82f6" },
  { name: "Vert", value: "#10b981" },
  { name: "Rouge", value: "#ef4444" },
  { name: "Violet", value: "#8b5cf6" },
  { name: "Orange", value: "#f97316" },
  { name: "Rose", value: "#ec4899" },
]

const MATIERE = [
  { name: "Mathématiques", value: "Mathématiques" },
  { name: "Français", value: "Français" },
  { name: "Anglais", value: "Anglais" },
  { name: "Histoire", value: "Histoire" },
  { name: "Géographie", value: "Géographie" },
  { name: "Physique-Chimie", value: "Physique-Chimie" },
  { name: "Biologie", value: "Biologie" },
  { name: "Éducation Physique et Sportive", value: "Éducation Physique et Sportive" },
  { name: "Arts Plastiques", value: "Arts Plastiques" },
  { name: "Musique", value: "Musique" },
  { name: "Informatique", value: "Informatique" },
]

export function CreateSpaceDialog({ onSpaceCreated, trigger }: CreateSpaceDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [subject, setSubject] = useState(MATIERE[0].value)
  const [customSubject, setCustomSubject] = useState("")
  const [showCustomSubject, setShowCustomSubject] = useState(false)
  const [color, setColor] = useState(COLORS[0].value)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!name.trim()) {
      setError("Le nom du space est requis")
      return
    }

    const finalSubject = subject === "custom" ? customSubject.trim() : subject;

    if (!finalSubject) {
        setError("La matière est requise");
        return;
    }

    setLoading(true)

    try {
      const response = await fetch("/api/spaces", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || undefined,
          color,
          subject: finalSubject,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Erreur lors de la création")
      }

      // Réinitialiser le formulaire
      setName("")
      setDescription("")
      setColor(COLORS[0].value)
      setSubject(MATIERE[0].value)
      setShowCustomSubject(false)
      setCustomSubject("")
      setOpen(false)

      // Rafraîchir la liste des espaces dans la sidebar
      refreshSpaces()
      
      // Notifier le parent (pour compatibilité)
      onSpaceCreated?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur serveur")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Nouvel Espace
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Créer un nouvel Espace</DialogTitle>
          <DialogDescription>
            Les spaces vous permettent d&apos;organiser vos notes PDF par thème ou projet.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Nom *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Mon Space"
                maxLength={100}
                disabled={loading}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description optionnelle..."
                maxLength={500}
                rows={3}
                disabled={loading}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="subject">Matière</Label>
              <Select
                onValueChange={(value) => {
                  if (value === "custom") {
                    setShowCustomSubject(true)
                    setSubject("custom")
                  } else {
                    setShowCustomSubject(false)
                    setSubject(value)
                  }
                }}
                defaultValue={subject}
                disabled={loading}
              >
                <SelectTrigger id="subject">
                  <SelectValue placeholder="Sélectionner une matière" />
                </SelectTrigger>
                <SelectContent>
                  {MATIERE.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.name}
                    </SelectItem>
                  ))}
                  <SelectItem value="custom">Autre (personnalisé)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {showCustomSubject && (
              <div className="grid gap-2">
                <Label htmlFor="custom-subject">Thème personnalisée</Label>
                <Input
                  id="custom-subject"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  placeholder="Ex: Notes personnelles"
                  maxLength={100}
                  disabled={loading}
                />
              </div>
            )}
            <div className="grid gap-2">
              <Label>Couleur</Label>
              <div className="flex gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setColor(c.value)}
                    className={`h-8 w-8 rounded-full transition-all ${
                      color === c.value
                        ? "ring-2 ring-offset-2 ring-foreground scale-110"
                        : "hover:scale-105"
                    }`}
                    style={{ backgroundColor: c.value }}
                    title={c.name}
                    disabled={loading}
                  />
                ))}
              </div>
            </div>
            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Création..." : "Créer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

