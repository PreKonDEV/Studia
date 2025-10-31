import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from '@clerk/nextjs';
import DarkVeil from "@/app/components/darkveil";

export default function Home() {
    return (
        <main className="relative min-h-screen overflow-hidden  text-white">
            <div className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute inset-0 ">
                    <DarkVeil
                    />
                </div>
                <div className="absolute inset-0 opacity-[0.08] mix-blend-soft-light [background-image:radial-gradient(transparent_0,transparent_1px,#000_1px)] [background-size:4px_4px]" />
            </div>

            <header className="bg-auto text-white">
                <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-white">Studia</h1>
                        <div className="flex items-center space-x-4">
                            <SignedIn>
                                <Link
                                    href="/dashboard"
                                    className="text-blue-600 hover:text-blue-700 font-medium"
                                >
                                    Dashboard
                                </Link>
                                <UserButton afterSignOutUrl="/" />
                            </SignedIn>
                            <SignedOut>
                                <Link
                                    href="/sign-in"
                                    className="text-shadow-white hover:text-blue-700 font-medium"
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


            {/* Hero */}
            <section className="mx-auto max-w-4xl px-6 pt-6 text-center">
                <h1 className="mt-6 text-4xl font-extrabold leading-tight text-white sm:text-5xl md:text-6xl">
                    Notes d'étude<br className="hidden sm:block" />
                    alimenté par l'IA
                </h1>

                <h3>Transformez vos enregistrements de cours, manuels et notes en puissants supports d'étude grâce à notre assistant IA de nouvelle génération.</h3>

                <div className="mt-8 flex items-center justify-center gap-4">
                    <SignedIn>
                        <div className="space-y-4">
                            <p className="text-lg text-gray-300">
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

            </section>

        </main>
    );
}
