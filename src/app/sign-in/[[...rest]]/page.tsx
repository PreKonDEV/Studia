import { SignIn } from '@clerk/nextjs'

export default function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Connexion à Studia
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Connectez-vous pour accéder à vos notes intelligentes
          </p>
        </div>
        <div className="flex justify-center">
          <SignIn 
            appearance={{
              elements: {
                formButtonPrimary: 
                  "bg-blue-600 hover:bg-blue-700 text-sm normal-case",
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
    </div>
  )
}