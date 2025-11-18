# Workflow Update - Visualiser et Générer

## 🎉 Changements Majeurs

Le workflow d'upload a été complètement repensé pour être plus intuitif et direct.

---

## 🔄 Ancien Workflow (Avant)

```
1. Sélectionner un fichier
2. Cliquer sur "Upload"
3. Attendre l'upload
4. Voir les boutons "Visualiser" et "Générer"
```

---

## ✨ Nouveau Workflow (Maintenant)

### Pour les Documents (PDF, Word, PowerPoint)

```
1. Sélectionner un fichier
2. Choisir directement:
   - "Visualiser" : Enregistre le PDF pour consultation
   - "Générer" : Enregistre le PDF ET génère des notes IA
3. C'est tout!
```

**Boutons disponibles:**
- **👁️ Visualiser** : Store le PDF dans la base de données uniquement
- **✨ Générer** : Store le PDF + Génère des notes structurées avec Claude AI

### Pour YouTube

```
1. Coller l'URL YouTube
2. Cliquer sur "Importer et Générer des notes"
3. Le système importe la transcription ET génère les notes automatiquement
```

**Note:** Pas de bouton "Visualiser" pour YouTube car c'est du texte brut, pas un PDF.

---

## 📋 Visualisation des Notes

### Quand on clique sur une note dans la liste:

#### Si la note a du markdown généré (badge "Notes IA"):
```
┌─────────────────────────────────────────────┐
│ ← [Retour]  Titre de la note             │
│   ✨ Notes générées par l'IA               │
│   [Voir le PDF] [Télécharger] [Supprimer]  │
├─────────────────────────────────────────────┤
│                                             │
│  # Markdown rendu magnifiquement           │
│  ## Avec titres, listes, code, etc.        │
│  ...                                        │
│                                             │
└─────────────────────────────────────────────┘
```

**Nouveau**: Bouton **"Voir le PDF"** qui ouvre un modal avec le PDF original!

#### Si la note n'a PAS de markdown généré:
```
┌─────────────────────────────────────────────┐
│ ← [Retour]  Titre de la note             │
│   [Télécharger] [Supprimer]                │
├─────────────────────────────────────────────┤
│                                             │
│         [Visualiseur PDF iframe]            │
│                                             │
└─────────────────────────────────────────────┘
```

---

## 🎨 Indicateurs Visuels

### Dans la liste des notes:

**Note avec IA:**
```
📄 Mon cours de mathématiques  ✨ Notes IA
   fichier.pdf • 2.5 MB • il y a 10 minutes
```

**Note sans IA:**
```
📄 Document de référence
   document.pdf • 1.2 MB • il y a 2 heures
```

Le badge "✨ Notes IA" indique clairement quelles notes ont été traitées par l'IA.

---

## 📁 Fichiers Créés/Modifiés

### Nouveaux Fichiers

1. **`src/components/pdf-viewer-modal.tsx`**
   - Modal pour visualiser le PDF
   - S'ouvre par-dessus le contenu markdown
   - Utilise un iframe pour afficher le PDF

2. **`src/components/markdown-note-viewer.tsx`**
   - Composant pour rendre le markdown
   - Support pour:
     - Titres et sous-titres
     - Listes (ordonnées et non-ordonnées)
     - Tables (avec remark-gfm)
     - Code blocks avec coloration syntaxique
     - Citations
     - Images
     - Liens

3. **`src/app/api/spaces/[spaceId]/notes/[noteId]/details/route.ts`**
   - Nouveau endpoint API
   - Retourne les détails de la note (incluant generatedNotes)
   - Ne retourne pas le PDF binaire (trop lourd)

### Fichiers Modifiés

1. **`src/components/file-upload-form.tsx`**
   - Suppression du bouton "Upload"
   - Ajout direct des boutons "Visualiser" et "Générer"
   - `uploadFile()` devient une fonction interne
   - `handleVisualize()` : enregistre sans génération
   - `handleGenerate()` : enregistre + génère

2. **`src/components/youtube-upload-form.tsx`**
   - Changé de formulaire à interface simple
   - Un seul bouton "Importer et Générer des notes"
   - Fait l'import ET la génération en une seule action

3. **`src/app/(dashboard)/dashboard/[spaceId]/page.tsx`**
   - Ajout du champ `generatedNotes` au type `Note`
   - Import des nouveaux composants
   - Logique conditionnelle pour afficher:
     - Markdown + bouton PDF (si notes générées)
     - PDF directement (si pas de notes)
   - Badge "✨ Notes IA" dans la liste

4. **`prisma/schema.prisma`**
   - Ajout du champ `generatedNotes String? @db.Text`
   - Migration appliquée ✅

5. **`src/lib/claude.ts`**
   - Fonction `loadPrompts()` pour lire depuis JSON
   - Utilisation des prompts du fichier de configuration

6. **`src/app/api/ai/generate-notes/route.ts`**
   - Sauvegarde des notes générées dans la DB

7. **`src/config/prompts.json`**
   - Configuration centralisée des prompts
   - Structure extensible

8. **`package.json`**
   - Ajout de `react-markdown`
   - Ajout de `remark-gfm` (GitHub Flavored Markdown)
   - Ajout de `react-syntax-highlighter`
   - Ajout de `@types/react-syntax-highlighter`
   - Correction de la version `@anthropic-ai/sdk` (0.27.3)

---

## 🚀 Avantages du Nouveau Workflow

### Pour l'Utilisateur

1. ✅ **Plus rapide** : Un clic au lieu de deux
2. ✅ **Plus clair** : Les options sont évidentes
3. ✅ **Plus flexible** : Peut choisir PDF seul OU PDF + IA
4. ✅ **Meilleure visualisation** : Markdown bien rendu avec option de voir le PDF

### Pour le Développement

1. ✅ **Code plus simple** : Moins d'états à gérer
2. ✅ **Meilleure architecture** : Séparation claire des concerns
3. ✅ **Plus maintenable** : Logique claire et directe
4. ✅ **Extensible** : Facile d'ajouter d'autres options

---

## 🎯 Cas d'Usage

### Cas 1: Étudiant veut juste sauvegarder un PDF
```
1. Upload le PDF
2. Clique "Visualiser"
3. Le PDF est enregistré, consultable plus tard
```

### Cas 2: Étudiant veut des notes structurées
```
1. Upload le PDF
2. Clique "Générer"
3. Attend ~10-30s
4. Voit les notes markdown magnifiquement formatées
5. Peut cliquer "Voir le PDF" pour référence
```

### Cas 3: Étudiant avec vidéo YouTube
```
1. Colle l'URL YouTube
2. Clique "Importer et Générer"
3. Système importe la transcription
4. Système génère automatiquement les notes
5. Voit les notes markdown
```

---

## 💡 Fonctionnalités Techniques

### Modal PDF

```tsx
<PdfViewerModal
  noteId="clx123..."
  spaceId="cly456..."
  noteTitle="Mon cours"
/>
```

- Ouvre le PDF dans un modal full-screen
- Utilise un iframe pour afficher `/api/spaces/{spaceId}/notes/{noteId}`
- Fermeture avec ESC ou clic extérieur

### Rendu Markdown

```tsx
<MarkdownNoteViewer content={note.generatedNotes} />
```

- Support complet de Markdown
- GitHub Flavored Markdown (tables, task lists)
- Coloration syntaxique pour les code blocks
- Style adaptatif (light/dark mode)

---

## 🔒 Sécurité

Toutes les opérations vérifient:
- ✅ Authentification utilisateur
- ✅ Permissions sur le space
- ✅ Propriété ou partage de la note
- ✅ Rôles (pour suppression)

---

## 📊 Performance

### Temps de Génération

- **PDF seul (Visualiser)** : ~2-5 secondes
- **PDF + Notes IA (Générer)** : ~10-30 secondes
  - Upload + conversion : ~2-5s
  - Génération Claude : ~8-25s

### Optimisations

- Texte PDF limité à 50,000 caractères (~12,500 tokens)
- Prompts optimisés pour rapidité
- Température à 0.5 pour balance qualité/vitesse

---

## 🐛 Points d'Attention

### Upload

- Max 10MB par fichier
- Formats : PDF, DOCX, PPTX, DOC, PPT
- Conversion automatique en PDF

### Génération

- Nécessite `CLAUDE_API_KEY` configuré
- Coût par génération : ~0.01-0.05$ (selon longueur)
- Limite de texte pour éviter coûts excessifs

### YouTube

- Nécessite sous-titres disponibles
- Nécessite `YOUTUBE_TRANSCRIPT_API_KEY`
- Certaines vidéos peuvent ne pas fonctionner

---

## ✨ Résumé

Le nouveau workflow est:
- **Plus simple** : Moins de clics
- **Plus direct** : Choix clair dès le début
- **Plus complet** : Visualisation markdown + accès PDF
- **Mieux indiqué** : Badges pour notes IA

Les utilisateurs peuvent maintenant:
1. Enregistrer des PDFs rapidement ("Visualiser")
2. Générer des notes IA automatiquement ("Générer")
3. Voir le markdown ET le PDF original
4. Identifier facilement les notes avec IA (badge)

C'est une amélioration significative de l'expérience utilisateur! 🎉

