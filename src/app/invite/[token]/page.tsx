"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Clock, Users, FileText } from "lucide-react"
import { toast } from "sonner"

interface InvitationDetails {
  spaceName: string
  spaceDescription?: string
  inviterName: string
  role: 'VIEWER' | 'EDITOR' | 'ADMIN'
  expiresAt: string
}

const roleLabels = {
  VIEWER: 'Visualiseur',
  EDITOR: 'Éditeur',
  ADMIN: 'Admin'
}

const roleDescriptions = {
  VIEWER: 'Vous pourrez voir les fichiers de cet espace',
  EDITOR: 'Vous pourrez voir et ajouter des fichiers',
  ADMIN: 'Vous pourrez gérer les partages et modifier l\'espace'
}

export default function InvitePage() {
  const params = useParams()
  const router = useRouter()
  const token = params?.token as string

  const [invitation, setInvitation] = useState<InvitationDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [accepting, setAccepting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [accepted, setAccepted] = useState(false)

  useEffect(() => {
    if (token) {
      loadInvitation()
    }
  }, [token])

  const loadInvitation = async () => {
    try {
      const response = await fetch(`/api/invitations/${token}`)
      const data = await response.json()

      if (response.ok) {
        setInvitation(data.invitation)
      } else {
        setError(data.error || 'Invitation invalide')
      }
    } catch (error) {
      setError('Erreur lors du chargement de l\'invitation')
    } finally {
      setLoading(false)
    }
  }

  const acceptInvitation = async () => {
    setAccepting(true)
    try {
      const response = await fetch(`/api/invitations/${token}`, {
        method: 'POST'
      })
      
      const data = await response.json()

      if (response.ok) {
        setAccepted(true)
        toast.success('Invitation acceptée ! Redirection vers l\'espace...')
        
        // Rediriger vers l'espace après un délai
        setTimeout(() => {
          router.push('/dashboard')
        }, 2000)
      } else {
        toast.error(data.error || 'Erreur lors de l\'acceptation')
      }
    } catch (error) {
      toast.error('Erreur lors de l\'acceptation')
    } finally {
      setAccepting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">
          Chargement de l'invitation...
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-6 text-center">
          <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-semibold mb-2">Invitation invalide</h1>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => router.push('/dashboard')} variant="outline">
            Retour au tableau de bord
          </Button>
        </Card>
      </div>
    )
  }

  if (accepted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-6 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-xl font-semibold mb-2">Invitation acceptée !</h1>
          <p className="text-muted-foreground mb-4">
            Vous avez maintenant accès à l'espace "{invitation?.spaceName}".
          </p>
          <div className="animate-pulse text-sm text-muted-foreground">
            Redirection en cours...
          </div>
        </Card>
      </div>
    )
  }

  if (!invitation) {
    return null
  }

  const expiresAt = new Date(invitation.expiresAt)
  const now = new Date()
  const isExpired = expiresAt < now
  const timeUntilExpiry = Math.max(0, Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="max-w-lg w-full p-8">
        <div className="text-center mb-6">
          <Users className="h-12 w-12 text-blue-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Invitation à un espace partagé</h1>
          <p className="text-muted-foreground">
            Vous avez été invité(e) à rejoindre un espace de travail
          </p>
        </div>

        <div className="space-y-4 mb-6">
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-blue-500 mt-1" />
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{invitation.spaceName}</h3>
                {invitation.spaceDescription && (
                  <p className="text-muted-foreground text-sm mt-1">
                    {invitation.spaceDescription}
                  </p>
                )}
                <p className="text-sm text-muted-foreground mt-2">
                  Invité par <span className="font-medium">{invitation.inviterName}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div>
              <p className="font-medium text-sm">Votre rôle</p>
              <p className="text-muted-foreground text-sm">
                {roleDescriptions[invitation.role]}
              </p>
            </div>
            <Badge variant="outline" className="bg-white">
              {roleLabels[invitation.role]}
            </Badge>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            {isExpired ? (
              <span className="text-red-500">Cette invitation a expiré</span>
            ) : (
              <span>
                Expire dans {timeUntilExpiry} jour{timeUntilExpiry > 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-3">
          {!isExpired ? (
            <Button 
              onClick={acceptInvitation} 
              disabled={accepting}
              className="w-full"
              size="lg"
            >
              {accepting ? 'Acceptation en cours...' : 'Accepter l\'invitation'}
            </Button>
          ) : (
            <Button disabled className="w-full" size="lg">
              Invitation expirée
            </Button>
          )}
          
          <Button 
            onClick={() => router.push('/dashboard')} 
            variant="outline"
            className="w-full"
          >
            Retour au tableau de bord
          </Button>
        </div>

        <div className="mt-6 p-4 bg-muted/30 rounded-lg">
          <h4 className="font-medium text-sm mb-2">Que se passe-t-il ensuite ?</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Vous aurez accès à tous les fichiers de cet espace</li>
            <li>• Vous pouvez collaborer selon vos permissions</li>
            <li>• L'espace apparaîtra dans votre tableau de bord</li>
          </ul>
        </div>
      </Card>
    </div>
  )
}