# Fonctionnalités Visualiser et Générer - Documentation

## 🎉 Nouvelles Fonctionnalités Ajoutées

### Vue d'ensemble

Deux nouvelles fonctionnalités ont été ajoutées après l'upload de documents et la transcription YouTube :
1. **Visualiser** - Pour voir le PDF rendu du document (uniquement pour les fichiers, pas YouTube)
2. **Générer** - Pour créer des notes structurées avec Claude AI

---

## 📁 Fichiers Modifiés et Créés

### 1. Fichier de Configuration des Prompts
**Fichier créé**: `src/config/prompts.json`

Ce fichier contient tous les prompts d'IA structurés de manière organisée:

```json
{
  "prompts": {
    "note_generation": {
      "systemPrompt": "...",
      "userPromptTemplate": "...",
      "temperature": 0.5,
      "maxTokens": 4096
    }
  }
}
```

**Structure**:
- `prompts` - Objet principal contenant tous les prompts
- `note_generation` - Premier sous-objet pour la génération de notes
- Futurs prompts seront ajoutés comme sous-objets supplémentaires

**Avantages**:
- ✅ Centralise tous les prompts dans un seul fichier
- ✅ Facilite les modifications sans toucher au code
- ✅ Permet de tester différentes versions de prompts
- ✅ Extensible pour futurs types de génération (quiz, résumés, etc.)

### 2. Composant Upload de Fichiers
**Fichier modifié**: `src/components/file-upload-form.tsx`

**Changements**:
- Ajout d'états pour gérer l'ID de la note uploadée
- Ajout d'un état pour gérer la génération en cours
- Nouvelles fonctions `handleVisualize()` et `handleGenerate()`
- Interface utilisateur mise à jour pour afficher les boutons après upload

**Flux utilisateur**:
1. L'utilisateur upload un document (PDF, Word, PowerPoint)
2. Le document est converti en PDF et uploadé
3. Un message de succès s'affiche avec deux options:
   - **Visualiser** : Ouvre le PDF dans un nouvel onglet
   - **Générer** : Crée des notes structurées avec Claude AI

### 3. Composant YouTube
**Fichier modifié**: `src/components/youtube-upload-form.tsx`

**Changements**:
- Ajout d'états pour gérer l'ID de la note uploadée
- Ajout d'un état pour gérer la génération en cours
- Nouvelle fonction `handleGenerate()`
- Interface utilisateur mise à jour pour afficher uniquement le bouton **Générer**

**Flux utilisateur**:
1. L'utilisateur importe une transcription YouTube
2. La transcription est uploadée
3. Un message de succès s'affiche avec une option:
   - **Générer** : Crée des notes structurées avec Claude AI (pas de visualisation car c'est du texte brut)

### 4. Service Claude AI
**Fichier modifié**: `src/lib/claude.ts`

**Changements**:
- Ajout de la fonction `loadPrompts()` pour charger les prompts depuis le JSON
- Mise à jour de `generateNotesFromPDF()` pour utiliser les prompts du fichier
- Système de fallback si le fichier prompts.json n'est pas disponible

### 5. API de Génération de Notes
**Fichier modifié**: `src/app/api/ai/generate-notes/route.ts`

**Changements**:
- Ajout de la sauvegarde des notes générées dans la base de données
- Les notes générées sont maintenant persistées dans le champ `generatedNotes`

### 6. Schéma de Base de Données
**Fichier modifié**: `prisma/schema.prisma`

**Changements**:
- Ajout du champ `generatedNotes` au modèle `Note`
- Type: `String? @db.Text` (optionnel, permet de longs textes)

```prisma
model Note {
  id              String   @id @default(cuid())
  title           String
  filename        String
  pdfData         Bytes
  fileSize        Int
  mimeType        String   @default("application/pdf")
  extractedText   String?  @db.Text
  generatedNotes  String?  @db.Text  // ← NOUVEAU CHAMP
  spaceId         String
  space           Space    @relation(...)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

---

## 🎨 Interface Utilisateur

### Pour les Fichiers (PDF, Word, PowerPoint)

**Après Upload Réussi**:
```
┌─────────────────────────────────────────────┐
│ ✓ Document uploadé avec succès!            │
│ Vous pouvez maintenant visualiser le       │
│ document ou générer des notes avec l'IA    │
├─────────────────────────────────────────────┤
│  [👁️ Visualiser]  [✨ Générer]             │
│                                             │
│  [Terminer]                                 │
└─────────────────────────────────────────────┘
```

### Pour YouTube

**Après Import Réussi**:
```
┌─────────────────────────────────────────────┐
│ ✓ Transcription YouTube importée           │
│   avec succès!                              │
│ Vous pouvez maintenant générer des         │
│ notes avec l'IA                             │
├─────────────────────────────────────────────┤
│  [✨ Générer des notes]                     │
│                                             │
│  [Terminer]                                 │
└─────────────────────────────────────────────┘
```

---

## 🔄 Flux de Fonctionnement

### Bouton "Visualiser"
1. Utilisateur clique sur "Visualiser"
2. Ouvre le PDF dans un nouvel onglet via: `/api/spaces/{spaceId}/notes/{noteId}`
3. Le navigateur affiche le PDF

### Bouton "Générer"
1. Utilisateur clique sur "Générer"
2. Affiche un état de chargement "Génération..."
3. Appel API POST à `/api/ai/generate-notes` avec `noteId`
4. L'API:
   - Récupère la note et son texte extrait
   - Charge les prompts depuis `prompts.json`
   - Appelle Claude API avec le prompt personnalisé
   - Sauvegarde les notes générées dans la base de données
   - Retourne les notes en markdown
5. Affiche un toast de succès
6. Ferme le modal et rafraîchit la liste des notes

---

## 🚀 Utilisation

### 1. Upload d'un Document

```typescript
// Dans le composant FileUploadForm
const handleGenerate = async () => {
  if (!uploadedNoteId) return;

  setGenerating(true);
  
  const response = await fetch('/api/ai/generate-notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ noteId: uploadedNoteId }),
  });

  const data = await response.json();
  // data.notes contient le markdown généré
};
```

### 2. Visualisation d'un PDF

```typescript
const handleVisualize = () => {
  if (uploadedNoteId) {
    window.open(`/api/spaces/${spaceId}/notes/${uploadedNoteId}`, '_blank');
  }
};
```

### 3. Personnaliser les Prompts

Éditez `src/config/prompts.json`:

```json
{
  "prompts": {
    "note_generation": {
      "systemPrompt": "Votre prompt système personnalisé...",
      "userPromptTemplate": "Votre template avec {content}...",
      "temperature": 0.5,
      "maxTokens": 4096
    }
  }
}
```

**Variables disponibles**:
- `{content}` - Sera remplacé par le texte extrait du document

---

## 📊 Données Stockées

### Champ `generatedNotes` dans la Base de Données

```sql
-- Exemple de structure
{
  "id": "clx123456789",
  "title": "Notes de cours - Chapitre 1",
  "extractedText": "Texte brut extrait du PDF...",
  "generatedNotes": "# Chapitre 1\n\n## Concepts Principaux\n\n...",
  "createdAt": "2024-11-18T...",
  "updatedAt": "2024-11-18T..."
}
```

---

## 🎯 Avantages

### Pour les Documents (PDF, Word, PowerPoint)
✅ **Visualiser** permet de vérifier le contenu avant de générer
✅ **Générer** crée des notes structurées automatiquement
✅ Le PDF original est toujours conservé

### Pour YouTube
✅ **Générer** transforme la transcription brute en notes organisées
✅ Pas de bouton Visualiser (car transcription = texte brut)
✅ Gain de temps considérable sur la prise de notes

### Général
✅ Notes sauvegardées dans la base de données
✅ Prompts centralisés et modifiables facilement
✅ Interface utilisateur claire et intuitive
✅ Feedback visuel pendant la génération
✅ Gestion d'erreurs robuste

---

## 🔧 Configuration Requise

### Variables d'Environnement

Assurez-vous que `.env.local` contient:

```env
# Claude AI
CLAUDE_API_KEY=sk-ant-api03-...
CLAUDE_MODEL=claude-3-5-sonnet-20241022

# Database
DATABASE_URL=postgresql://...

# Clerk Auth
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

### Dépendances

Toutes les dépendances nécessaires sont déjà installées:
- `@anthropic-ai/sdk` - SDK Claude AI
- `pdf-parse` - Extraction de texte PDF
- `@prisma/client` - ORM base de données

---

## 🐛 Dépannage

### "Erreur lors de la génération"
- Vérifiez que `CLAUDE_API_KEY` est configuré dans `.env.local`
- Vérifiez que l'API key est valide sur console.anthropic.com
- Vérifiez que le document contient du texte extrait

### "generatedNotes is not defined"
- Assurez-vous d'avoir exécuté `npx prisma db push`
- Redémarrez le serveur de développement

### Le bouton "Visualiser" n'ouvre rien
- Vérifiez que le `noteId` est correct
- Vérifiez que l'utilisateur a les permissions sur le document
- Vérifiez les bloqueurs de popups du navigateur

---

## 📈 Prochaines Étapes Possibles

1. **Ajouter d'autres types de génération**:
   - Quiz interactifs
   - Résumés
   - Flashcards
   - Mind maps

2. **Améliorer le visualiseur**:
   - Viewer PDF intégré dans l'application
   - Annotations
   - Surlignage

3. **Optimisations**:
   - Mise en cache des notes générées
   - Régénération partielle
   - Versions multiples de notes

4. **Partage**:
   - Partager les notes générées
   - Export en PDF, Word, etc.

---

## 💡 Exemples de Prompts

### Prompt pour des Notes Universitaires

```json
{
  "systemPrompt": "Tu es un professeur universitaire expert qui crée des notes de cours détaillées pour ses étudiants.",
  "userPromptTemplate": "Crée des notes de cours universitaires à partir de ce contenu:\n\n{content}\n\nInclus: définitions, théories, exemples, et exercices de réflexion."
}
```

### Prompt pour des Notes de Réunion

```json
{
  "systemPrompt": "Tu es un assistant qui prend des notes de réunion professionnelles.",
  "userPromptTemplate": "Extrait les points clés de cette réunion:\n\n{content}\n\nFormate en: décisions, actions à entreprendre, et suivis nécessaires."
}
```

---

## ✨ Résumé

Les boutons **Visualiser** et **Générer** transforment l'expérience utilisateur en permettant:
- Une vérification rapide du contenu (Visualiser)
- Une génération automatique de notes structurées (Générer)
- Une sauvegarde persistante des notes générées
- Une configuration flexible des prompts via JSON

Le système est extensible, maintenable et offre une excellente expérience utilisateur! 🚀

