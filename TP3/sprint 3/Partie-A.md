# Documentation du Produit — Sprint 3

## Informations de l'équipe

- **Numéro d'équipe :** 16
- **Nom d'équipe :** Studia
- **Lien GitLab :** https://gitlab.info.uqam.ca/dupuy.louis/ai-note/

| Nom | Code permanent |
|-----|----------------|
| Yoan Desjardins | eh891957@ens.uqam.ca |
| Alexis Potvin | be391946@ens.uqam.ca |
| Nathan Lambert | gc591967@ens.uqam.ca |
| Louis Dupuy | kj991963@ens.uqam.ca |

---

## 1. Exigences implémentées — Sprint 3

### 1.1 Système de Quiz (User Story #XX)

**Exigence :** En tant qu'étudiant, je veux pouvoir générer des quiz à partir de mes notes pour tester mes connaissances.

**Critères d'acceptation :**
- ✅ Génération automatique de questions par IA (Claude)
- ✅ 4 types de questions : QCM, Vrai/Faux, Réponse courte, Réponse longue
- ✅ Configuration du niveau de difficulté (Facile, Moyen, Difficile)
- ✅ Configuration du niveau académique (Secondaire, Cégep, Université)
- ✅ Historique des tentatives avec scores
- ✅ Feedback intelligent par l'IA sur les réponses

### 1.2 Internationalisation (User Story #XX)

**Exigence :** En tant qu'utilisateur, je veux pouvoir utiliser l'application dans ma langue préférée.

**Critères d'acceptation :**
- ✅ Support de 3 langues : Français, Anglais, Espagnol
- ✅ Sélecteur de langue dans l'interface
- ✅ Génération de contenu IA dans la langue choisie
- ✅ Landing page traduite

### 1.3 Visualisation Markdown avancée (User Story #XX)

**Exigence :** En tant qu'étudiant, je veux voir mes notes avec un rendu professionnel incluant les formules mathématiques et diagrammes.

**Critères d'acceptation :**
- ✅ Support LaTeX pour équations ($..$ et $$..$$)
- ✅ Support Mermaid pour diagrammes
- ✅ Coloration syntaxique du code
- ✅ Style professionnel (GitHub Markdown CSS)

---

## 2. Modèle de données

### 2.1 Nouvelles entités — Sprint 3

```
┌─────────────────┐       ┌──────────────────┐
│      Quiz       │       │   QuizQuestion   │
├─────────────────┤       ├──────────────────┤
│ id              │───┐   │ id               │
│ title           │   │   │ type             │
│ difficulty      │   └──►│ question         │
│ academicLevel   │       │ options[]        │
│ language        │       │ correctAnswer    │
│ spaceId (FK)    │       │ explanation      │
│ noteId (FK)     │       │ quizId (FK)      │
└─────────────────┘       └──────────────────┘
         │
         ▼
┌─────────────────┐       ┌──────────────────┐
│   QuizAttempt   │       │    QuizAnswer    │
├─────────────────┤       ├──────────────────┤
│ id              │───┐   │ id               │
│ score           │   │   │ userAnswer       │
│ totalQuestions  │   └──►│ isCorrect        │
│ completedAt     │       │ feedback         │
│ quizId (FK)     │       │ grade            │
│ userId (FK)     │       │ attemptId (FK)   │
└─────────────────┘       │ questionId (FK)  │
                          └──────────────────┘
```

### 2.2 Schéma Prisma ajouté

```prisma
model Quiz {
  id            String         @id @default(cuid())
  title         String
  difficulty    Difficulty     @default(MEDIUM)
  academicLevel AcademicLevel  @default(UNIVERSITY)
  language      String         @default("fr")
  spaceId       String
  noteId        String?
  questions     QuizQuestion[]
  attempts      QuizAttempt[]
}

enum QuestionType {
  MULTIPLE_CHOICE
  TRUE_FALSE
  SHORT_ANSWER
  LONG_ANSWER
}

enum Difficulty {
  EASY
  MEDIUM
  HARD
}

enum AcademicLevel {
  HIGH_SCHOOL
  COLLEGE
  UNIVERSITY
}
```

---

## 3. Architecture technique

### 3.1 Stack technologique

| Catégorie | Technologies | Version |
|-----------|--------------|---------|
| Framework | Next.js | 15.5.2 |
| Frontend | React | 19.1.0 |
| Styling | Tailwind CSS | 4.0 |
| Base de données | PostgreSQL + Prisma | 6.18.0 |
| Authentification | Clerk | 6.34.1 |
| IA | Anthropic Claude | SDK 0.27.3 |
| i18n | next-intl | 3.x |

### 3.2 Structure des fichiers — Sprint 3

```
src/
├── app/
│   ├── api/spaces/[spaceId]/
│   │   └── quizzes/           # API Quiz (NOUVEAU)
│   │       ├── route.ts
│   │       └── [quizId]/
│   │           ├── route.ts
│   │           └── attempts/
│   ├── (dashboard)/dashboard/[spaceId]/
│   │   └── quiz/              # Pages Quiz (NOUVEAU)
│   │       └── [quizId]/
│   │           ├── page.tsx
│   │           └── attempt/[attemptId]/
│   └── providers/
│       └── LanguageProvider.tsx  # (NOUVEAU)
├── components/
│   ├── create-quiz-dialog.tsx    # (NOUVEAU)
│   └── markdown-note-viewer.tsx  # (MODIFIÉ)
├── messages/                      # (NOUVEAU)
│   ├── fr.json
│   ├── en.json
│   └── es.json
└── i18n/
    └── request.ts                 # (NOUVEAU)
```

---

## 4. Code Clean

### 4.1 Conventions respectées

- **Nommage :** camelCase pour variables/fonctions, PascalCase pour composants
- **Composants :** Un fichier par composant React
- **API Routes :** Séparation CRUD (GET, POST, PUT, DELETE)
- **Types :** TypeScript strict avec interfaces définies
- **Validation :** Zod pour la validation des données entrantes

### 4.2 Patterns utilisés

| Pattern | Utilisation |
|---------|-------------|
| Repository | Prisma pour l'accès aux données |
| Factory | Génération de questions via Claude |
| Provider | LanguageProvider pour le contexte i18n |
| Hooks | useSpace, useSpaces pour la gestion d'état |

---

## 5. Ressources utiles

### 5.1 Documentation officielle

| Technologie | Lien |
|-------------|------|
| Next.js | https://nextjs.org/docs |
| Prisma | https://www.prisma.io/docs |
| Clerk Auth | https://clerk.com/docs |
| Claude API | https://docs.anthropic.com |
| next-intl | https://next-intl.dev |
| KaTeX | https://katex.org/docs |
| Mermaid | https://mermaid.js.org |

### 5.2 Configuration locale

```bash
# Installation
npm install

# Base de données
npx prisma generate
npx prisma db push

# Variables d'environnement requises
DATABASE_URL=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLAUDE_API_KEY=

# Lancer le serveur
npm run dev
```

---

## 6. Statistiques du Sprint 3

| Métrique | Valeur |
|----------|--------|
| Commits | 15 |
| Fichiers modifiés | 41 |
| Lignes ajoutées | ~9,500 |
| Nouvelles dépendances | 10 |
| Nouvelles tables DB | 4 |
