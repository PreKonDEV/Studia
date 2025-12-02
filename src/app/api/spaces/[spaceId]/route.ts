import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { ensureUser } from '@/lib/ensure-user';

// GET /api/spaces/[spaceId] - Récupérer un space spécifique avec ses notes
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const user = await ensureUser();
    const { spaceId } = await params;

    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    // Vérifier que l'utilisateur a accès à cet espace (propriétaire ou partage)
    const space = await prisma.space.findFirst({
      where: {
        id: spaceId,
        OR: [
          { userId: user.id }, // Propriétaire
          {
            shares: {
              some: {
                userId: user.id, // Accès partagé
              },
            },
          },
        ],
      },
      include: {
        notes: {
          select: {
            id: true,
            title: true,
            filename: true,
            fileSize: true,
            mimeType: true,
            language: true,
            createdAt: true,
            updatedAt: true,
          },
          orderBy: {
            updatedAt: 'desc',
          },
        },
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        shares: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                imageUrl: true,
              },
            },
          },
        },
      },
    });

    if (!space) {
      return NextResponse.json(
        { error: 'Space non trouvé' },
        { status: 404 }
      );
    }

    // Déterminer le rôle de l'utilisateur
    const isOwner = space.userId === user.id;
    const userShare = space.shares.find(share => share.userId === user.id);
    const userRole = isOwner ? 'OWNER' : userShare?.role || 'VIEWER';

    return NextResponse.json({
      ...space,
      isOwner,
      userRole,
    });

  } catch (error) {
    console.error('Erreur lors de la récupération du space:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

// PATCH /api/spaces/[spaceId] - Mettre à jour un space
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const user = await ensureUser();
    const { spaceId } = await params;

    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, description, color } = body;

    // Vérifier que l'utilisateur est le propriétaire ou admin du space
    const existingSpace = await prisma.space.findFirst({
      where: {
        id: spaceId,
        OR: [
          { userId: user.id },
          {
            shares: {
              some: {
                userId: user.id,
                role: 'ADMIN'
              }
            }
          }
        ]
      }
    });

    if (!existingSpace) {
      return NextResponse.json(
        { error: 'Space non trouvé ou accès non autorisé' },
        { status: 404 }
      );
    }

    const updatedSpace = await prisma.space.update({
      where: { id: spaceId },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(description !== undefined && { description: description?.trim() || null }),
        ...(color !== undefined && { color }),
      },
    });

    return NextResponse.json(updatedSpace);
  } catch (error) {
    console.error('Erreur lors de la mise à jour du space:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

// DELETE /api/spaces/[spaceId] - Supprimer un space
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ spaceId: string }> }
) {
  try {
    const user = await ensureUser();
    const { spaceId } = await params;

    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    // Vérifier que l'utilisateur est le propriétaire du space (seuls les propriétaires peuvent supprimer)
    const existingSpace = await prisma.space.findUnique({
      where: { id: spaceId },
      select: { userId: true },
    });

    if (!existingSpace) {
      return NextResponse.json(
        { error: 'Space non trouvé' },
        { status: 404 }
      );
    }

    if (existingSpace.userId !== user.id) {
      return NextResponse.json(
        { error: 'Seul le propriétaire peut supprimer un espace' },
        { status: 403 }
      );
    }

    await prisma.space.delete({
      where: { id: spaceId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erreur lors de la suppression du space:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
