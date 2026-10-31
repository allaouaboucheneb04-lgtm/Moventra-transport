# Moventra — corrections et vérifications du 29 octobre 2026

Cette version corrige les défauts identifiés dans l’archive fournie. Elle n’a pas été publiée et aucune donnée de production n’a été modifiée. Elle ne constitue pas une garantie d’absence absolue de bugs : les services externes ont été remplacés par des simulations pendant les tests.

## Corrections réalisées

- **Calendrier** : initialisation Firebase réparée (imports `auth` et `db` inexistants), contrôle du rôle administrateur, synchronisation atomique de la planification entre mission et soumission liée, suppression des événements en double pour une soumission déjà transformée en mission.
- **Employés** : remplacement de l’ancienne page de nettoyage par la gestion de l’équipe, création et copie des invitations, activation/désactivation des accès. Restauration du formulaire de profil employé.
- **Invitations** : création du profil et consommation de l’invitation dans un même lot Firestore ; possibilité de reprendre avec le même compte et mot de passe si l’inscription Auth avait réussi mais pas l’enregistrement du profil ; messages de chargement en erreur ; codes d’invitation longs.
- **Missions** : acceptation d’une soumission et création d’une mission dans une transaction ; réutilisation de l’identifiant de mission existant ; assignation et réassignation des missions déjà créées dans Dispatch ; liens depuis le calendrier et les soumissions ; conservation de l’inventaire lors d’une assignation directe.
- **Espace employé** : module de notifications rétabli, début/fin d’une tâche avec retour d’erreur et blocage temporaire du bouton ; chargement protégé ; historique filtré sans nécessiter la requête composée précédente ; profil désactivé refusé.
- **Formulaire public** : protection contre le double clic, conservation de la vraie valeur spéciale `serverTimestamp()` de Firebase, traitement des erreurs secondaires séparé de l’enregistrement, délai maximal d’attente des notifications, confirmation maintenue si le stockage de session est bloqué. Les erreurs sont affichées comme du texte.
- **Devis** : quantités nulles conservées, montants arrondis au cent, validation des lignes, sauvegardes concurrentes regroupées, paramètres fiscaux de l’entreprise correctement repris, devis lié retrouvé même avec uniquement `devisId` dans l’URL. Le PDF utilise les dernières modifications enregistrées. Ouvrir le partage ne marque plus automatiquement un devis comme envoyé ; utiliser la confirmation d’envoi prévue dans l’interface.
- **Factures** : une quantité de zéro ne devient plus un ; arrondi des taxes et des lignes ; validations et messages d’erreur ; sauvegardes concurrentes regroupées. L’aperçu, le PDF et le partage préservent le statut existant d’une facture payée ou envoyée. Les liens `factureId` du calendrier sont reconnus. Dates initiales calculées pour le Québec.
- **Notifications** : fonctions exportées rétablies, suppression d’un double gestionnaire employé, absence de l’API Notification gérée, rejet d’initialisation traité, association de l’abonnement au compte connecté. La fonction serveur cible les abonnements des administrateurs actifs au lieu de tous les abonnés publics.
- **Configuration serveur** : `firebase.json` pointe désormais vers `functions/index.js`, qui existe ; règles Firestore et Storage déclarées ; lien de notification vers le domaine actuel.
- **Accès Firestore** : règles unifiées dans `firestore.rules` et `FIRESTORE_RULES.txt`. Un employé peut modifier ses champs de profil autorisés et l’état/les notes de ses propres tâches, sans modifier son rôle ni la facturation. Les invitations publiques ne sont pas énumérables. Les champs des soumissions publiques sont limités aux données du formulaire.
- **Autres corrections** : déconnexion du menu réparée, suppression de signature persistée, ancienne confirmation de soumission non réutilisée pour un autre numéro, service EmailJS manquant géré dans Promotions, cadence des envois espacée, formulaires employés adaptés au mobile, versions des scripts et styles actualisées.

## Vérifications

Les résultats bruts sont dans `verification/` et les tests dans `tests/`.

- Analyse de syntaxe de 53 scripts JavaScript, y compris les scripts intégrés aux pages.
- Vérification de 303 références locales, des imports nommés locaux, des identifiants HTML en double et des fichiers de configuration JSON : aucun échec.
- Démarrage des 29 pages dans un DOM de test, avec données vides puis données remplies : aucun échec détecté ; 28 assertions fonctionnelles au total.
- Parcours testés : compteurs d’inventaire, soumission en échec puis nouvelle tentative, conservation du timestamp Firebase, calcul et sauvegarde d’une quantité zéro, création d’une mission depuis une soumission, assignation d’une mission existante, démarrage d’une tâche employé et rendu du calendrier.
- Exécution des pages dans Chromium, aux largeurs mobile 390 px et ordinateur 1280 px, avec services Firebase simulés et ressources externes contrôlées. Les résultats précisent les erreurs et débordements éventuels.
- Téléchargement effectif d’un PDF de devis et d’un PDF de facture dans Chromium avec html2pdf.js 0.10.2. Ces essais ne valident pas tous les contenus possibles, les documents très longs ni les comportements de partage propres à iOS.

## Ce qui exige encore une validation réelle

1. Déploiement et compilation des règles dans Firebase ; leurs scénarios d’accès n’ont pas été exécutés contre l’émulateur Firestore ou le projet réel.
2. Connexion administrateur/employé avec les vrais comptes, invitation réelle et droits d’accès après déploiement.
3. Réception effective des courriels EmailJS, exécution du webhook Make, autorisations de domaines et quotas de ces services.
4. Secret OneSignal, abonnement d’un administrateur, réception des notifications sur un téléphone réel, notamment une PWA Safari sur iPhone.
5. Disponibilité réelle des CDN, images externes, tuiles et géocodage cartographiques. Les tests de panne vérifient notamment que l’absence de la carte ne bloque pas les listes Dispatch.
6. Vérification avec les données historiques réelles. Les anciens doublons ne sont pas supprimés automatiquement.

Les anciennes pages publiques de nettoyage (bureaux, commerces, etc.) et les anciens fichiers de compatibilité ont été conservés. Ils ne constituent pas une nouvelle offre de services Moventra. Les anciens README présents dans l’archive sont historiques ; utiliser en priorité `MISE-EN-SERVICE.md` pour cette version.
