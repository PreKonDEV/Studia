import { SignIn } from '@clerk/nextjs'
import Silk from "@/components/background_login_signin";
export default function Page() {
  return (
      <main className="grid min-h-screen bg-gray-950 lg:grid-cols-2">
          <aside className="relative hidden lg:block">
              <Silk

                  speed={5}

                  scale={1}

                  color="#6032d9"

                  noiseIntensity={1.5}

                  rotation={0}

              />
          </aside>
          <section className="flex items-center justify-center px-4 py-10">
              <div className="w-full max-w-md space-y-8">
                  <div className="text-center">
                      <h1 className="text-3xl font-bold text-white">Connexion à Studia</h1>
                      <p className="mt-2 text-shadow-md text-landingpage">
                          Connectez-vous pour accéder à vos notes intelligentes
                      </p>
                  </div>

                  <div className="flex justify-center">
                      <SignIn
                          appearance={{
                              elements: {
                                  formButtonPrimary: "bg-blue-600 hover:bg-blue-700 text-sm normal-case",
                                  card: "shadow-lg w-full",
                                  headerTitle: "hidden",
                                  headerSubtitle: "hidden",
                                  rootBox: "w-full",
                                  cardBox: "w-full",
                              },
                          }}
                      />
                  </div>
              </div>
          </section>
      </main>
  )
}