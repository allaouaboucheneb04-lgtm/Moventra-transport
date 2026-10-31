# Mise en service de la version corrigée

Le site est statique : aucun outil de compilation n’est nécessaire pour servir ses pages HTML, CSS et JavaScript. `package.json` contient uniquement les dépendances de développement des tests.

## Fichiers du site

Publier les fichiers du projet dans le même hébergement que précédemment, en conservant le domaine `https://www.moventratransport.ca`, le CNAME et les deux workers OneSignal à la racine. Ne pas publier `node_modules`, les dossiers de tests, les rapports ou le code des fonctions serveur comme ressources publiques.

La configuration Firebase Hosting n’a pas été ajoutée : `firebase.json` sert ici aux règles et fonctions ; il ne migre pas le site de son hébergement existant. Une simple copie des pages HTML ne déploie pas les règles ni les fonctions Firebase.

## Firebase

Avec la CLI Firebase installée et le compte autorisé connecté, vérifier que `.firebaserc` cible le bon projet, puis :

```sh
npm --prefix functions install
firebase deploy --only firestore:rules,storage
```

Les règles à déployer sont `firestore.rules` et `storage.rules`. `FIRESTORE_RULES.txt` est une copie identique destinée à une installation manuelle. Vérifier dans un environnement de test qu’un employé peut modifier son profil et ses tâches mais pas les données d’un autre employé, les factures, les rôles ni les réglages administrateur.

Pour la notification serveur :

```sh
firebase functions:secrets:set ONESIGNAL_REST_API_KEY
firebase deploy --only functions:notifyNewQuote
```

La clé secrète doit rester dans Firebase, jamais dans le JavaScript public. Vérifier l’existence d’anciennes fonctions déclenchées sur la même collection pour éviter des notifications doublées ; ne supprimer aucune fonction sans confirmer son usage. Le dossier `firebase-functions-push` est historique et n’est plus la source configurée.

Ouvrir ensuite l’administration avec chaque administrateur concerné et activer les notifications. Le champ `users/{uid}.oneSignalId` doit être présent pour que ce compte reçoive les notifications serveur. Les profils administrateurs doivent déjà exister avec `role: "admin"` ; cette version ne crée pas d’administrateur public.

## Recette réelle avant exploitation

- Envoyer une demande de test et vérifier qu’elle apparaît une seule fois avec sa date de création, son inventaire et sa confirmation.
- Créer un devis, le modifier, télécharger le PDF et vérifier les coordonnées, montants et taxes.
- Accepter la soumission, assigner la mission, se connecter avec l’employé, commencer puis terminer la tâche et consulter son historique.
- Modifier la planification d’une mission dans le calendrier et vérifier la date de la soumission liée.
- Créer une facture depuis un devis, vérifier l’arrondi, télécharger le PDF et vérifier que le statut payé/envoyé reste inchangé.
- Préparer un partage sans considérer l’ouverture de Gmail comme la preuve de l’envoi effectif.
- Vérifier une invitation, la modification du profil, la déconnexion et la désactivation d’un employé.
- Vérifier la réception EmailJS, Make et OneSignal ainsi que le fonctionnement de la PWA sur le téléphone réel.

## Rejouer les tests locaux

Utiliser Node.js récent (tests exécutés avec Node.js 24) :

```sh
npm install
npm test
npx playwright install chromium
npm run test:browser
TEST_WIDTH=1280 npm run test:browser
```

Si Chromium est déjà disponible, définir `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` avec son chemin. Les tests navigateur interceptent les appels réseau : ils n’envoient ni messages ni écritures vers la production. Les PDF de test sont créés dans le dossier temporaire du système.
