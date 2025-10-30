import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from '@clerk/nextjs';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Studia</h1>
            <div className="flex items-center space-x-4">
              <SignedIn>
                <Link
                  href="/dashboard"
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  Dashboard
                </Link>
                <UserButton afterSignOutUrl="/" />
              </SignedIn>
              <SignedOut>
                <Link
                  href="/sign-in"
                  className="text-gray-600 hover:text-gray-800 font-medium"
                >
                  Se connecter
                </Link>
                <Link
                  href="/sign-up"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Créer un compte
                </Link>
              </SignedOut>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Vos notes, plus intelligentes
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            Studia vous aide à créer, organiser et retrouver vos notes grâce à l'intelligence artificielle. 
            Transformez votre façon de prendre des notes.
          </p>


          <SignedIn>
            <div className="space-y-4">
              <p className="text-lg text-gray-700">
                Bienvenue de retour !
              </p>
              <Link
                href="/dashboard"
                className="inline-block bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Accéder à mon dashboard
              </Link>
            </div>
          </SignedIn>
          <SignedOut>
            <div className="space-x-4">
              <Link
                href="/sign-up"
                className="inline-block bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Commencer gratuitement
              </Link>
              <Link
                href="/sign-in"
                className="inline-block bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-medium border-2 border-blue-600 hover:bg-blue-50 transition-colors"
              >
                Se connecter
              </Link>
            </div>
          </SignedOut>
        </div>
      </main>
    </div>
  );
}