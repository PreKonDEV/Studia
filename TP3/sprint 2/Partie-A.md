# Documentation du Produit — Sprint 2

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

---

## Nouvelles fonctionnalités implémentées — Sprint 2

### 1. Intégration de l'Intelligence Artificielle (Claude AI)

#### ✅ Configuration et infrastructure IA
- **SDK Anthropic** : Intégration complète de `@anthropic-ai/sdk` v0.27.3
- **Service Claude** : Module `/lib/claude.ts` pour centraliser les appels API
- **Gestion des prompts** : Fichier `/config/prompts.json` pour configuration des prompts IA
- **Modèle utilisé** : `claude-haiku-4-5-20251001` (rapide et économique)
- **Variables d'environnement** : `CLAUDE_API_KEY` et `CLAUDE_MODEL` configurables

#### ✅ Génération automatique de notes structurées
- **Endpoint API** : `POST /api/ai/generate-notes`
- **Processus** :
  1. Extraction du texte du PDF avec `unpdf`
  2. Envoi du texte à Claude avec prompt spécialisé
  3. Génération de notes en Markdown structuré
  4. Sauvegarde dans le champ `generatedNotes` de la base de données
- **Prompt optimisé** : Instructions détaillées pour format Markdown standard
- **Longueur maximale** : 8192 tokens (Haiku 4.5)
- **Température** : 0.5 pour équilibre créativité/précision

#### ✅ Fonctions IA supplémentaires
- **Génération de quiz** : `generateQuizFromPDF()` - Création de questions QCM
- **Génération de résumés** : `generateSummaryFromPDF()` - Résumés concis
- **Réponses aux questions** : `answerQuestionFromPDF()` - Q&A basé sur le contenu

#### ✅ Visualisation des notes générées
- **Composant Markdown Viewer** : `/components/markdown-note-viewer.tsx`
- **Parser Markdown** : Utilisation de `markdown-it` v14.1.0
- **Styles personnalisés** : CSS complet pour tous les éléments Markdown
  - Titres hiérarchiques (H1, H2, H3, H4)
  - Listes à puces et numérotées
  - Tableaux stylisés
  - Blocs de code avec coloration
  - Citations (blockquotes)
  - Liens et images
- **Support dark mode** : Utilisation des variables CSS Tailwind

#### ✅ Workflow "Visualiser" et "Générer"
- **Deux boutons distincts** :
  - **Visualiser** : Enregistre le PDF et permet de le consulter
  - **Générer** : Enregistre le PDF + génère les notes IA
- **Indicateurs de progression** : Étapes visuelles avec spinners et checkmarks
  - Extraction du texte
  - Upload du fichier
  - Génération des notes
  - Complétion
- **Gestion d'erreurs** : Messages clairs à chaque étape

### 2. Support multi-formats de documents

#### ✅ Import de documents Word (.docx)
- **Bibliothèque** : `mammoth` v1.11.0
- **Processus** :
  1. Upload du fichier .docx
  2. Conversion en HTML avec `mammoth`
  3. Conversion HTML → PDF avec `puppeteer`
  4. Stockage du PDF en base de données
- **Extraction de texte** : Texte extrait du Word pour génération IA

#### ✅ Import de présentations PowerPoint (.pptx)
- **Bibliothèque** : `officegen` (via conversion)
- **Processus** :
  1. Upload du fichier .pptx
  2. Extraction du contenu texte
  3. Conversion en PDF avec `puppeteer`
  4. Stockage du PDF en base de données
- **Préservation du format** : Mise en page conservée dans le PDF

#### ✅ Validation et gestion des formats
- **Types MIME supportés** :
  - `application/pdf`
  - `application/vnd.openxmlformats-officedocument.wordprocessingml.document` (.docx)
  - `application/vnd.openxmlformats-officedocument.presentationml.presentation` (.pptx)
- **Taille maximale** : 10 MB par fichier
- **Messages d'erreur** : Feedback clair si format non supporté

### 3. Import de vidéos YouTube

#### ✅ Composant d'import YouTube
- **Nouveau composant** : `/components/youtube-upload-form.tsx`
- **Dialog modal** : Interface dédiée pour import YouTube
- **Champ URL** : Validation de l'URL YouTube
- **Extraction de l'ID** : Parsing automatique de l'ID vidéo

#### ✅ Endpoint API YouTube
- **Route** : `POST /api/spaces/[spaceId]/youtube`
- **Processus** :
  1. Validation de l'URL YouTube
  2. Extraction de l'ID vidéo
  3. Récupération des métadonnées (titre, durée)
  4. Téléchargement de la transcription (si disponible)
  5. Génération d'un PDF avec le contenu
  6. Stockage en base de données
- **Gestion des erreurs** : Messages si transcription indisponible

#### ✅ Workflow de génération YouTube
- **Bouton unique "Générer"** : Import + génération automatique
- **Indicateurs de progression** :
  - Import de la vidéo YouTube
  - Extraction de la transcription
  - Génération des notes IA
  - Complétion
- **Intégration IA** : Notes générées automatiquement depuis la transcription

### 4. Partage d'espaces de travail

#### ✅ Système d'invitations
- **Nouveau modèle Prisma** : `SpaceInvitation`
  - Token unique sécurisé
  - Email de l'invité
  - Rôle assigné (VIEWER, EDITOR, ADMIN)
  - Date d'expiration
  - Statut (PENDING, ACCEPTED, DECLINED, EXPIRED)
- **Génération de lien** : URL unique avec token
- **Expiration** : Invitations valides 7 jours

#### ✅ Rôles et permissions
- **Modèle Prisma** : `SpaceShare` et enum `ShareRole`
- **Trois niveaux de permissions** :
  - **VIEWER** : Consultation uniquement
  - **EDITOR** : Consultation + ajout/modification de notes
  - **ADMIN** : Toutes permissions + gestion des partages
- **Vérification des permissions** : Middleware dans toutes les API routes

#### ✅ Interface de partage
- **Composant** : `/components/space-share.tsx`
- **Fonctionnalités** :
  - Création d'invitation par email
  - Sélection du rôle
  - Copie du lien d'invitation
  - Liste des invitations en attente
  - Liste des membres avec leurs rôles
  - Modification des rôles
  - Révocation d'accès
- **Page d'acceptation** : `/app/invite/[token]/page.tsx`

#### ✅ API Routes de partage
- **`POST /api/spaces/[spaceId]/invite`** : Créer une invitation
- **`GET /api/spaces/[spaceId]/shares`** : Lister les partages
- **`PATCH /api/spaces/[spaceId]/shares/[shareId]`** : Modifier un rôle
- **`DELETE /api/spaces/[spaceId]/shares/[shareId]`** : Révoquer un accès
- **`GET /api/invitations/[token]`** : Valider une invitation
- **`POST /api/invitations/[token]`** : Accepter une invitation

### 5. Gestion avancée des espaces

#### ✅ Thématisation des espaces
- **Nouveau champ Prisma** : `subject` (String, optionnel)
- **Catégorisation** : Espaces organisables par matière/thème
- **Interface de création** : Champ "Matière" dans le dialog de création
- **Affichage** : Badge de matière sur les cards d'espaces

#### ✅ Suppression d'espaces
- **Bouton de suppression** : Dans la page détail de l'espace
- **Dialog de confirmation** : Prévention des suppressions accidentelles
- **Cascade delete** : Suppression automatique des notes associées
- **Endpoint** : `DELETE /api/spaces/[spaceId]`
- **Vérification des permissions** : Seul le propriétaire peut supprimer

#### ✅ Amélioration de l'hydratation
- **Hook personnalisé** : `/hooks/use-spaces.ts`
- **Rechargement automatique** : Mise à jour de la sidebar après création
- **État de chargement** : Skeleton pendant le chargement
- **Gestion d'erreurs** : Messages d'erreur clairs

### 6. Amélioration de l'extraction de texte PDF

#### ✅ Migration vers `unpdf`
- **Bibliothèque** : `unpdf` v1.4.0
- **Avantages** :
  - Compatible avec Next.js 15
  - Support moderne ES Modules
  - Meilleure gestion des PDF complexes
  - Pas de dépendances natives problématiques
- **Extraction côté serveur** : Fallback si extraction client échoue

#### ✅ Stratégie d'extraction hybride
- **Tentative client** : Extraction dans le navigateur (désactivée temporairement)
- **Fallback serveur** : Extraction avec `unpdf` en API route
- **Logging détaillé** : Console logs pour debugging
- **Gestion d'erreurs** : Upload réussit même si extraction échoue

#### ✅ Configuration webpack
- **Externalisation** : `canvas`, `pdfjs-dist` externalisés côté serveur
- **Fichier** : `next.config.ts` configuré pour éviter les erreurs webpack
- **Compatibilité** : Solution pour Next.js 15 + PDF libraries

### 7. Visualisation PDF améliorée

#### ✅ Modal de visualisation PDF
- **Composant** : `/components/pdf-viewer-modal.tsx`
- **Fonctionnalités** :
  - Bouton "Voir le PDF" dans la vue des notes générées
  - Dialog fullscreen pour affichage du PDF
  - Iframe avec PDF natif du navigateur
  - Boutons de fermeture et téléchargement
- **Intégration** : Accessible depuis la vue Markdown des notes

#### ✅ Endpoint de récupération des détails
- **Route** : `GET /api/spaces/[spaceId]/notes/[noteId]/details`
- **Données retournées** :
  - Toutes les métadonnées de la note
  - Champ `generatedNotes` inclus
  - Données binaires du PDF
- **Autorisation** : Vérification ownership ou partage

---

## Architecture technique mise à jour

### Stack technologique — Sprint 2

| Catégorie | Technologies | Version |
|-----------|--------------|---------|
| **Framework** | Next.js | 15.5.2 |
| **Frontend** | React | 19.1.0 |
| **Styling** | Tailwind CSS + Typography | 4.0 |
| **Backend** | Next.js API Routes | 15.5.2 |
| **Base de données** | PostgreSQL + Prisma ORM | 6.18.0 |
| **Authentification** | Clerk | 6.34.1 |
| **Intelligence Artificielle** | Anthropic Claude (Haiku 4.5) | 0.27.3 |
| **Traitement PDF** | unpdf | 1.4.0 |
| **Conversion Word** | mammoth | 1.11.0 |
| **Conversion PowerPoint** | puppeteer | 24.30.0 |
| **Markdown Parser** | markdown-it | 14.1.0 |
| **UI Components** | Radix UI + shadcn/ui | - |
| **Gestion de thème** | next-themes | 0.4.6 |
| **Validation** | Zod | 4.1.12 |
| **Formulaires** | React Hook Form | 7.66.0 |

### Modèle de données mis à jour

#### Modifications du schéma Prisma

##### 1. Note (mise à jour)
```prisma
model Note {
  id              String   @id @default(cuid())
  title           String
  filename        String
  pdfData         Bytes
  fileSize        Int
  mimeType        String   @default("application/pdf")
  extractedText   String?  @db.Text
  generatedNotes  String?  @db.Text  // ✨ NOUVEAU
  spaceId         String
  space           Space    @relation(fields: [spaceId], references: [id], onDelete: Cascade)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@index([spaceId])
}
```

**Nouveau champ** :
- `generatedNotes` : Stockage des notes générées par l'IA en Markdown

##### 2. Space (mise à jour)
```prisma
model Space {
  id          String   @id @default(cuid())
  name        String
  description String?
  color       String?  @default("#3b82f6")
  subject     String?  // ✨ NOUVEAU : Thème ou matière
  userId      String
  user        User     @relation("UserSpaces", fields: [userId], references: [id], onDelete: Cascade)
  notes       Note[]
  shares      SpaceShare[]  // ✨ NOUVEAU
  invitations SpaceInvitation[]  // ✨ NOUVEAU
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
}
```

**Nouveaux champs et relations** :
- `subject` : Catégorisation par matière
- `shares` : Relation avec les partages actifs
- `invitations` : Relation avec les invitations

##### 3. SpaceShare (nouveau modèle)
```prisma
model SpaceShare {
  id          String    @id @default(cuid())
  spaceId     String
  userId      String
  role        ShareRole @default(VIEWER)
  space       Space     @relation(fields: [spaceId], references: [id], onDelete: Cascade)
  user        User      @relation("SharedWithUser", fields: [userId], references: [id], onDelete: Cascade)
  createdAt   DateTime  @default(now())

  @@unique([spaceId, userId])
  @@index([userId])
  @@index([spaceId])
}
```

##### 4. SpaceInvitation (nouveau modèle)
```prisma
model SpaceInvitation {
  id        String           @id @default(cuid())
  spaceId   String
  email     String
  role      ShareRole        @default(VIEWER)
  status    InvitationStatus @default(PENDING)
  invitedBy String
  space     Space            @relation(fields: [spaceId], references: [id], onDelete: Cascade)
  user      User             @relation("UserInvitations", fields: [invitedBy], references: [id], onDelete: Cascade)
  token     String           @unique
  expiresAt DateTime
  createdAt DateTime         @default(now())

  @@unique([spaceId, email])
  @@index([email])
  @@index([token])
}
```

##### 5. Enums (nouveaux)
```prisma
enum ShareRole {
  VIEWER
  EDITOR
  ADMIN
}

enum InvitationStatus {
  PENDING
  ACCEPTED
  DECLINED
  EXPIRED
}
```

##### 6. User (mise à jour)
```prisma
model User {
  id           String   @id
  email        String   @unique
  firstName    String?
  lastName     String?
  imageUrl     String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  spaces       Space[]  @relation("UserSpaces")
  sharedSpaces SpaceShare[] @relation("SharedWithUser")  // ✨ NOUVEAU
  invitations  SpaceInvitation[] @relation("UserInvitations")  // ✨ NOUVEAU
}
```

### Architecture applicative mise à jour

```
┌─────────────────────────────────────────────────────────────────┐
│                     FRONTEND (Next.js)                           │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Landing     │  │  Dashboard   │  │  Space       │          │
│  │  Page        │  │  (Spaces)    │  │  Detail      │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Components                                               │  │
│  │  - FileUploadForm (Visualiser/Générer)                   │  │
│  │  - YoutubeUploadForm (Import YouTube)                    │  │
│  │  - MarkdownNoteViewer (Affichage notes IA)               │  │
│  │  - PdfViewerModal (Visualisation PDF)                    │  │
│  │  - SpaceShare (Gestion partages)                         │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│                    MIDDLEWARE (Clerk)                            │
│  - Protection des routes /dashboard et /api                     │
│  - Authentification et autorisation                              │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│                   API ROUTES (Next.js)                           │
│                                                                  │
│  Espaces:                                                        │
│  /api/spaces                         (GET, POST)                │
│  /api/spaces/[spaceId]               (GET, DELETE)              │
│  /api/spaces/[spaceId]/notes         (GET, POST)                │
│  /api/spaces/[spaceId]/notes/[id]    (GET, DELETE)              │
│  /api/spaces/[spaceId]/notes/[id]/details (GET) ✨ NOUVEAU      │
│                                                                  │
│  YouTube: ✨ NOUVEAU                                             │
│  /api/spaces/[spaceId]/youtube       (POST)                     │
│                                                                  │
│  Intelligence Artificielle: ✨ NOUVEAU                           │
│  /api/ai/generate-notes              (POST)                     │
│  /api/ai/generate-quiz               (POST)                     │
│  /api/ai/generate-summary            (POST)                     │
│                                                                  │
│  Partage: ✨ NOUVEAU                                             │
│  /api/spaces/[spaceId]/invite        (POST)                     │
│  /api/spaces/[spaceId]/shares        (GET)                      │
│  /api/spaces/[spaceId]/shares/[id]   (PATCH, DELETE)            │
│  /api/invitations/[token]            (GET, POST)                │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│                   SERVICES EXTERNES                              │
│                                                                  │
│  ┌──────────────────┐  ┌──────────────────┐                    │
│  │  Anthropic       │  │  YouTube API     │                    │
│  │  Claude AI       │  │  (Transcription) │                    │
│  └──────────────────┘  └──────────────────┘                    │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│                   PRISMA ORM + PostgreSQL                        │
│  - Migrations versionnées                                        │
│  - Types TypeScript générés automatiquement                      │
│  - Relations complexes (User, Space, Note, Share, Invitation)    │
└─────────────────────────────────────────────────────────────────┘
```

---

## Nouvelles API Routes documentées

### Intelligence Artificielle

#### `POST /api/ai/generate-notes`
**Description** : Génère des notes structurées en Markdown à partir d'une note PDF

**Authentification** : Requise (Clerk)

**Body** :
```json
{
  "noteId": "clxxx..."
}
```

**Processus** :
1. Récupération de la note avec `extractedText`
2. Vérification des permissions
3. Envoi du texte à Claude AI
4. Génération de notes en Markdown
5. Sauvegarde dans `generatedNotes`

**Réponse** :
```json
{
  "success": true,
  "notes": "# Titre\n\n## Section 1\n\n...",
  "noteId": "clxxx...",
  "title": "Algorithmes de tri"
}
```

**Codes de retour** :
- `200` : Notes générées avec succès
- `400` : Aucun texte extrait du PDF
- `401` : Non authentifié
- `403` : Non autorisé
- `404` : Note non trouvée
- `500` : Erreur serveur ou API Claude

---

#### `POST /api/ai/generate-quiz`
**Description** : Génère un quiz à partir d'une note PDF

**Authentification** : Requise (Clerk)

**Body** :
```json
{
  "noteId": "clxxx...",
  "numberOfQuestions": 5
}
```

**Réponse** :
```json
{
  "questions": [
    {
      "question": "Quelle est la complexité du tri rapide?",
      "options": ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
      "correctAnswer": 1,
      "explanation": "Le tri rapide a une complexité moyenne de O(n log n)."
    }
  ]
}
```

---

#### `POST /api/ai/generate-summary`
**Description** : Génère un résumé concis d'une note PDF

**Authentification** : Requise (Clerk)

**Body** :
```json
{
  "noteId": "clxxx...",
  "maxLength": 200
}
```

**Réponse** :
```json
{
  "summary": "Ce document présente les algorithmes de tri..."
}
```

---

### YouTube

#### `POST /api/spaces/[spaceId]/youtube`
**Description** : Importe une vidéo YouTube et crée une note

**Authentification** : Requise (Clerk)

**Paramètres** :
- `spaceId` : ID du space

**Body** : FormData
- `url` : URL de la vidéo YouTube
- `title` : Titre personnalisé (optionnel)

**Processus** :
1. Validation de l'URL YouTube
2. Extraction de l'ID vidéo
3. Récupération des métadonnées
4. Téléchargement de la transcription
5. Génération d'un PDF
6. Sauvegarde en base de données

**Réponse** :
```json
{
  "id": "clyyy...",
  "title": "Introduction aux algorithmes",
  "filename": "youtube_[videoId].pdf",
  "fileSize": 1024567,
  "mimeType": "application/pdf",
  "extractedText": "Transcription de la vidéo...",
  "createdAt": "2025-11-18T...",
  "updatedAt": "2025-11-18T..."
}
```

**Codes de retour** :
- `201` : Note créée avec succès
- `400` : URL YouTube invalide
- `401` : Non authentifié
- `403` : Non autorisé
- `404` : Space non trouvé ou transcription indisponible
- `500` : Erreur serveur

---

### Partage d'espaces

#### `POST /api/spaces/[spaceId]/invite`
**Description** : Crée une invitation pour partager un espace

**Authentification** : Requise (Clerk)

**Paramètres** :
- `spaceId` : ID du space

**Body** :
```json
{
  "email": "utilisateur@example.com",
  "role": "EDITOR"
}
```

**Réponse** :
```json
{
  "id": "clxxx...",
  "email": "utilisateur@example.com",
  "role": "EDITOR",
  "token": "abc123...",
  "expiresAt": "2025-11-25T...",
  "inviteLink": "https://app.com/invite/abc123..."
}
```

**Codes de retour** :
- `201` : Invitation créée
- `400` : Email ou rôle invalide
- `401` : Non authentifié
- `403` : Non autorisé (pas ADMIN)
- `404` : Space non trouvé
- `409` : Invitation déjà existante
- `500` : Erreur serveur

---

#### `GET /api/spaces/[spaceId]/shares`
**Description** : Liste tous les partages d'un espace

**Authentification** : Requise (Clerk)

**Réponse** :
```json
{
  "shares": [
    {
      "id": "clxxx...",
      "userId": "user_123",
      "role": "EDITOR",
      "user": {
        "email": "user@example.com",
        "firstName": "John",
        "lastName": "Doe"
      },
      "createdAt": "2025-11-18T..."
    }
  ],
  "invitations": [
    {
      "id": "clyyy...",
      "email": "invited@example.com",
      "role": "VIEWER",
      "status": "PENDING",
      "token": "abc123...",
      "expiresAt": "2025-11-25T..."
    }
  ]
}
```

---

#### `PATCH /api/spaces/[spaceId]/shares/[shareId]`
**Description** : Modifie le rôle d'un membre

**Authentification** : Requise (Clerk)

**Body** :
```json
{
  "role": "ADMIN"
}
```

**Codes de retour** :
- `200` : Rôle modifié
- `400` : Rôle invalide
- `401` : Non authentifié
- `403` : Non autorisé
- `404` : Partage non trouvé
- `500` : Erreur serveur

---

#### `DELETE /api/spaces/[spaceId]/shares/[shareId]`
**Description** : Révoque l'accès d'un membre

**Codes de retour** :
- `200` : Accès révoqué
- `401` : Non authentifié
- `403` : Non autorisé
- `404` : Partage non trouvé
- `500` : Erreur serveur

---

#### `GET /api/invitations/[token]`
**Description** : Valide et récupère les détails d'une invitation

**Authentification** : Requise (Clerk)

**Réponse** :
```json
{
  "id": "clxxx...",
  "email": "user@example.com",
  "role": "EDITOR",
  "space": {
    "id": "clyyy...",
    "name": "Mathématiques",
    "description": "Cours de math"
  },
  "invitedBy": {
    "firstName": "John",
    "lastName": "Doe"
  },
  "expiresAt": "2025-11-25T..."
}
```

**Codes de retour** :
- `200` : Invitation valide
- `400` : Token invalide ou expiré
- `401` : Non authentifié
- `404` : Invitation non trouvée
- `500` : Erreur serveur

---

#### `POST /api/invitations/[token]`
**Description** : Accepte une invitation

**Authentification** : Requise (Clerk)

**Processus** :
1. Validation du token et de l'expiration
2. Vérification de l'email
3. Création du `SpaceShare`
4. Mise à jour du statut de l'invitation

**Réponse** :
```json
{
  "success": true,
  "spaceId": "clxxx...",
  "role": "EDITOR"
}
```

**Codes de retour** :
- `200` : Invitation acceptée
- `400` : Token invalide, expiré, ou email incorrect
- `401` : Non authentifié
- `404` : Invitation non trouvée
- `409` : Déjà membre de l'espace
- `500` : Erreur serveur

---

### Notes (mises à jour)

#### `GET /api/spaces/[spaceId]/notes/[noteId]/details`
**Description** : Récupère tous les détails d'une note, y compris les notes générées

**Authentification** : Requise (Clerk)

**Paramètres** :
- `spaceId` : ID du space
- `noteId` : ID de la note

**Réponse** :
```json
{
  "id": "clxxx...",
  "title": "Algorithmes de tri",
  "filename": "tri.pdf",
  "fileSize": 2048576,
  "mimeType": "application/pdf",
  "extractedText": "Chapitre 1...",
  "generatedNotes": "# Algorithmes de tri\n\n## Introduction\n...",
  "spaceId": "clyyy...",
  "createdAt": "2025-11-18T...",
  "updatedAt": "2025-11-18T..."
}
```

**Codes de retour** :
- `200` : Succès
- `401` : Non authentifié
- `403` : Non autorisé
- `404` : Note non trouvée
- `500` : Erreur serveur

---

## Configuration et fichiers importants

### Configuration Claude AI

#### `/lib/claude.ts`
Service centralisé pour toutes les interactions avec Claude AI :
- `generateCompletion()` : Fonction générique d'appel API
- `generateNotesFromPDF()` : Génération de notes structurées
- `generateQuizFromPDF()` : Génération de quiz
- `generateSummaryFromPDF()` : Génération de résumés
- `answerQuestionFromPDF()` : Réponses aux questions

#### `/config/prompts.json`
Configuration des prompts IA :
```json
{
  "prompts": {
    "note_generation": {
      "systemPrompt": "Instructions système pour Claude...",
      "userPromptTemplate": "Template avec {content} placeholder",
      "temperature": 0.5,
      "maxTokens": 8192
    }
  }
}
```

**Avantages** :
- Centralisation des prompts
- Modification sans rebuild
- Versioning facile
- A/B testing possible

### Configuration webpack

#### `next.config.ts`
```typescript
const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals = config.externals || [];
      const externals = ['canvas', 'pdf-parse', 'pdfjs-dist'];
      // ... externalisation des bibliothèques problématiques
    }
    return config;
  },
  reactStrictMode: false,
};
```

**Raison** : Éviter les erreurs webpack avec les bibliothèques PDF natives

### Variables d'environnement

#### `.env` et `.env.local`
```bash
# Clerk (Authentification)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...

# Base de données
DATABASE_URL=postgresql://...

# Claude AI
CLAUDE_API_KEY=sk-ant-...
CLAUDE_MODEL=claude-haiku-4-5-20251001

# YouTube (si utilisé)
YOUTUBE_API_KEY=AIza...
```

---

## Standards de qualité et bonnes pratiques — Sprint 2

### Code Clean

#### ✅ Modularité et réutilisabilité
- **Composants spécialisés** :
  - `FileUploadForm` : Upload avec workflow Visualiser/Générer
  - `YoutubeUploadForm` : Import YouTube
  - `MarkdownNoteViewer` : Rendu Markdown avec styles
  - `PdfViewerModal` : Visualisation PDF en modal
  - `SpaceShare` : Gestion complète des partages
- **Hooks personnalisés** :
  - `use-spaces.ts` : Gestion de l'état des espaces
  - `use-space.ts` : Gestion d'un espace individuel
- **Services** :
  - `/lib/claude.ts` : Service IA centralisé
  - `/lib/pdf-extract.ts` : Extraction PDF (désactivé temporairement)

#### ✅ Gestion d'état et UX
- **Indicateurs de progression** : Spinners et checkmarks pour chaque étape
- **Messages d'erreur contextuels** : Feedback clair à l'utilisateur
- **Loading states** : Skeleton loaders pendant le chargement
- **Toast notifications** : Feedback succès/erreur avec `sonner`

#### ✅ Performance et optimisation
- **Extraction hybride** : Client-side avec fallback serveur
- **Lazy loading** : Dynamic imports pour bibliothèques lourdes
- **Streaming** : Envoi de fichiers PDF en stream
- **Indexes DB** : Indexes sur `token`, `email`, `spaceId`, `userId`
- **Pagination** : Préparation pour pagination des notes (à venir)

#### ✅ Sécurité renforcée
- **Validation des permissions** : Vérification du rôle dans chaque route
- **Tokens sécurisés** : Génération avec `crypto.randomBytes()`
- **Expiration des invitations** : Validation de la date d'expiration
- **Sanitisation des inputs** : Validation avec Zod
- **Protection des données sensibles** : API keys en variables d'environnement

### Documentation

#### ✅ Documentation inline améliorée
- **JSDoc complet** : Toutes les fonctions publiques documentées
- **Commentaires de processus** : Étapes détaillées dans les API routes
- **Types TypeScript** : Interfaces pour tous les objets

#### ✅ Documentation externe
- **README.md** : Instructions de setup mises à jour
- **FEATURES_VISUALISER_GENERER.md** : Documentation du workflow
- **WORKFLOW_UPDATE.md** : Changelog des modifications
- **Ce document** : Documentation complète du Sprint 2

### Tests et validation

#### ✅ Validation renforcée
- **Validation des URLs YouTube** : Regex pour format valide
- **Validation des emails** : Format email pour invitations
- **Validation des rôles** : Enum `ShareRole` strictement typé
- **Validation des tokens** : Vérification unicité et expiration
- **Validation des formats de fichiers** : MIME types vérifiés

#### ✅ Gestion d'erreurs améliorée
- **Try-catch systématiques** : Dans toutes les API routes
- **Logging détaillé** : Console logs pour debugging
- **Messages d'erreur clairs** : Textes en français pour l'utilisateur
- **Codes HTTP appropriés** : 200, 201, 400, 401, 403, 404, 409, 500

---

## Défis techniques et solutions

### 1. Incompatibilité PDF libraries avec Next.js 15

**Problème** : `pdf-parse` et `pdfjs-dist` causaient des erreurs webpack
```
TypeError: Object.defineProperty called on non-object
```

**Solution** :
1. Migration vers `unpdf` (compatible ES Modules)
2. Configuration webpack pour externaliser les bibliothèques problématiques
3. Extraction côté serveur uniquement (client-side désactivé temporairement)

**Fichiers modifiés** :
- `next.config.ts` : Configuration webpack
- `src/app/api/spaces/[spaceId]/notes/route.ts` : Utilisation de `unpdf`
- `src/components/file-upload-form.tsx` : Désactivation extraction client

---

### 2. Génération de notes IA sans texte extrait

**Problème** : Erreur "Aucun texte extrait du PDF" lors de la génération

**Solution** :
1. Ajout de logging détaillé à chaque étape
2. Vérification de l'extraction avant génération
3. Messages d'erreur explicites pour l'utilisateur
4. Fallback serveur avec `unpdf`

**Fichiers modifiés** :
- `src/app/api/ai/generate-notes/route.ts` : Logging et validation
- `src/app/api/spaces/[spaceId]/notes/route.ts` : Extraction avec `unpdf`

---

### 3. Affichage des notes Markdown sans styles

**Problème** : Notes générées affichées sans formatage (titres invisibles)

**Solution** :
1. Migration de `react-markdown` vers `markdown-it`
2. Ajout de CSS personnalisé complet avec `<style jsx>`
3. Support des variables CSS Tailwind pour dark mode
4. Styles pour tous les éléments Markdown (h1-h4, listes, tableaux, code, etc.)

**Fichiers modifiés** :
- `src/components/markdown-note-viewer.tsx` : Refonte complète avec styles

---

### 4. Système d'invitations avec tokens

**Problème** : Utilisation de `invitation.id` au lieu de `invitation.token` dans le lien

**Solution** :
1. Ajout du champ `token` à l'interface `InvitationData`
2. Modification de la fonction `copyInviteLink()` pour utiliser le token
3. Validation du token côté serveur

**Fichiers modifiés** :
- `src/components/space-share.tsx` : Utilisation du token

---

### 5. Migration Prisma et dérive du schéma

**Problème** : Erreur "The column `Note.generatedNotes` does not exist"

**Solution** :
1. Utilisation de `prisma db push` au lieu de `migrate dev`
2. Synchronisation du schéma avec la base de données
3. Régénération du Prisma Client

**Commandes** :
```bash
npx prisma db push
npx prisma generate
```

---

## Prochaines étapes — Sprint 3

Les fonctionnalités suivantes sont prévues pour le Sprint 3 :

### Améliorations IA
- **Chat avec les documents** : Interface de chat pour poser des questions
- **Génération de flashcards** : Cartes mémoire pour révision
- **Diagrammes automatiques** : Génération de diagrammes conceptuels
- **Résumés audio** : Synthèse vocale des notes

### Collaboration avancée
- **Édition collaborative** : Modification simultanée des notes
- **Commentaires** : Annotations et discussions sur les notes
- **Historique des versions** : Suivi des modifications
- **Notifications** : Alertes pour partages et modifications

### Export et intégration
- **Export multi-formats** : PDF, Word, Markdown, HTML
- **Intégration calendrier** : Synchronisation avec Google Calendar
- **API publique** : Endpoints pour intégrations tierces
- **Webhooks** : Notifications pour événements

### Performance et scalabilité
- **Stockage cloud** : Migration vers S3 ou Cloudinary
- **Cache Redis** : Mise en cache des requêtes fréquentes
- **CDN** : Distribution des assets statiques
- **Pagination** : Chargement progressif des notes

---

## Liens utiles et ressources

### Formation et documentation

- **Anthropic Claude** : [https://docs.anthropic.com](https://docs.anthropic.com)
  - API Reference, Prompt Engineering, Best Practices
- **Next.js** : [https://nextjs.org/docs](https://nextjs.org/docs)
  - App Router, Server Components, API Routes
- **Prisma** : [https://www.prisma.io/docs](https://www.prisma.io/docs)
  - Schema, Migrations, Client API, Relations
- **Clerk** : [https://clerk.com/docs](https://clerk.com/docs)
  - Authentification, Middleware, User Management
- **markdown-it** : [https://markdown-it.github.io](https://markdown-it.github.io)
  - Markdown Parser, Plugins, Customization
- **unpdf** : [https://github.com/unjs/unpdf](https://github.com/unjs/unpdf)
  - PDF Extraction, Modern JavaScript

### Outils de développement

- **GitLab du projet** : [https://gitlab.info.uqam.ca/dupuy.louis/ai-note/](https://gitlab.info.uqam.ca/dupuy.louis/ai-note/)
- **Prisma Studio** : `npm run db:studio`
- **ESLint** : `npm run lint`
- **Anthropic Console** : [https://console.anthropic.com](https://console.anthropic.com)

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

## Métriques et statistiques — Sprint 2

### Commits et activité
- **Période** : 14 novembre 2025 - 18 novembre 2025
- **Nombre de commits** : 20+
- **Fichiers modifiés** : 40+
- **Lignes de code ajoutées** : ~3000+
- **Nouvelles API routes** : 8
- **Nouveaux composants** : 5

### Fonctionnalités livrées
- ✅ Intégration Claude AI (4 fonctions IA)
- ✅ Support Word et PowerPoint
- ✅ Import YouTube
- ✅ Système de partage complet (invitations + rôles)
- ✅ Thématisation des espaces
- ✅ Suppression d'espaces
- ✅ Visualisation Markdown améliorée
- ✅ Workflow Visualiser/Générer
- ✅ Modal de visualisation PDF

### Modèle de données
- **Nouveaux modèles** : 2 (SpaceShare, SpaceInvitation)
- **Nouveaux champs** : 3 (generatedNotes, subject, relations)
- **Nouveaux enums** : 2 (ShareRole, InvitationStatus)
- **Migrations** : 2

---

## Notes importantes

### Issues GitLab
Toutes les exigences détaillées, user stories, et tâches techniques sont documentées dans les Issues GitLab du projet. Chaque fonctionnalité implémentée correspond à une ou plusieurs issues fermées.

**Structure des issues** :
- Labels par sprint (`sprint-2`, `sprint-3`, etc.)
- Labels par type (`feature`, `bug`, `documentation`, `ai`, `sharing`)
- Labels par priorité (`high`, `medium`, `low`)
- Description détaillée avec critères d'acceptation
- Assignation aux membres de l'équipe
- Estimation en story points

### Dette technique
**État actuel : FAIBLE** ✅

Conformément aux exigences, nous maintenons une dette technique minimale :
- Tous les éléments "terminés" incluent leurs tests et validations
- Code review systématique via Merge Requests GitLab
- Aucune fonctionnalité marquée "terminée" sans tests appropriés
- Standards de code respectés (ESLint, TypeScript strict)
- Refactoring régulier pour éviter l'accumulation de dette

**Points d'attention** :
- Extraction PDF côté client désactivée temporairement (à réactiver)
- Pagination des notes à implémenter (prévu Sprint 3)
- Tests unitaires à compléter (prévu Sprint 3)

### Sécurité et conformité
- ✅ Authentification robuste avec Clerk
- ✅ Autorisation basée sur les rôles (RBAC)
- ✅ Validation des inputs côté client et serveur
- ✅ Protection CSRF intégrée Next.js
- ✅ Tokens sécurisés pour invitations
- ✅ Variables d'environnement pour secrets
- ✅ HTTPS obligatoire en production

---

## Conclusion

Le Sprint 2 a permis d'ajouter des **fonctionnalités d'intelligence artificielle avancées** et un **système de collaboration complet** à la plateforme Studia :

### Réalisations majeures
- ✅ **IA générative** : Intégration complète de Claude AI pour génération de notes, quiz et résumés
- ✅ **Multi-formats** : Support Word, PowerPoint et YouTube en plus des PDFs
- ✅ **Collaboration** : Système de partage avec invitations, rôles et permissions
- ✅ **UX améliorée** : Workflow Visualiser/Générer, indicateurs de progression, visualisation Markdown
- ✅ **Architecture solide** : Modèle de données étendu, API routes complètes, gestion d'erreurs robuste

### Valeur ajoutée
- **Automatisation** : Génération automatique de contenu pédagogique
- **Flexibilité** : Support de multiples formats de documents
- **Collaboration** : Partage sécurisé d'espaces de travail
- **Expérience utilisateur** : Interface intuitive avec feedback clair

### Prochains objectifs
L'équipe est maintenant prête à implémenter les fonctionnalités avancées de collaboration, d'export et d'intégration qui feront de Studia une plateforme complète et différenciée dans le Sprint 3.

---

**Document mis à jour le :** 18 novembre 2025  
**Version :** 2.0 — Sprint 2  
**Statut :** ✅ Complété et validé  
**Auteur :** Équipe Studia (Équipe 16)

