"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Users, Share2, Mail, Trash2, UserPlus, Copy, Check } from "lucide-react"
import { toast } from "sonner"

interface ShareData {
  id: string
  role: 'VIEWER' | 'EDITOR' | 'ADMIN'
  user: {
    id: string
    email: string
    firstName?: string
    lastName?: string
    imageUrl?: string
  }
}

interface InvitationData {
  id: string
  email: string
  role: 'VIEWER' | 'EDITOR' | 'ADMIN'
  expiresAt: string
  token: string
}

interface SpaceShareProps {
  spaceId: string
  spaceName: string
  isOwner: boolean
  userRole: 'OWNER' | 'ADMIN' | 'EDITOR' | 'VIEWER'
}

const roleLabels = {
  VIEWER: 'Visualiseur',
  EDITOR: 'Éditeur', 
  ADMIN: 'Admin',
  OWNER: 'Propriétaire'
}

const roleDescriptions = {
  VIEWER: 'Peut voir les fichiers',
  EDITOR: 'Peut voir et ajouter des fichiers',
  ADMIN: 'Peut gérer les partages et modifier',
  OWNER: 'Propriétaire de l\'espace'
}

export function SpaceShare({ spaceId, spaceName, isOwner, userRole }: SpaceShareProps) {
  const [shares, setShares] = useState<ShareData[]>([])
  const [invitations, setInvitations] = useState<InvitationData[]>([])
  const [loading, setLoading] = useState(false)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState<'VIEWER' | 'EDITOR' | 'ADMIN'>('VIEWER')
  const [copiedLink, setCopiedLink] = useState<string | null>(null)

  const canManageShares = isOwner || userRole === 'ADMIN'

  // Charger les partages existants
  const loadShares = async () => {
    try {
      const response = await fetch(`/api/spaces/${spaceId}/shares`)
      if (response.ok) {
        const data = await response.json()
        setShares(data.shares || [])
        setInvitations(data.invitations || [])
      }
    } catch (error) {
      console.error('Erreur lors du chargement des partages:', error)
    }
  }

  // Inviter un utilisateur
  const handleInvite = async () => {
    if (!inviteEmail.trim()) {
      toast.error('Veuillez saisir une adresse email')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/spaces/${spaceId}/invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteEmail.trim(),
          role: inviteRole
        })
      })

      const data = await response.json()

      if (response.ok) {
        if (data.type === 'direct') {
          toast.success('Utilisateur ajouté à l\'espace')
          setShares(prev => [...prev, data.share])
        } else {
          toast.success('Invitation envoyée')
          setInvitations(prev => [...prev, data.invitation])
        }
        setInviteEmail('')
        setInviteRole('VIEWER')
      } else {
        toast.error(data.error || 'Erreur lors de l\'invitation')
      }
    } catch (error) {
      toast.error('Erreur lors de l\'invitation')
    } finally {
      setLoading(false)
    }
  }

  // Modifier le rôle d'un utilisateur
  const handleRoleChange = async (shareId: string, newRole: string) => {
    try {
      const response = await fetch(`/api/spaces/${spaceId}/shares/${shareId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      })

      if (response.ok) {
        const data = await response.json()
        setShares(prev => prev.map(share => 
          share.id === shareId ? data.share : share
        ))
        toast.success('Rôle mis à jour')
      } else {
        const data = await response.json()
        toast.error(data.error || 'Erreur lors de la mise à jour')
      }
    } catch (error) {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  // Supprimer un partage
  const handleRemoveShare = async (shareId: string) => {
    try {
      const response = await fetch(`/api/spaces/${spaceId}/shares/${shareId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setShares(prev => prev.filter(share => share.id !== shareId))
        toast.success('Accès supprimé')
      } else {
        const data = await response.json()
        toast.error(data.error || 'Erreur lors de la suppression')
      }
    } catch (error) {
      toast.error('Erreur lors de la suppression')
    }
  }

  // Copier le lien d'invitation
  const copyInviteLink = (token: string) => {
    const link = `${window.location.origin}/invite/${token}`
    navigator.clipboard.writeText(link)
    setCopiedLink(token)
    toast.success('Lien copié dans le presse-papier')
    setTimeout(() => setCopiedLink(null), 2000)
  }

  const getUserInitials = (user: ShareData['user']) => {
    const first = user.firstName?.[0] || ''
    const last = user.lastName?.[0] || ''
    return first + last || user.email[0].toUpperCase()
  }

  const getUserName = (user: ShareData['user']) => {
    return `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Share2 className="h-5 w-5" />
        <h2 className="text-lg font-semibold">Partager "{spaceName}"</h2>
      </div>

      {canManageShares && (
        <Card className="p-4">
          <h3 className="font-medium mb-4 flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            Inviter des utilisateurs
          </h3>
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                type="email"
                placeholder="Adresse email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleInvite()}
              />
            </div>
            <Select value={inviteRole} onValueChange={(value) => setInviteRole(value as any)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="VIEWER">Visualiseur</SelectItem>
                <SelectItem value="EDITOR">Éditeur</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleInvite} disabled={loading}>
              {loading ? 'Envoi...' : 'Inviter'}
            </Button>
          </div>
        </Card>
      )}

      {/* Utilisateurs avec accès */}
      <Card className="p-4">
        <h3 className="font-medium mb-4 flex items-center gap-2">
          <Users className="h-4 w-4" />
          Utilisateurs avec accès ({shares.length})
        </h3>
        <div className="space-y-3">
          {shares.map((share) => (
            <div key={share.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={share.user.imageUrl} />
                  <AvatarFallback className="text-xs">
                    {getUserInitials(share.user)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-sm">{getUserName(share.user)}</p>
                  <p className="text-xs text-muted-foreground">{share.user.email}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Badge variant="outline">
                  {roleLabels[share.role]}
                </Badge>
                
                {canManageShares && (
                  <div className="flex items-center gap-1">
                    <Select 
                      value={share.role} 
                      onValueChange={(value) => handleRoleChange(share.id, value)}
                    >
                      <SelectTrigger className="w-24 h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="VIEWER">Visualiseur</SelectItem>
                        <SelectItem value="EDITOR">Éditeur</SelectItem>
                        <SelectItem value="ADMIN">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleRemoveShare(share.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {shares.length === 0 && (
            <p className="text-muted-foreground text-center py-4">
              Aucun utilisateur partagé pour le moment
            </p>
          )}
        </div>
      </Card>

      {/* Invitations en attente */}
      {invitations.length > 0 && (
        <Card className="p-4">
          <h3 className="font-medium mb-4 flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Invitations en attente ({invitations.length})
          </h3>
          <div className="space-y-3">
            {invitations.map((invitation) => (
              <div key={invitation.id} className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/10 rounded-lg border border-orange-200 dark:border-orange-800">
                <div>
                  <p className="font-medium text-sm">{invitation.email}</p>
                  <p className="text-xs text-muted-foreground">
                    {roleLabels[invitation.role]} • Expire le {new Date(invitation.expiresAt).toLocaleDateString()}
                  </p>
                </div>
                
                {canManageShares && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyInviteLink(invitation.token)}
                  >
                    {copiedLink === invitation.token ? (
                      <>
                        <Check className="h-4 w-4 mr-1" />
                        Copié
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-1" />
                        Copier le lien
                      </>
                    )}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Légende des rôles */}
      <Card className="p-4">
        <h3 className="font-medium mb-3">Rôles et permissions</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="font-medium">Visualiseur</span>
            <span className="text-muted-foreground">Peut voir les fichiers</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Éditeur</span>
            <span className="text-muted-foreground">Peut voir et ajouter des fichiers</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Admin</span>
            <span className="text-muted-foreground">Peut gérer les partages et modifier</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Propriétaire</span>
            <span className="text-muted-foreground">Contrôle total de l'espace</span>
          </div>
        </div>
      </Card>
    </div>
  )
}