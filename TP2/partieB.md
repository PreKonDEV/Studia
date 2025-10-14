

# Étape B - Yoan Desjardins & Louis Dupuy

## Nom équipe & membres

Le nom de notre équipe est Studia, ce nom représente le but réel de l’application d’utiliser un AI permettant d’étudier.

**Membres de l’équipe :** 

- Yoan Desjardins
- Louis Dupuy
- Alexis Potvin
- Nathan Lambert

---

## Contraintes et autonomie

- Nous allons dépendre énormément sur l’API de OpenAI pour utiliser le AI. En effet, la grande majorité de nos applications utilise cette API. Donc, si on a un problème avec notre utilisation de token à cette API ou une panne. La majorité des fonctionnalités ne fonctionnent pas.
- Dans un contexte scolaire où la plupart travaillent, nous aurons parfois de la difficulté à bien gérer notre temps.


---
## Rôles et responsabilités

|                                  |                                                                                                                                                                                                                                                                                              |                              |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| Développeur                      | - Ils s’assurent du développement des fonctionnalités à livrer pour chaque sprint.                                                                                                                                                                                                           | Tous les membres de l’équipe |
| Coordonnateur                    | - Il répartit les tâches aux membres de l’équipe à chaque sprint<br>    <br>- Il s’assure de la progression de tout les tâches et que tous tâches non complétées soit terminé avant d’en commencer une nouvelle.<br>    <br>- Il s’occupe de la communication entre les différentes équipes. | Yoan Desjardins              |
| Assurance qualité                | - Il gère les tests et s’assure qu’ils soient tous réussis.<br>    <br>- Il valide que les standards de programmations soient respectés.<br>    <br>- Il valide le résultat de tous les cas d’utilisation demandés par le PO.                                                                | Nathan Lambert               |
| Gestionnaire de la configuration | - Il s’assure de l’intégrité des artefacts déployés dans l’environnement de production.<br>    <br>- Il s’occupe des différentes configuration de l’environnement de production.                                                                                                             | Louis Dupuy                  |
| Point de contact technique       | - Il s’occupe des problèmes techniques reliés à l’utilisation de l’API.<br>    <br>- Il fait aussi partie de la communication avec les autres équipes lorsqu’un échange d’informations techniques est nécessaire.                                                                            | Alexis Potvin                |
| Product owner                    | - Il participe à la priorité des fonctionnalités selon ce qui est le plus important. (Poker planning)<br>    <br>- Il fournit les données nécessaires pour le développement.<br>    <br>- Il évalue et détermine à chaque itération si le résultat répond à ses attentes.                    | Alexis Potvin                |

---

## Normes de fonctionnement

### Processus de développement et justification

![img Processus](diagramme.png)

1. L’équipe doit rencontrer l’organisateur de projet afin de se faire une idée sur les étapes de développement de la fonctionnalité.

2. Tous les membres de l’équipe se divisent le travail afin de développer la fonctionnalité.

3. Tout changement au dépôt doit passer par une Merge Request qui doit être approuvée par minimum 1 autre membre.

4. Des tests unitaires et fonctionnels sur le pipeline en intégration continue devront être complétés afin de passer à la prochaine étape.

5. On fait des séances de présentation de l’avancement de la fonctionnalité afin de s’assurer que le développement va toujours dans la bonne direction.

6. Si la démonstration et toutes les autres étapes précédentes sont valides, on déploie la fonctionnalité sur l’environnement de production.

---
### Outils utilisés

**Développement**

- Visual Studio Code : production du code.

**Dépôt du code source**

- GitLab

**Documentation**

- Swagger UI : visualiser les appels API.
- README (dans le dépôt GitLab).
- Trello : suivi des tâches (en cours, terminées, à faire).
- 
**Livrables**

- Google Docs : rédaction et remise des rapports (format PDF).
- Google Sheets : liste des activités et gestion du temps.
- (0,4 pt) c) La logistique de coordination de l'équipe. 

---
### Logistique et coordination

- **Discord** pour la communication textuelle et les réunions.
- Un **canal** Discord est déjà créé pour l’équipe.
- **Réunion hebdomadaire** chaque mercredi.
- Utilisation de ce temps pour poser des questions et faire un compte rendu des progrès.
---
### Modes décisionnels    

- Toutes les décisions importantes qui auront un impact sur le travail des autres membres de l’équipe doivent être prise sur Discord en vidéoconférence. 
- Toutes les décisions mineures ou questions seront faites sur Discord en format textuel.
- Pour chaque décision prise, tous les membres de l’équipe doivent donner leur avis. S’ils sont en désaccord, il faut que l’équipe arrive à une solution par consensus où tout le monde sera en accord.
- Si le consensus entre les membres d’équipe n’arrive à aucun résultat. Le PO sera appelé à prendre la décision après avoir entendu le point de vue de tous les membres de l’équipe. 

---
### Comportements attendus

- **Une communication claire et fréquente:** réponse dans le clavardage de l’équipe toujours en moins de 24 heures ponctualité aux réunions.
- **Professionnalisme :** effort sincère, respect des échéances et bienveillance entre membres de l’équipe.
- **Participation active et équitable:** signaler ses disponibilités, bonne division du travail.
- **Autonomie:** si on a terminé nos tâches on propose d’aider ou d’en prendre de nouvelles et à l’inverse on est transparent sur les blocages qui surviennent.
- **Respect des processus établis:** Discord pour la communications, merge request et révisions avant de fusionner des branches

---
#### Comportements non tolérés

- **Insultes / intimidation** : aucune forme de violence verbale ou physique ne sera tolérée.

- **Paresse** : tous les membres doivent contribuer équitablement; absence ou manque volontaire d’effort non tolérés.

- **Modifications majeures non autorisées** : toute modification importante du code d’un autre membre sans accord préalable est interdite.
	- Une communication doit être faite avant toute modification de ce type.


---

## Résolution de conflits

- Si un membre de l’équipe ne livre pas sa partie sans communiquer et donner de justifications, le reste de l’équipe doit se rencontrer se diviser la partie manquante ainsi que prendre des notes sur les comportements observés pour la phase de rétrospective.

- Si un membre contribue moins à un sprint qu’un autre, il devra forcément se rattraper et prendre plus de tâches le sprint suivant afin d'être équitable avec les autres membres de l’équipe. S' il refuse de prendre plus de tâches, sa note devra être diminuée de façon à compenser pour son manque dans la division des tâches.

- Dans le cas extrême où un membre de l’équipe manque de respect à un autre membre, on doit forcément essayer un médiation et de régler la situation immédiatement. C’est le seul avertissement que ce membre aura droit sinon il sera retiré de l’équipe s' il réitère son comportement.