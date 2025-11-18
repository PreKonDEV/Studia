# Documentation du Produit — Sprint 1

## Informations de l'équipe

- **Numéro d'équipe :** 16
- **Nom d'équipe :** Studia
- **Lien GitLab :** https://gitlab.info.uqam.ca/dupuy.louis/ai-note/

### Membres de l'équipe

| Nom | Code permanent |
|-----|----------------|
| Yoan Desjardins | eh891957@ens.uqam.ca |
| Alexis Potvin | be391946@ens.uqam.ca |
| Nathan Lambert | gc591967@ens.uqam.ca |
| Louis Dupuy | kj991963@ens.uqam.ca |

---

## Mission du produit

Révolutionner l'apprentissage étudiant en créant une plateforme intelligente et intuitive qui transforme automatiquement le contenu éducatif en **notes structurées**, **quiz interactifs** et **visualisations enrichissantes**, permettant ainsi aux étudiants de maximiser leur compréhension et leur rétention des connaissances tout en réduisant le temps consacré à l'organisation de leur matériel d'étude.

### Pourquoi cette équipe existe

- **Création initiale :** Répondre au besoin croissant des étudiants d'avoir des outils d'apprentissage intelligents et automatisés qui facilitent la gestion et la mémorisation de grandes quantités d'information.
- **Contribution unique :** Intégration complète de l'intelligence artificielle pour automatiser la création de contenu pédagogique (notes, quiz, résumés, diagrammes) à partir de sources variées (documents, vidéos YouTube, texte).
- **Client principal :** Étudiants universitaires et collégiaux francophones et anglophones au Québec et au Canada.

---

## Architecture technique implémentée

### Stack technologique

Notre application est construite sur une stack moderne et performante :

| Catégorie | Technologies | Version |
|-----------|--------------|---------|
| **Framework** | Next.js | 15.5.2 |
| **Frontend** | React | 19.1.0 |
| **Styling** | Tailwind CSS | 4.0 |
| **Backend** | Next.js API Routes | 15.5.2 |
| **Base de données** | PostgreSQL + Prisma ORM | 6.18.0 |
| **Authentification** | Clerk | 6.34.1 |
| **UI Components** | Radix UI + shadcn/ui | - |
| **Traitement PDF** | pdf-parse | 2.4.5 |
| **Gestion de thème** | next-themes | 0.4.6 |
| **Validation** | Zod | 4.1.12 |
| **Formulaires** | React Hook Form | 7.66.0 |

### Modèle de données

Notre modèle de données Prisma est structuré autour de trois entités principales :

#### 1. User (Utilisateur)
```prisma
model User {
  id        String   @id           // ID Clerk
  email     String   @unique
  firstName String?
  lastName  String?
  imageUrl  String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  spaces    Space[]
}
```

**Détails :**
- Intégration complète avec Clerk pour l'authentification
- Synchronisation automatique avec les données Clerk
- Relation one-to-many avec les Spaces

#### 2. Space (Espace de travail)
```prisma
model Space {
  id          String   @id @default(cuid())
  name        String
  description String?
  color       String?  @default("#3b82f6")
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  notes       Note[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

**Détails :**
- Permet l'organisation thématique des notes
- Personnalisation visuelle avec couleurs
- Suppression en cascade (si user supprimé, spaces supprimés)
- Relation one-to-many avec les Notes

#### 3. Note (Note PDF)
```prisma
model Note {
  id           String   @id @default(cuid())
  title        String
  filename     String
  pdfData      Bytes              // Stockage binaire du PDF
  fileSize     Int                // Taille en bytes
  mimeType     String   @default("application/pdf")
  extractedText String? @db.Text  // Texte extrait pour recherche
  spaceId      String
  space        Space    @relation(fields: [spaceId], references: [id], onDelete: Cascade)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
```

**Détails :**
- Stockage complet du PDF en base de données
- Extraction automatique du texte lors de l'upload
- Texte indexable pour la recherche sémantique future
- Suppression en cascade (si space supprimé, notes supprimées)

### Architecture applicative

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (Next.js)                       │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Landing     │  │  Dashboard   │  │  Space       │      │
│  │  Page        │  │  (Spaces)    │  │  Detail      │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Components (shadcn/ui + Radix UI)                    │  │
│  │  - CreateSpaceDialog, UploadPdf, Cards, etc.         │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    MIDDLEWARE (Clerk)                        │
│  - Protection des routes /dashboard et /api                 │
│  - Authentification et autorisation                          │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   API ROUTES (Next.js)                       │
│                                                              │
│  /api/spaces                    (GET, POST)                 │
│  /api/spaces/[spaceId]          (GET)                       │
│  /api/spaces/[spaceId]/notes    (GET, POST)                 │
│  /api/spaces/[spaceId]/notes/[noteId] (GET, DELETE)         │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   PRISMA ORM + PostgreSQL                    │
│  - Migrations versionnées                                    │
│  - Types TypeScript générés automatiquement                  │
└─────────────────────────────────────────────────────────────┘
```

---

## Fonctionnalités implémentées — Sprint 1

### 1. Authentification et sécurité

#### ✅ Authentification complète avec Clerk
- **Sign-in** : Page de connexion avec support email/password et OAuth
- **Sign-up** : Page d'inscription avec validation
- **Protection des routes** : Middleware Clerk protégeant `/dashboard` et `/api/*`
- **Gestion de session** : Sessions sécurisées côté client et serveur
- **UserButton** : Composant de profil utilisateur dans la navigation

#### ✅ Sécurité des données
- **Autorisation RBAC** : Vérification que l'utilisateur possède les ressources (spaces, notes)
- **Validation côté serveur** : Validation des inputs dans toutes les API routes
- **Gestion d'erreurs** : Codes HTTP appropriés (401, 403, 404, 500)
- **Protection CSRF** : Protection intégrée Next.js

#### ✅ Synchronisation User-Database
- Fonction `ensureUser()` dans `/lib/ensure-user.ts`
- Création automatique de l'utilisateur en DB lors de la première connexion
- Synchronisation des données (email, nom, photo) avec Clerk

### 2. Base de données

#### ✅ Configuration PostgreSQL + Prisma
- **Schéma Prisma** : Modèles User, Space, Note définis
- **Migrations** : Migration initiale `20251030161139_add_user_model`
- **Prisma Client** : Client TypeScript généré et configuré
- **Scripts npm** : 
  - `npm run db:push` : Synchroniser le schéma
  - `npm run db:studio` : Interface visuelle Prisma Studio
  - `npm run db:migrate` : Créer une migration
  - `npm run db:generate` : Générer le client

#### ✅ Relations et intégrité
- Relations `User → Space → Note` avec cascade delete
- Indexes sur les foreign keys pour performance
- Contraintes d'unicité (email utilisateur)

### 3. Gestion des Spaces (Espaces de travail)

#### ✅ Création de Spaces
- **Dialog modal** : Formulaire de création avec validation
- **Champs** :
  - Nom (requis, max 100 caractères)
  - Description (optionnel, max 500 caractères)
  - Couleur (6 couleurs prédéfinies)
- **Validation** : Validation côté client et serveur

#### ✅ Liste des Spaces
- **Affichage en grille** : Cards responsive (3 colonnes desktop, 2 tablette, 1 mobile)
- **Informations affichées** :
  - Nom et description
  - Icône avec couleur personnalisée
  - Nombre de notes dans le space
  - Date de dernière modification (format relatif)
- **État vide** : Message et bouton CTA si aucun space

#### ✅ Navigation
- Clic sur un space → redirection vers la page détaillée
- Breadcrumb et bouton retour depuis page de détail

### 4. Gestion des documents PDF

#### ✅ Upload de fichiers PDF
- **Drag & Drop** : Zone de glisser-déposer intuitive
- **Sélection fichier** : Bouton de sélection classique
- **Validations** :
  - Type MIME : uniquement `application/pdf`
  - Taille maximale : 10 MB
  - Messages d'erreur clairs
- **Champ titre** : Titre personnalisable (pré-rempli avec nom du fichier)
- **Barre de progression** : Feedback visuel pendant l'upload

#### ✅ Extraction de texte
- **Parser PDF** : Utilisation de `pdf-parse` en backend
- **Texte indexé** : Stockage du texte extrait dans le champ `extractedText`
- **Gestion d'erreur** : Upload réussit même si extraction échoue
- **But** : Préparation pour recherche sémantique et features IA futures

#### ✅ Visualisation des PDFs
- **Viewer intégré** : Affichage dans un iframe avec le PDF natif du navigateur
- **Interface fullscreen** : Mode visualisation plein écran
- **Navigation** : Bouton retour vers la liste des notes
- **Actions** : Téléchargement et suppression depuis le viewer

#### ✅ Téléchargement de PDFs
- **Endpoint dédié** : `GET /api/spaces/[spaceId]/notes/[noteId]`
- **Stream binaire** : Envoi du fichier avec headers appropriés
- **Nom original** : Téléchargement avec le nom de fichier original

#### ✅ Suppression de notes
- **Dialog de confirmation** : AlertDialog pour éviter suppressions accidentelles
- **Suppression serveur** : Vérification des permissions avant suppression
- **Mise à jour UI** : Rafraîchissement automatique de la liste

#### ✅ Recherche dans les notes
- **Champ de recherche** : Input avec icône de recherche
- **Recherche multi-critères** :
  - Titre de la note
  - Nom du fichier
  - Contenu du texte extrait
- **Filtrage temps réel** : Résultats instantanés lors de la saisie
- **Aperçu** : Affichage d'un extrait du texte si recherche active

### 5. Interface utilisateur

#### ✅ Landing Page
- **Hero Section** : Titre accrocheur et CTA principal
- **Features Section** : Présentation des fonctionnalités clés
- **How it Works** : Stepper vertical expliquant le processus
- **Stack Section** : Technologies utilisées
- **Footer** : Informations de contact et liens
- **Navigation** : Menu responsive avec liens internes
- **État authentifié** : Contenu adapté si utilisateur connecté

#### ✅ Dashboard
- **Vue d'ensemble** : Liste de tous les spaces de l'utilisateur
- **Actions rapides** : Bouton "Nouveau Space" dans le header
- **Tri** : Spaces triés par date de modification (plus récent en premier)
- **État de chargement** : Skeleton ou message pendant le chargement

#### ✅ Page Space Detail
- **Header coloré** : Affichage de la couleur du space
- **Upload zone** : Card d'upload en haut de page
- **Liste des notes** : Cards avec informations détaillées
- **Actions par note** : Boutons Visualiser, Télécharger, Supprimer
- **Compteur** : Nombre de notes affichées

#### ✅ Design System
- **Composants Radix UI** : Accessible et WAI-ARIA compliant
- **shadcn/ui** : Composants pré-stylés et personnalisables
- **Thème** : Support mode sombre/clair avec `next-themes`
- **Responsive** : Mobile-first design
- **Animations** : Transitions fluides (hover, scale, etc.)
- **Icons** : Lucide React pour icônes cohérentes

#### ✅ Localisation
- **Langue** : Interface entièrement en français
- **Dates** : Format français avec `date-fns` locale `fr`
- **Messages** : Tous les textes UI et erreurs en français

---

## API Routes documentées

### Gestion des Spaces

#### `GET /api/spaces`
**Description** : Récupère tous les spaces de l'utilisateur connecté

**Authentification** : Requise (Clerk)

**Réponse** : 
```json
[
  {
    "id": "clxxx...",
    "name": "Mathématiques",
    "description": "Cours de math avancées",
    "color": "#3b82f6",
    "userId": "user_xxx",
    "createdAt": "2025-11-01T...",
    "updatedAt": "2025-11-04T...",
    "_count": {
      "notes": 5
    }
  }
]
```

**Codes de retour** :
- `200` : Succès
- `401` : Non authentifié
- `500` : Erreur serveur

---

#### `POST /api/spaces`
**Description** : Crée un nouveau space

**Authentification** : Requise (Clerk)

**Body** :
```json
{
  "name": "Informatique",
  "description": "Notes de cours d'informatique",
  "color": "#10b981"
}
```

**Réponse** :
```json
{
  "id": "clxxx...",
  "name": "Informatique",
  "description": "Notes de cours d'informatique",
  "color": "#10b981",
  "userId": "user_xxx",
  "createdAt": "2025-11-04T...",
  "updatedAt": "2025-11-04T..."
}
```

**Codes de retour** :
- `201` : Space créé avec succès
- `400` : Données invalides (nom manquant)
- `401` : Non authentifié
- `500` : Erreur serveur

---

#### `GET /api/spaces/[spaceId]`
**Description** : Récupère les détails d'un space spécifique avec ses notes

**Authentification** : Requise (Clerk)

**Paramètres** :
- `spaceId` : ID du space

**Réponse** :
```json
{
  "id": "clxxx...",
  "name": "Informatique",
  "description": "Notes de cours",
  "color": "#10b981",
  "userId": "user_xxx",
  "createdAt": "2025-11-04T...",
  "updatedAt": "2025-11-04T...",
  "notes": [
    {
      "id": "clyyy...",
      "title": "Algorithmes de tri",
      "filename": "tri.pdf",
      "fileSize": 2048576,
      "mimeType": "application/pdf",
      "extractedText": "Chapitre 1: Introduction aux algorithmes...",
      "createdAt": "2025-11-04T...",
      "updatedAt": "2025-11-04T..."
    }
  ]
}
```

**Codes de retour** :
- `200` : Succès
- `401` : Non authentifié
- `403` : Non autorisé (space appartient à un autre utilisateur)
- `404` : Space non trouvé
- `500` : Erreur serveur

---

### Gestion des Notes

#### `GET /api/spaces/[spaceId]/notes`
**Description** : Liste toutes les notes d'un space

**Authentification** : Requise (Clerk)

**Paramètres** :
- `spaceId` : ID du space

**Réponse** :
```json
[
  {
    "id": "clyyy...",
    "title": "Algorithmes de tri",
    "filename": "tri.pdf",
    "fileSize": 2048576,
    "mimeType": "application/pdf",
    "extractedText": "Chapitre 1...",
    "createdAt": "2025-11-04T...",
    "updatedAt": "2025-11-04T..."
  }
]
```

**Note** : Le champ `pdfData` (binaire) n'est pas inclus pour économiser la bande passante

**Codes de retour** :
- `200` : Succès
- `401` : Non authentifié
- `403` : Non autorisé
- `404` : Space non trouvé
- `500` : Erreur serveur

---

#### `POST /api/spaces/[spaceId]/notes`
**Description** : Upload un nouveau fichier PDF dans un space

**Authentification** : Requise (Clerk)

**Paramètres** :
- `spaceId` : ID du space

**Body** : FormData
- `file` : Fichier PDF (max 10 MB)
- `title` : Titre de la note (optionnel, défaut = nom du fichier)

**Processus** :
1. Validation du type MIME (`application/pdf`)
2. Validation de la taille (≤ 10 MB)
3. Conversion en buffer
4. Extraction du texte avec `pdf-parse`
5. Sauvegarde en base de données

**Réponse** :
```json
{
  "id": "clyyy...",
  "title": "Algorithmes de tri",
  "filename": "tri.pdf",
  "fileSize": 2048576,
  "mimeType": "application/pdf",
  "extractedText": "Chapitre 1...",
  "createdAt": "2025-11-04T...",
  "updatedAt": "2025-11-04T..."
}
```

**Codes de retour** :
- `201` : Note créée avec succès
- `400` : Fichier invalide (type ou taille)
- `401` : Non authentifié
- `403` : Non autorisé
- `404` : Space non trouvé
- `500` : Erreur serveur

---

#### `GET /api/spaces/[spaceId]/notes/[noteId]`
**Description** : Télécharge le fichier PDF d'une note

**Authentification** : Requise (Clerk)

**Paramètres** :
- `spaceId` : ID du space
- `noteId` : ID de la note

**Réponse** : Stream binaire du PDF avec headers :
- `Content-Type: application/pdf`
- `Content-Disposition: inline; filename="[nom-fichier].pdf"`

**Codes de retour** :
- `200` : Succès (PDF retourné)
- `401` : Non authentifié
- `403` : Non autorisé
- `404` : Note ou space non trouvé
- `500` : Erreur serveur

---

#### `DELETE /api/spaces/[spaceId]/notes/[noteId]`
**Description** : Supprime une note

**Authentification** : Requise (Clerk)

**Paramètres** :
- `spaceId` : ID du space
- `noteId` : ID de la note

**Réponse** :
```json
{
  "message": "Note supprimée avec succès"
}
```

**Codes de retour** :
- `200` : Note supprimée
- `401` : Non authentifié
- `403` : Non autorisé
- `404` : Note ou space non trouvé
- `500` : Erreur serveur

---

## Standards de qualité et bonnes pratiques

### Code Clean

#### ✅ Structure modulaire
- **Composants réutilisables** : `CreateSpaceDialog`, `UploadPdf`, components UI
- **Séparation des responsabilités** :
  - `/components` : Composants UI
  - `/app/api` : Logique backend
  - `/lib` : Utilitaires et helpers
  - `/app/(dashboard)` : Pages dashboard
- **DRY (Don't Repeat Yourself)** : Logique commune factorisée

#### ✅ TypeScript strict
- **Types explicites** : Interfaces pour tous les props et données
- **Type safety** : Prisma génère des types TypeScript
- **Validation runtime** : Zod pour validation de schémas
- **Aucun `any`** : Évitement du type `any` (sauf imports dynamiques nécessaires)

#### ✅ Gestion d'erreurs cohérente
- **Try-catch** : Blocs try-catch dans toutes les API routes
- **Codes HTTP appropriés** : 200, 201, 400, 401, 403, 404, 500
- **Messages d'erreur clairs** : Messages en français pour l'utilisateur
- **Logging** : `console.error()` pour debugging serveur

#### ✅ Performance
- **Server Components** : Utilisation de React Server Components où approprié
- **Client Components** : Marqués `"use client"` uniquement si nécessaire
- **Lazy loading** : Dynamic imports pour `pdf-parse`
- **Indexes DB** : Indexes sur foreign keys pour requêtes rapides

### Documentation

#### ✅ Documentation inline
- **Commentaires JSDoc** : Documentation des fonctions complexes
- **Interfaces TypeScript** : Props documentés avec types
- **Commentaires explicatifs** : Dans le code API pour logique métier

#### ✅ README et documentation
- **README.md** : Instructions de base Next.js
- **Schema Prisma** : Commentaires dans le schéma
- **Ce document** : Documentation complète du produit

### Tests et validation

#### ✅ Validation des données
- **Validation côté client** : React Hook Form avec règles
- **Validation côté serveur** : Vérification dans chaque API route
- **Sanitisation** : `.trim()` sur les inputs texte

#### ✅ Sécurité
- **Authentification requise** : Middleware sur routes protégées
- **Autorisation** : Vérification ownership des ressources
- **Protection XSS** : React échappe automatiquement
- **Protection CSRF** : Intégré Next.js

---

## Prochaines étapes — Sprint 2

Les fonctionnalités suivantes sont prévues pour le Sprint 2 :

### Documents Word et PowerPoint
- Support upload `.docx` et `.pptx`
- Extraction de texte et images
- Conversion en format notes structurées

### Reconnaissance de vidéos YouTube
- Saisie d'URL YouTube
- Transcription automatique avec IA
- Génération de notes à partir de transcriptions

### Export de notes
- Export PDF des notes générées
- Export vers formats variés (Markdown, Word)

### Génération de quiz IA
- Génération automatique de quiz à partir du contenu
- Types de questions variés (QCM, vrai/faux, réponse courte)
- Système de notation automatique

### Amélioration de l'upload
- Stockage fichiers dans cloud storage (S3, Cloudinary)
- Upload multiple simultané
- Prévisualisation avant upload

---

## Liens utiles et ressources

### Formation et documentation

- **Next.js** : [https://nextjs.org/docs](https://nextjs.org/docs)
  - App Router, Server Components, API Routes
- **Prisma** : [https://www.prisma.io/docs](https://www.prisma.io/docs)
  - Schema, Migrations, Client API
- **Clerk** : [https://clerk.com/docs](https://clerk.com/docs)
  - Authentification, Middleware, User Management
- **Tailwind CSS** : [https://tailwindcss.com/docs](https://tailwindcss.com/docs)
  - Utility classes, Responsive design
- **Radix UI** : [https://www.radix-ui.com/primitives](https://www.radix-ui.com/primitives)
  - Composants accessibles
- **shadcn/ui** : [https://ui.shadcn.com](https://ui.shadcn.com)
  - Composants pré-stylés

### Outils de développement

- **GitLab du projet** : [https://gitlab.info.uqam.ca/dupuy.louis/ai-note/](https://gitlab.info.uqam.ca/dupuy.louis/ai-note/)
- **Prisma Studio** : `npm run db:studio`
  - Interface visuelle pour explorer la base de données
- **ESLint** : `npm run lint`
  - Linting du code TypeScript/React

### Commandes utiles

```bash
# Développement
npm run dev              # Démarrer le serveur de développement

# Base de données
npm run db:push          # Synchroniser le schéma Prisma avec la DB
npm run db:studio        # Ouvrir Prisma Studio
npm run db:migrate       # Créer une nouvelle migration
npm run db:generate      # Générer le Prisma Client

# Build et production
npm run build            # Construire l'application pour production
npm start                # Démarrer le serveur de production

# Qualité
npm run lint             # Vérifier le code avec ESLint
```

---

## Notes importantes

### Issues GitLab
Toutes les exigences détaillées, user stories, et tâches techniques sont documentées dans les Issues GitLab du projet. Chaque fonctionnalité implémentée correspond à une ou plusieurs issues fermées.

**Structure des issues** :
- Labels par sprint (`sprint-1`, `sprint-2`, etc.)
- Labels par type (`feature`, `bug`, `documentation`)
- Labels par priorité (`high`, `medium`, `low`)
- Description détaillée avec critères d'acceptation
- Assignation aux membres de l'équipe

### Documentation technique
La documentation technique détaillée se trouve dans le dépôt GitLab :
- `README.md` : Instructions de setup et démarrage
- `prisma/schema.prisma` : Schéma de base de données commenté
- Code source : Commentaires inline pour logique complexe

### Dette technique
**État actuel : FAIBLE** ✅

Conformément aux exigences, nous maintenons une dette technique minimale :
- Tous les éléments "terminés" incluent leurs tests et validations
- Code review systématique via Merge Requests GitLab
- Aucune fonctionnalité marquée "terminée" sans tests appropriés
- Standards de code respectés (ESLint, TypeScript strict)

### Planification initiale
Voir `TP2/Partie-A.md` pour :
- Planification détaillée du projet
- Objectifs SMART
- Périmètre du produit
- Gestion des risques
- Coûts et échéancier

---

## Conclusion

Le Sprint 1 a permis de poser des **fondations solides** pour la plateforme Studia :
- ✅ Authentification et sécurité robustes
- ✅ Base de données bien structurée
- ✅ Fonctionnalités core (Spaces + Upload PDF) opérationnelles
- ✅ Interface utilisateur moderne et responsive
- ✅ Code clean et maintenable

L'équipe est maintenant prête à implémenter les fonctionnalités d'intelligence artificielle qui différencieront Studia dans le Sprint 2 et au-delà.

---

**Document mis à jour le :** 4 novembre 2025  
**Version :** 1.0 — Sprint 1  
**Statut :** ✅ Complété et validé

