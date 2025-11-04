// app/components/feature.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, Zap, Layers, Bot, Globe, Clock,FileText ,Files} from "lucide-react"

const feature = [
    {
        title: "Notes générées par l'IA",
        description: "Transformez du texte brut ou des PDF en supports d'étude clairs et complets en un simple clic. Notre IA analyse et structure le contenu pour une compréhension optimale.",
        icon: Bot,
    },
    {
        title: "Import et Extraction PDF",
        description: "Téléchargez des manuels ou documents en format PDF et convertissez-les instantanément en notes d'étude modifiables avec une précision remarquable.",
        icon: FileText,
    },
    {
        title: "Import des documents Word et PowerPoint",
        description: "Téléverser vos documents Word et Powerpoint.",
        icon: Files,
    },
    {
        title: "Générer des quiz",
        description: "Générer des quiz afin de vous pratiquer avant votre examen.",
        icon: FileText,
    },
    {
        title: "Escpaces de Travail",
        description: "Créez des espaces dédiés pour chaque matière ou projet, avec une organisation automatique et des outils de collaboration.",
        icon: Clock,
    },
    {
        title: "Sécurité intégrée",
        description: "Auth Clerk, rôles utilisateurs et bonnes pratiques par défaut.",
        icon: Shield,
    },
]

export default function FeaturesSection() {
    return (
        <section id="features" className="relative mx-auto max-w-7xl px-6 py-12 sm:py-24">
            <div className="mx-auto max-w-3xl text-center mb-16">
                <h2 className="text-4xl font-bold tracking-tight sm:text-5xl text-landingpage">
                    Tout les fonctionnalités
                </h2>
                <p className="mt-4 text-base text-white/70">
                    Conçue pour transformer votre façon d&apos;étudier et maximiser votre potentiel d&apos;apprentissage.
                </p>
            </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {feature.map((feature) => (
                    <Card
                        key={feature.title}
                        className="relative border-white/10 bg-white/5 backdrop-blur transition hover:bg-white/10"
                    >
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                                    <feature.icon className="h-5 w-5 text-white" />
                                </div>
                                <CardTitle className="text-lg text-landingpage">{feature.title}</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-white/70">{feature.description}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </section>
    )
}
