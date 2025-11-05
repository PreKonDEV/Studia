import { auth, currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

/**
 * S'assure que l'utilisateur Clerk existe dans la base de données Prisma
 * Crée l'utilisateur s'il n'existe pas
 */
export async function ensureUser() {
  const { userId } = await auth();
  
  if (!userId) {
    return null;
  }

  // Vérifier si l'utilisateur existe déjà dans Prisma
  let user = await prisma.user.findUnique({
    where: { id: userId },
  });

  // Si l'utilisateur n'existe pas, le créer
  if (!user) {
    const clerkUser = await currentUser();
    
    if (!clerkUser) {
      return null;
    }

    user = await prisma.user.create({
      data: {
        id: userId,
        email: clerkUser.emailAddresses[0]?.emailAddress || '',
        firstName: clerkUser.firstName,
        lastName: clerkUser.lastName,
        imageUrl: clerkUser.imageUrl,
      },
    });
  }

  return user;
}

