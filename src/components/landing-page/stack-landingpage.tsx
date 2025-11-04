import React from 'react';
import {
    Code,
    Server,
    Database,
    BrainCircuit,
    Shield,
    GitMerge,
    Triangle,
    Move,
    FileText,
    Smile,
    UserCheck,
    Wind,
    Type,
} from 'lucide-react';

import { FaReact } from 'react-icons/fa';

type Technology = {
    name: string;
    category: string;
    description: string;
    icon: React.ElementType;
    iconColor?: string;
};

const technologies: Technology[] = [
    {
        name: 'Next.js 14',
        category: 'Frontend',
        description: 'Framework React moderne avec App Router et optimisations avancées.',
        icon: Triangle,
    },
    {
        name: 'React 18',
        category: 'Frontend',
        description: "Bibliothèque UI avec Server Components et Suspense.",
        icon: FaReact,
        iconColor: 'text-blue-400',
    },
    {
        name: 'TypeScript',
        category: 'Languages',
        description: 'Typage statique pour un développement plus sûr et maintenable.',
        icon: Type,
    },
    {
        name: 'Tailwind CSS',
        category: 'Styling',
        description: 'Framework CSS utilitaire pour un design rapide et cohérent.',
        icon: Wind,
    },
    {
        name: 'Prisma ORM',
        category: 'Database',
        description: 'ORM moderne avec type-safety et migrations automatiques.',
        icon: Database,
    },
    {
        name: 'PostgreSQL',
        category: 'Database',
        description: 'Base de données relationnelle robuste et performante.',
        icon: Database,
    },
    {
        name: 'OpenAI GPT-4',
        category: 'AI/ML',
        description: "IA générative avancée pour l'analyse et la génération de contenu.",
        icon: BrainCircuit,
    },
    {
        name: 'Clerk Auth',
        category: 'Security',
        description: 'Authentification sécurisée avec gestion des utilisateurs.',
        icon: UserCheck,
    },
    {
        name: 'Vercel',
        category: 'Hosting',
        description: 'Platform de déploiement avec CDN global et performances optimales.',
        icon: Triangle,
    },
    {
        name: 'Framer Motion',
        category: 'Animations',
        description: 'Animations fluides et interactions utilisateur avancées.',
        icon: Move,
    },
    {
        name: 'PDF.js',
        category: 'Processing',
        description: 'Traitement et extraction de contenu PDF côté client.',
        icon: FileText,
    },
    {
        name: 'Lucide Icons',
        category: 'Design',
        description: "Bibliothèque d'icônes moderne et cohérente.",
        icon: Smile,
    },
];

const CategoryBadge = ({ text }: { text: string }) => (
    <span className="ml-2 bg-landingpage text-white px-2 py-0.5 rounded-full text-xs font-medium">
    {text}
  </span>
);


export default function StackLandingpage() {
    return (
        <section className="bg-black text-foreground py-20 sm:py-28" id="stack">
            <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="text-center">
          <span className="text-sm font-semibold text-primary uppercase tracking-wider">
            Les langages/Framework utilisés
          </span>
                    <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                        Construit avec les meilleures technologies
                    </h2>
                    <p className="mt-6 text-lg max-w-3xl mx-auto text-muted-foreground">
                        Studia utilise une stack technologique moderne et éprouvée pour garantir
                        performance, sécurité et évolutivité.
                    </p>
                </div>

                {/* Technologies Grid */}
                <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {technologies.map((tech) => {
                        const IconComponent = tech.icon;
                        return (
                            <div
                                key={tech.name}
                                className="p-5 bg-gray-800 transition-all hover:border-primary/60 rounded"
                            >
                                <div className="flex items-center gap-3">
                                    <IconComponent
                                        size={22}
                                        className={tech.iconColor || 'text-primary'}
                                    />
                                    <h3 className="font-semibold text-base text-foreground">
                                        {tech.name}
                                    </h3>
                                    <CategoryBadge text={tech.category} />
                                </div>
                                <p className="mt-3 text-sm text-muted-foreground">
                                    {tech.description}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

