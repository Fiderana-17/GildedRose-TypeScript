# Journal IA — Gilded Rose TypeScript

Historique concis et factuel des missions réalisées sur le dépôt
`GildedRose-TypeScript`. Les commandes et résultats indiqués sont ceux
réellement exécutés.

## Mission 1 — Initialisation du dépôt (commit `d297139`)

- Copie des **17 fichiers suivis** du dossier `TypeScript/` du Kata de
  référence vers un dépôt autonome, sans modification du code métier.
- Exclusions : `.git`, `node_modules`, fichiers `.js` / `.js.map` compilés,
  `coverage/`, `.nyc_output/`, `package-lock.json` et `Journal-IA.md` du dépôt
  de référence.
- Intégrité vérifiée : comparaison SHA-256 des 17 fichiers, aucune divergence.
- `npm install --no-audit --no-fund` : installation terminée, dépendances
  résolues avec Node `v24.17.0` et npm `11.13.0`. `package-lock.json` est
  généré localement mais reste ignoré par le `.gitignore` d'origine.
- Commit : `d297139 chore: initialize TypeScript Gilded Rose project`.

### Limites techniques constatées dès l'initialisation

- `npx tsc --noEmit` échoue (code 2) uniquement à cause de fichiers de
  déclaration tiers dans `node_modules` (`@jridgewell/trace-mapping`,
  conflits globaux `@types/mocha` / `@types/jest`, `type-fest`, `vite`).
- `npx tsc --noEmit --skipLibCheck` réussit (code 0) : le code du projet est
  correctement typé.
- Décision validée : **ne pas ajouter `skipLibCheck`** au `tsconfig.json` et
  conserver la configuration d'origine.
- Le test Jest du starter `test/jest/gilded-rose.spec.ts` échoue volontairement
  (`Expected: "fixme"`, `Received: "foo"`). Il n'a pas été modifié.
- `git diff --cached --check` signale du whitespace préexistant dans
  `README.md` et `test/jest/approvals.spec.ts`. Décision validée : ne pas les
  corriger pour préserver les fichiers du starter.

## Mission 2 — Tests de caractérisation

### Objectif

Décrire le comportement réel de l'implémentation TypeScript actuelle avant
toute refactorisation, sans modifier le test du starter.

### Fichiers créés

- `test/jest/gilded-rose.characterization.spec.ts` : 23 tests.
  - 5 cas article normal ;
  - 4 cas Aged Brie ;
  - 3 cas Sulfuras ;
  - 10 cas Backstage passes ;
  - 1 test d'inventaire multiple.
- Aucun fichier de production modifié.
- Le test starter `gilded-rose.spec.ts` reste intact et échoue toujours
  volontairement.

### Décisions techniques

- Tests pilotés par tables (`it.each`) avec descriptions explicites, pour
  éviter la duplication et garder chaque cas lisible.
- Deux helpers privés au fichier : `updateItem()` et `expectItemState()`.
- Les seuils des Backstage passes sont vérifiés avec le `sellIn` **avant**
  décrémentation (`11` → +1, `10` → +2, `6` → +2, `5` → +3).
- Aucun snapshot ApprovalTests n'a été créé.

### Résultat réel

```text
npx jest test/jest/gilded-rose.characterization.spec.ts --coverage=false
```

Résultat : `Test Suites: 1 passed`, `Tests: 23 passed, 23 total`,
`Snapshots: 0 total`.

```text
npx tsc --noEmit --skipLibCheck
```

Résultat : code de sortie 0.

## Mission 3 — Tests Conjured

### Objectif

Exprimer le comportement attendu des articles Conjured, séparément des tests
de caractérisation, avant implémentation.

### Fichier créé

- `test/jest/conjured-item.spec.ts` : 6 tests.
  - 5 cas de dégradation (avant expiration, dernier jour, après expiration,
    planchers à 0 avant et après expiration) ;
  - 1 test de reconnaissance du préfixe `Conjured`.

### Résultat réel avant implémentation

```text
npx jest test/jest/conjured-item.spec.ts --coverage=false
```

Résultat : `Tests: 4 failed, 2 passed, 6 total`.
Les 2 succès sont les cas de plancher à 0, déjà satisfaits par le code actuel.
Les 4 échecs sont attendus : Conjured est encore traité comme un article
normal.

## Mission 4 — Implémentation des articles Conjured

### Approche retenue

- Détection du préfixe avec `name.indexOf('Conjured') === 0`, compatible avec
  la cible ES5 du `tsconfig.json` (pas de `String.prototype.startsWith`).
- Perte de qualité : `2` si `sellIn > 0`, sinon `4`.
- Plancher à 0 via `Math.max(0, ...)`.
- `sellIn` diminué de 1, puis passage à l'article suivant.
- L'API publique (`Item`, constructeur et `updateQuality`) est préservée ;
  `Item` n'a pas été modifié.

### Fichier modifié

- `app/gilded-rose.ts` : ajout d'une branche Conjured minimale en tête de
  boucle, sans toucher au reste de la logique historique.

### Résultat réel

```text
npx jest test/jest/conjured-item.spec.ts test/jest/gilded-rose.characterization.spec.ts --coverage=false
```

Résultat : `Test Suites: 2 passed`, `Tests: 29 passed, 29 total`,
`Snapshots: 0 total`.

```text
npx tsc --noEmit --skipLibCheck
```

Résultat : code de sortie 0.

## Mission 5 — Refactorisation Clean Code

### Objectif

Rendre `app/gilded-rose.ts` lisible et maintenable sans changer le
comportement, l'API publique ni la classe `Item`.

### Structure retenue

- Constantes nommées pour les articles, le préfixe Conjured et les bornes
  `MIN_QUALITY` / `MAX_QUALITY`.
- `updateQuality()` se limite au parcours de l'inventaire et à la délégation.
- `updateItem()` aiguille explicitement par type d'article avec retours
  anticipés (Conjured, Sulfuras, Aged Brie, Backstage passes, article normal).
- Une méthode dédiée par règle : `updateNormalItem()`, `updateAgedBrie()`,
  `updateBackstagePass()`, `updateConjuredItem()`.
- Helpers `increaseQuality()` et `decreaseQuality()` pour centraliser les
  bornes 0 et 50.
- Prédicats `isAgedBrie()`, `isSulfuras()`, `isBackstagePass()`,
  `isConjured()` pour supprimer les chaînes magiques répétées.
- Aucun fichier de test, de configuration ou la classe `Item` n'a été modifié.

### Comportements préservés

- Article normal : -1 avant expiration, -2 après, plancher à 0.
- Aged Brie : +1 avant expiration, +2 après, plafond à 50.
- Sulfuras : aucune mutation.
- Backstage passes : +1 / +2 / +3 selon les seuils, remise à 0 après le
  concert, plafond à 50.
- Conjured : -2 avant expiration, -4 après, plancher à 0.
- Les seuils Backstage sont toujours évalués avant le décrément de `sellIn`.

### Simplifications volontairement rejetées

- Centraliser `sellIn -= 1` : aurait obligé à scinder chaque règle en deux
  phases et masqué l'ordre métier.
- Fusionner article normal et Aged Brie : règles opposées, paramétrage moins
  lisible.
- Multiplier les constantes de seuils (11, 6, 2, 4) : elles restent explicites
  dans leur contexte.
- Ajouter des couches Service / Repository : aucune nécessité démontrée.

### Résultat réel

```text
npx jest test/jest/conjured-item.spec.ts test/jest/gilded-rose.characterization.spec.ts --coverage=false
```

Résultat : `Test Suites: 2 passed`, `Tests: 29 passed, 29 total`,
`Snapshots: 0 total`.

```text
npx tsc --noEmit --skipLibCheck
```

Résultat : code de sortie 0.

## Mission 6 — Documentation et vérification finale

- Création de ce journal.
- Vérification finale exécutée après la refactorisation :
  - 29 tests métier (23 caractérisation + 6 Conjured) passent ;
  - `npx tsc --noEmit --skipLibCheck` retourne 0 ;
  - `npx tsc --noEmit` échoue toujours uniquement sur les déclarations tierces,
    conformément à la limite documentée en Mission 1 ;
  - le test starter `fixme` n'est pas exécuté dans la vérification ciblée et
    reste un échec préexistant volontaire ;
  - aucun snapshot d'approbation n'a été créé ni approuvé ;
  - aucun artefact (`coverage/`, `.nyc_output/`, JS compilé) n'est versionné.

### Ce qui n'a pas été fait, volontairement

- Aucun snapshot ApprovalTests approuvé.
- Aucun test existant supprimé ou modifié pour obtenir une suite verte.
- Aucun `push` effectué.
- Aucune modification du dépôt PHP.
- Aucune modification de `tsconfig.json`, `package.json` ou du `.gitignore`.

## Historique Git prévu

| Mission | Message de commit |
|---|---|
| 1 | `chore: initialize TypeScript Gilded Rose project` (fait : `d297139`) |
| 2 | `test: add characterization tests for Gilded Rose` |
| 3 | `test: add Conjured item tests` |
| 4 | `feat: implement Conjured item degradation` |
| 5 | `refactor: clarify Gilded Rose item update rules` |
| 6 | `docs: add AI mission journal` |
