import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { randomBytes } from 'crypto'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const { spaceId } = await params
    const { email, role = 'VIEWER' } = await request.json()

    // Vérifier que l'utilisateur possède l'espace ou a les droits d'admin
    const space = await prisma.space.findFirst({
      where: {
        id: spaceId,
        OR: [
          { userId },
          {
            shares: {
              some: {
                userId,
                role: 'ADMIN'
              }
            }
          }
        ]
      }
    })

    if (!space) {
      return NextResponse.json({ error: 'Espace non trouvé ou accès non autorisé' }, { status: 404 })
    }

    // Vérifier si l'utilisateur invité existe déjà
    const invitedUser = await prisma.user.findUnique({
      where: { email }
    })

    // Si l'utilisateur existe déjà et a déjà accès
    if (invitedUser) {
      const existingShare = await prisma.spaceShare.findUnique({
        where: {
          spaceId_userId: {
            spaceId: spaceId,
            userId: invitedUser.id
          }
        }
      })

      if (existingShare) {
        return NextResponse.json({ error: 'Cet utilisateur a déjà accès à cet espace' }, { status: 409 })
      }

      // Créer le partage directement si l'utilisateur existe
      const share = await prisma.spaceShare.create({
        data: {
          spaceId: spaceId,
          userId: invitedUser.id,
          role: role as any
        },
        include: {
          user: true
        }
      })

      return NextResponse.json({ 
        message: 'Utilisateur ajouté à l\'espace', 
        share,
        type: 'direct'
      })
    }

    // Vérifier si une invitation existe déjà pour cette email
    const existingInvitation = await prisma.spaceInvitation.findUnique({
      where: {
        spaceId_email: {
          spaceId: spaceId,
          email
        }
      }
    })

    if (existingInvitation && existingInvitation.status === 'PENDING') {
      return NextResponse.json({ error: 'Une invitation est déjà en cours pour cette adresse email' }, { status: 409 })
    }

    // Créer une nouvelle invitation
    const token = randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 jours

    const invitation = await prisma.spaceInvitation.create({
      data: {
        spaceId: spaceId,
        email,
        role: role as any,
        invitedBy: userId,
        token,
        expiresAt
      },
      include: {
        space: true,
        user: true
      }
    })

    // TODO: Envoyer un email d'invitation
    // Pour l'instant, on retourne juste les informations

    return NextResponse.json({ 
      message: 'Invitation envoyée', 
      invitation,
      type: 'invitation',
      inviteLink: `/invite/${token}`
    })

  } catch (error) {
    console.error('Erreur lors de l\'invitation:', error)
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 })
  }
}