
const steps = [
    {
        id: 1,
        title: "Créez un Compte",
        description: "Créez votre compte en quelques secondes grâce à notre système d'authentification sécurisé. Aucune configuration complexe requise.",
        subText: "Gratuit pour commencer",
        iconColor: "text-green-500",
        badgeColor: "bg-blue-600",
    },
    {
        id: 2,
        title: "Importez vos Documents",
        description: "Importez vos PDF, enregistrements de cours ou notes manuscrites. Formats supportés : PDF, DOCX, TXT, et plus.",
        subText: "Glisser-déposer simple",
        iconColor: "text-blue-500",
        badgeColor: "bg-purple-600",
    },
    {
        id: 3,
        title: "Laissez l'IA Faire sa Magie",
        description: "Notre IA avancée analyse vos documents et les transforme en notes structurées, résumés et points clés.",
        subText: "Traitement en moins de 60 secondes",
        iconColor: "text-blue-500",
        badgeColor: "bg-pink-600",
    },
    {
        id: 4,
        title: "Étudiez Plus Intelligemment",
        description: "Utilisez vos notes améliorées avec des quiz interactifs, des résumés automatiques et des outils de révision.",
        subText: "Amélioration moyenne de 40% des résultats",
        iconColor: "text-green-500",
        badgeColor: "bg-green-600",
    },
    {
        id: 5,
        title: "Suivez Votre Progression",
        description: "Surveillez vos habitudes d'étude, votre évolution des connaissances et obtenez des recommandations personnalisées.",
        subText: "Tableaux de bord détaillés",
        iconColor: "text-blue-500",
        badgeColor: "bg-orange-600",
    },
];

export default function ProcessStepper() {
    return (
        <section className="p-8 bg-dark" id={"how"}>
            <h2 className="text-4xl font-bold text-center sm:text-5xl text-landingpage">
                Comment ça marche
            </h2>
            <p className="mt-5 text-center text-gray-600 dark:text-gray-300 mb-12">
                Studia simplifie votre processus d'étude en quelques étapes simples.
                <br />
                Commencez à créer des notes intelligentes en moins de 5 minutes.
            </p>

            {/* Le conteneur principal du Stepper */}
            <ol className="relative border-l border-gray-200 dark:border-gray-700 max-w-2xl mx-auto">
                {steps.map((step) => (
                    <li key={step.id} className="mb-10 ml-10">
                        {/* Le cercle numéroté */}
                        <span
                            className={`absolute flex items-center justify-center w-10 h-10 rounded-full -left-5 text-white ${step.badgeColor}`}
                        >
              {step.id}
            </span>

                        {/* Le contenu textuel */}
                        <div className="ml-4">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                {step.title}
                            </h3>
                            <p className="mt-1 text-base font-normal text-gray-500 dark:text-gray-400">
                                {step.description}
                            </p>
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    );
}