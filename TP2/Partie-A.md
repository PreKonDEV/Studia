# Étape A — Alexis Potvin

## Mission

Révolutionner l'apprentissage étudiant en créant une plateforme intelligente et intuitive qui transforme automatiquement le contenu éducatif en **notes structurées**, **quiz interactifs** et **visualisations enrichissantes**, permettant ainsi aux étudiants de maximiser leur compréhension et leur rétention des connaissances tout en réduisant le temps consacré à l'organisation de leur matériel d'étude.

## Pourquoi cette équipe existe

* **Création initiale :** Répondre au besoin croissant des étudiants d'avoir des outils d'apprentissage intelligents et automatisés qui facilitent la gestion et la mémorisation de grandes quantités d'information.
* **Contribution unique :** Intégration complète de l'intelligence artificielle pour automatiser la création de contenu pédagogique (notes, quiz, résumés, diagrammes) à partir de sources variées (documents, vidéos YouTube, texte).
* **Contribution au succès :** Augmente l'efficacité d'apprentissage des étudiants de **40%** en moyenne et réduit le temps de préparation d'examens de **60%**.
* **Risque de perte :** Sans cette plateforme, les étudiants retournent à des méthodes d'étude fragmentées, inefficaces et gourmandes en temps, perdant ainsi un avantage compétitif crucial dans leur parcours académique.
* **Utilité client :** Offre une solution tout-en-un pour organiser, synthétiser et mémoriser le contenu académique avec des outils d'IA de pointe.
* **Client principal :** Étudiants universitaires et collégiaux francophones et anglophones au Québec et au Canada.
* **Clients secondaires :**

  * Institutions d'enseignement cherchant à intégrer des outils d'apprentissage assistés par IA
  * Professeurs souhaitant offrir des ressources complémentaires à leurs étudiants

---

## Objectifs

### Objectif 1 : Adoption Utilisateur

* **S :** Atteindre **500 utilisateurs actifs mensuels** sur la plateforme *Studia*
* **M :** Nombre d'utilisateurs uniques ayant créé **au moins 3 notes ou quiz par mois**
* **A :** Campagne de marketing ciblée auprès des étudiants universitaires et intégration avec les communautés étudiantes
* **R :** Basé sur le taux de croissance actuel et la demande observée
* **T :** D'ici le **15 décembre 2025** (fin de la session)

### Objectif 2 : Performance Technique

* **S :** Réduire le **temps de génération de notes par IA à < 10 s** pour **80%** des requêtes
* **M :** Temps moyen mesuré via les logs d'API pour les endpoints de génération
* **A :** Optimisation des prompts IA, mise en cache des résultats, amélioration de l'infrastructure
* **R :** Actuellement à ~**15–20 s**, réduction de **50%** atteignable
* **T :** Amélioration continue avec cible finale au **1er décembre 2025**

### Objectif 3 : Qualité du Contenu

* **S :** Obtenir un **taux de satisfaction ≥ 85%** sur la qualité des notes et quiz générés
* **M :** Sondage post-utilisation et système de notation intégré (**1–5 étoiles**)
* **A :** Amélioration des algorithmes de génération et intégration de feedback utilisateur
* **R :** Taux actuel estimé à **70–75%** basé sur les retours initiaux
* **T :** Évaluation mensuelle avec cible finale au **10 décembre 2025**

---

## Périmètre du produit

### ✅ Ce qui **EST** inclus

**Fonctionnalités de génération de contenu :**

* Génération de **notes structurées** à partir de documents (PDF, PowerPoint)
* Génération de **quiz adaptatifs** avec rétroaction intelligente
* **Transcription et synthèse** de vidéos YouTube
* **Résumés** de textes avec points clés
* **Génération de diagrammes** et visualisations (*Mermaid*, diagrammes UML)

**Gestion de contenu :**

* Organisation par **espaces de travail (Spaces)**
* **Recherche sémantique** dans les notes
* **Système de crédits** pour limiter l'utilisation de l'IA

**Interface utilisateur :**

* Interface **responsive** (mobile, tablette, desktop)
* **Mode sombre/clair**
* **Support multilingue** (français/anglais)

**Administration :**

* **Gestion des utilisateurs et rôles**
* **Système d'authentification** (`Clerk`)
* **Tableau de bord administrateur**

### ❌ Ce qui **N'EST PAS** inclus

* Intégration avec des **LMS** externes (Moodle, Blackboard)
* Application **mobile native** (iOS/Android)
* **Collaboration en temps réel** (édition simultanée)
* **Export** vers d'autres formats que PDF
* Intégration avec **calendriers académiques** externes
* **Mentorat/tutorat en direct**
* **Reconnaissance vocale** pour prise de notes en temps réel
* **Marketplace** de notes partagées entre étudiants

> **Note :** La **qualité demeure non-négociable** — tous les livrables doivent respecter les standards (tests, revue de code, documentation).

---

## Leviers de projet

| Levier         | Flexibilité | Justification                                                                                                                                  |
| -------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Budget**     | **Rigide**  | Budget fixe de **28 800 $** alloué pour la session (**240 h-p × 120 $/h**). Aucun financement supplémentaire disponible.                       |
| **Échéancier** | **Moyen**   | Date de fin de session fixée au **15 décembre 2025**, possibilité de réajuster les jalons intermédiaires de **±1 semaine**.                    |
| **Portée**     | **Souple**  | Fonctionnalités priorisées et ajustées selon les retours et contraintes. Certaines avancées (ex. diagrammes complexes) peuvent être reportées. |

---

## Coûts basés sur l'effort (heures-personne)

| Phase du projet                 | Effort estimé (h-p) | Coût (120 $/h) |
| ------------------------------- | ------------------- | -------------- |
| Planification et analyse        | 30                  | 3 600 $        |
| Développement backend (API, IA) | 80                  | 9 600 $        |
| Développement frontend          | 60                  | 7 200 $        |
| Intégration et tests            | 40                  | 4 800 $        |
| Documentation                   | 15                  | 1 800 $        |
| Déploiement et maintenance      | 15                  | 1 800 $        |
| **TOTAL**                       | **240**             | **28 800 $**   |

**Hypothèses :**

* Équipe de **3–4 développeurs** sur **12–14 semaines**
* **120 $/h**
* Aucun **coût d'infrastructure** externe (services cloud gratuits/étudiants)
* Aucun **coût de licence** (outils open-source)

**Répartition temporelle :**

* **Semaines 1–2 :** Planification (**20 h-p**)
* **Semaines 3–8 :** Développement principal (**140 h-p**)
* **Semaines 9–11 :** Tests et raffinement (**50 h-p**)
* **Semaines 12–14 :** Déploiement et documentation (**30 h-p**)

---

## Du point de vue du client

**Adoption et engagement :**

* Minimum **500** utilisateurs actifs mensuels à la fin de la session
* **Rétention 30 j : 60%**
* **Temps moyen d'utilisation ≥ 20 min** par session

**Satisfaction utilisateur :**

* **Note globale ≥ 4.2/5**
* **Satisfaction contenu généré ≥ 85%**
* **< 5%** de plaintes concernant des **bugs critiques**

**Performance technique :**

* **Uptime ≥ 99%**
* **Génération ≤ 10 s** (80% des cas)
* **Taux de succès IA ≥ 95%**

**Impact sur l'apprentissage :**

* **70%** : meilleure **organisation** d'étude
* **60%** : meilleure **compréhension** de la matière
* **50%** : **meilleures notes** aux examens

**Viabilité économique :**

* **Coût par MAU ≤ 60 $**
* Respect du **budget 28 800 $**
* Infra capable de supporter **2000+** utilisateurs avec investissements minimaux

---

## Contexte d'affaires

* **Positionnement marché :** Devenir la **#1 plateforme d'apprentissage IA** pour les étudiants francophones au Québec
* **Scalabilité :** Architecture prête pour une **croissance ×10 en 6 mois**
* **Réplicabilité :** Modèle applicable à d'autres domaines (apprentissage professionnel, formation continue)

---

## Gestion des risques

### Risque 1 — Performance insuffisante des API d’IA (OpenAI, Claude)

* **Probabilité :** Moyenne | **Impact :** Élevé
* **Description :** Temps de réponse > **90 s** → expérience dégradée.
* **Mitigation (M) :**

  * Mise en **cache** intelligente pour requêtes similaires
  * **Optimiser les prompts** pour réduire la longueur
  * **Indicateurs de progression** UI
  * **Benchmarks** de différents modèles IA (**GPT-5**, **Claude**, alternatives)
* **Contingence (C) :**

  * Migrer vers des modèles plus **légers/rapides** (*ex.* GPT-4 au lieu de GPT-5)
  * **File d'attente** avec notifications email
  * Option **“rapide” vs “qualité”** côté utilisateur

### Risque 2 — Dépassement du budget/effort

* **Probabilité :** Élevée | **Impact :** Élevé
* **Description :** Développement > **240 h-p** allouées.
* **Mitigation (M) :**

  * **Time tracking** rigoureux
  * **Re-estimation hebdomadaire**
  * Priorisation **MoSCoW** (Must/Should/Could/Won’t)
  * **Réutilisation** de composants/bibliothèques
* **Contingence (C) :**

  * **Réduction de portée** (supprimer “nice to have”)
  * **Phase 2** post-session pour avancées
  * **Dette technique** contrôlée sur non-critiques

### Risque 3 — Taux d’adoption insuffisant

* **Probabilité :** Moyenne | **Impact :** Moyen
* **Description :** < **200 MAU** en fin de session.
* **Mitigation (M) :**

  * **Campagne** de sensibilisation dès **Semaine 4**
  * **Crédits gratuits** généreux early adopters
  * **Tutoriels & vidéos** de démo
  * **Partenariats** associations étudiantes
  * **Feedback loop** rapide → itérations
* **Contingence (C) :**

  * **Démos en présentiel** sur campus
  * **Incitatifs** (tirages cartes cadeaux)
  * **Pivoter** vers autre segment (ex. secondaire)

### Risque 4 — Sécurité / confidentialité

* **Probabilité :** Faible | **Impact :** Critique
* **Description :** Fuite de données / vulnérabilités.
* **Mitigation (M) :**

  * Authentification via **Clerk**
  * **Chiffrement** en transit & au repos
  * **Revues de code** orientées sécurité
  * **RBAC** strict (rôles & permissions)
  * Bonnes pratiques **OWASP**
* **Contingence (C) :**

  * **Plan de réponse** aux incidents
  * **Notification** immédiate des utilisateurs
  * **Audit** d’urgence par expert sécurité
  * **Suspension** temporaire des fonctionnalités impactées

### Risque 5 — Défaillance de membres clés

* **Probabilité :** Faible | **Impact :** Élevé
* **Description :** Indisponibilité d’un développeur principal.
* **Mitigation (M) :**

  * **Documentation** continue (code & architecture)
  * **Pair programming** et partage de connaissances
  * **Code reviews** systématiques
  * **Git workflow** clair (branches, historique)
* **Contingence (C) :**

  * **Réassigner** les tâches critiques
  * **Renfort externe** temporaire si nécessaire
  * **Prioriser** l’essentiel et **reporter** le reste

