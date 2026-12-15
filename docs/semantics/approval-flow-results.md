# Contrat opérationnel · éligibilité à une approbation

**Décision (15/12/2026).** Préserver la nature séquentielle du circuit et s'abstenir plutôt que proposer une action dont les préconditions ne sont pas établies. Protocole et 30 cas figés avant le code par le commit [85857d1](https://github.com/Blueprint-Master/blueprint-modular/commit/85857d1aadcd0a8a44c797229b38191e1113c787). Aucune annotation n'est marquée curée, aucune pondération de sélection n'est modifiée. Les changements sont limités à ce contrat et à sa documentation dérivée.

## Mesure

Les callbacks du composant React historique de d218733 et du candidat ont été effectivement invoqués par un clic sur chaque bouton d'approbation dans jsdom ; le baseline simple conserve le même adressage du premier pending, avec interdiction en cas de rejet. Les 30 entrées synthétiques préenregistrées comprennent huit décisions attendues et 22 abstentions. La mesure porte sur l'ID envoyé, non sur la mise à jour d'une base ni les permissions. Node 24.24.0, React / ReactDOM 18.3.1, esbuild 0.21.5, jsdom 25.0.1. La simulation a révélé des avertissements React de clés dupliquées et quatre exceptions sur l'ancien composant ; ces exceptions ne sont pas comptées comme abstentions.

| Variante | Cas exacts /30 | Décisions utiles /8 | Propositions indues /22 | Exceptions /30 |
| --- | ---: | ---: | ---: | ---: |
| Ancien, clic réel | 10 | 8 | 16 | 4 |
| Simple / ablation | 17 | 8 | 12 | 1 |
| Contrat, clic réel | 30 | 8 | 0 | 0 |

Rejeu du contrat et du composant sur les 30 entrées, puis transition d'une étape active à la suivante sans changer la référence du tableau, puis rejet en amont : les actions identifiées sont one, two, puis aucune. L'ancien `useMemo` pouvait conserver le premier id si le tableau était muté. Un brouillon est attaché à la séquence active et disparaît si cette séquence change. Un composant sans callback n'expose aucun bouton de décision. En exploration après le protocole, une mutation de l’approbateur avant un nouveau rendu a montré le besoin de revérifier la cible au clic ; les deux boutons visibles devenus périmés n’envoient aucun effet. Le rejeu du corpus figé est identique après ce contrôle. Les 33 cas de gate ont été rejoués dans un banc isolé à l'aide de React, Testing Library et jsdom ; le gate global du dépôt n'a pas été exécuté localement (espace limité), CI à contrôler. TypeScript strict ciblé sur le composant, le contrat et i18n réussi.

### Effet documentaire

La régénération du seul contrat `bpm.approvalFlow` a été confrontée aux 18 requêtes publiques existantes (10 positives et 8 négatives) : aucun premier choix ni rang attendu n'a changé dans les trois variantes de l'ancien essai. Les faux positifs restent à six sur huit, sans amélioration annoncée du classement ni de l'utilisation par une IA. Le texte du contrat est lié à une décision réellement exécutée ; ne pas en déduire une permission. La dérive préexistante `DataExplorer` a été signalée au lot de convergence et ne constitue pas un changement de ce contrat.

### Limites et compatibilité

- Une liste d'étapes successives non ambiguë n'établit pas l'identité de l'utilisateur, la possession d'un rôle, la fraîcheur d'une décision, un droit de dispense, ni un effet serveur. Les services hôtes doivent toujours contrôler autorisation, version, idempotence, concurrence et persistance. Le clic est une demande et non une preuve d'exécution. En l'absence de callback, aucun effet.
- Un workflow parallèle qui collecte les décisions malgré un rejet ne doit pas être interprété comme ce circuit séquentiel ; il exige une autre politique. Le comportement historique après rejet change : revoir les consommateurs concernés avant diffusion. Aucune nouvelle prop, dépendance ou mise à niveau de version.
- Cas synthétiques, non issus de traces privées ou d'une qualification indépendante d'un modèle. La réussite sur le corpus fixé prouve la conformité au petit contrat, pas sa généralisation à toutes les politiques métier. Ne pas étendre aux autres composants sans bénéfice mesuré.

## Reproduction

Depuis le dépôt avec le commit d218733 accessible et les dépendances verrouillées de la racine et Core installées :

```sh
node scripts/semantics/approval-flow-compare.cjs > approval-flow-report.json
npm --prefix packages/core exec -- vitest run gate/approval-flow-contract.test.tsx
node scripts/semantics/search.mjs
```

La première commande récupère le fichier historique et vérifie son SHA Git avant de compiler les deux composants. Les exceptions et avertissements de l'ancien rendu sont attendus. Pour un checkout sans ce commit, passer le fichier historique comme argument ; il est également vérifié par SHA. Le JSON compare les callbacks réellement invoqués et détaille les cas. La seconde commande cible le gate de non-régression. Les preuves locales ne valent pas construction complète, publication, ni essai sur appareil.
