import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string; shareId: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const { spaceId, shareId } = await params
    const { role } = await request.json()

    // Vérifier que l'utilisateur est propriétaire ou admin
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
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 })
    }

    // Mettre à jour le rôle
    const updatedShare = await prisma.spaceShare.update({
      where: { id: shareId },
      data: { role },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            imageUrl: true
          }
        }
      }
    })

    return NextResponse.json({ share: updatedShare })

  } catch (error) {
    console.error('Erreur lors de la mise à jour du partage:', error)
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string; shareId: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const { spaceId, shareId } = await params
    // Vérifier que l'utilisateur est propriétaire ou admin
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
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 })
    }

    // Supprimer le partage
    await prisma.spaceShare.delete({
      where: { id: shareId }
    })

    return NextResponse.json({ message: 'Partage supprimé' })

  } catch (error) {
    console.error('Erreur lors de la suppression du partage:', error)
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 })
  }
}