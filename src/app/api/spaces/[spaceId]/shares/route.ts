import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const { spaceId } = await params
    // Vérifier que l'utilisateur a accès à cet espace
    const space = await prisma.space.findFirst({
      where: {
        id: spaceId,
        OR: [
          { userId },
          {
            shares: {
              some: {
                userId
              }
            }
          }
        ]
      }
    })

    if (!space) {
      return NextResponse.json({ error: 'Espace non trouvé' }, { status: 404 })
    }

    // Récupérer tous les partages et invitations
    const [shares, invitations] = await Promise.all([
      prisma.spaceShare.findMany({
        where: { spaceId: spaceId },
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
      }),
      prisma.spaceInvitation.findMany({
        where: { 
          spaceId: spaceId,
          status: 'PENDING',
          expiresAt: { gt: new Date() }
        }
      })
    ])

    return NextResponse.json({ shares, invitations })

  } catch (error) {
    console.error('Erreur lors de la récupération des partages:', error)
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 })
  }
}