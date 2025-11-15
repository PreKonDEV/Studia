import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const { token } = await params

    // Récupérer l'utilisateur actuel
    const currentUser = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!currentUser) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 })
    }

    // Trouver l'invitation avec le token
    const invitation = await prisma.spaceInvitation.findUnique({
      where: { token: token },
      include: {
        space: true
      }
    })

    if (!invitation) {
      return NextResponse.json({ error: 'Invitation non trouvée' }, { status: 404 })
    }

    if (invitation.status !== 'PENDING') {
      return NextResponse.json({ error: 'Cette invitation n\'est plus valide' }, { status: 410 })
    }

    if (invitation.expiresAt < new Date()) {
      // Marquer comme expirée
      await prisma.spaceInvitation.update({
        where: { id: invitation.id },
        data: { status: 'EXPIRED' }
      })
      return NextResponse.json({ error: 'Cette invitation a expiré' }, { status: 410 })
    }

    // Vérifier que l'email correspond à l'utilisateur connecté
    if (invitation.email !== currentUser.email) {
      return NextResponse.json({ error: 'Cette invitation ne correspond pas à votre compte' }, { status: 403 })
    }

    // Vérifier si l'utilisateur a déjà accès à cet espace
    const existingShare = await prisma.spaceShare.findUnique({
      where: {
        spaceId_userId: {
          spaceId: invitation.spaceId,
          userId: currentUser.id
        }
      }
    })

    if (existingShare) {
      // Marquer l'invitation comme acceptée
      await prisma.spaceInvitation.update({
        where: { id: invitation.id },
        data: { status: 'ACCEPTED' }
      })
      return NextResponse.json({ 
        message: 'Vous avez déjà accès à cet espace',
        space: invitation.space
      })
    }

    // Créer le partage et marquer l'invitation comme acceptée
    const [share] = await prisma.$transaction([
      prisma.spaceShare.create({
        data: {
          spaceId: invitation.spaceId,
          userId: currentUser.id,
          role: invitation.role
        }
      }),
      prisma.spaceInvitation.update({
        where: { id: invitation.id },
        data: { status: 'ACCEPTED' }
      })
    ])

    return NextResponse.json({
      message: 'Invitation acceptée avec succès',
      space: invitation.space,
      role: invitation.role
    })

  } catch (error) {
    console.error('Erreur lors de l\'acceptation de l\'invitation:', error)
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 })
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params
    // Récupérer les détails de l'invitation pour affichage
    const invitation = await prisma.spaceInvitation.findUnique({
      where: { token: token },
      include: {
        space: {
          include: {
            user: true
          }
        }
      }
    })

    if (!invitation) {
      return NextResponse.json({ error: 'Invitation non trouvée' }, { status: 404 })
    }

    if (invitation.status !== 'PENDING') {
      return NextResponse.json({ error: 'Cette invitation n\'est plus valide' }, { status: 410 })
    }

    if (invitation.expiresAt < new Date()) {
      return NextResponse.json({ error: 'Cette invitation a expiré' }, { status: 410 })
    }

    return NextResponse.json({
      invitation: {
        spaceName: invitation.space.name,
        spaceDescription: invitation.space.description,
        inviterName: `${invitation.space.user.firstName || ''} ${invitation.space.user.lastName || ''}`.trim(),
        role: invitation.role,
        expiresAt: invitation.expiresAt
      }
    })

  } catch (error) {
    console.error('Erreur lors de la récupération de l\'invitation:', error)
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 })
  }
}