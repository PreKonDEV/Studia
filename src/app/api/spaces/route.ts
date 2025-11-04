import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { ensureUser } from '@/lib/ensure-user';

// GET /api/spaces - Récupérer tous les spaces de l'utilisateur
export async function GET() {
  try {
    const user = await ensureUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const spaces = await prisma.space.findMany({
      where: {
        userId: user.id,
      },
      include: {
        _count: {
          select: { notes: true },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return NextResponse.json(spaces);
  } catch (error) {
    console.error('Erreur lors de la récupération des spaces:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

// POST /api/spaces - Créer un nouveau space
export async function POST(request: NextRequest) {
  try {
    const user = await ensureUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, description, color } = body;

    if (!name || name.trim() === '') {
      return NextResponse.json(
        { error: 'Le nom du space est requis' },
        { status: 400 }
      );
    }

    const space = await prisma.space.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        color: color || '#3b82f6',
        userId: user.id,
      },
    });

    return NextResponse.json(space, { status: 201 });
  } catch (error) {
    console.error('Erreur lors de la création du space:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

