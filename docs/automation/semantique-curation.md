# Couche sémantique — surface de curation

> Chaque fiche décrit un usage, ses limites et les associations proposées.
> Une fiche complète reste une proposition jusqu’à sa validation humaine.
> Après arbitrage, corriger la fiche dans `lib/semantics/bpm-semantics.json`,
> retirer la question résolue et passer le statut à `curated` si la fiche est validée.
> Régénérer avec `npm run generate:llms && npm run generate:components && npm run generate:mcp-registry && npm run generate:component-examples`
> puis exécuter `python3 scripts/validate-semantics.py --strict --write-ledger --write-curation`.
>
> Frames Ω = tranches de l'AppSpec (`packages/core/src/schema/app-spec.ts`),
> câblage typé dans `lib/semantics/types.ts` (FRAME_SOURCE).

## Questions ouvertes (needs-curation)

- **bpm.avatar** — Ω n'a pas de frame « acteur » : avatar (et orgChart) sont rattachés à entity par défaut. Faut-il introduire un frame acteur/identité dans le seed Ω, ou les rattacher à permission (Role) ?
- **bpm.timeline** — timeline (et activityFeed) : simple affichage d'événements ou indicateur de charge/fréquence (compte d'événements par période) ? Trancher si un bloc indicateur doit être porté et avec quelle temporalité.
- **bpm.activityFeed** — activityFeed (et timeline) : simple affichage d'événements ou indicateur d'activité (fréquence/volume par période) ? Trancher si un bloc indicateur doit être porté.
- **bpm.orgChart** — Ω n'a pas de frame « acteur » : orgChart (et avatar) sont rattachés à entity par défaut. Faut-il introduire un frame acteur/identité dans le seed Ω, ou les rattacher à permission (Role) ?
- **bpm.plotlyChart** — plotlyChart est LE graphique des apps générées mais son sens dépend de la trace : faut-il décliner la sémantique par usage (sous-types tendance/distribution/jauge) plutôt qu'un indicatorType multiple avec direction/temporalité contextuelles ?
- **bpm.barcode** — Identification & traçabilité (barcode/qrCode/nfcBadge) : Ω n'a pas de frame identification. Rattachement proposé à connector (pont physique↔numérique) — valider, ou rattacher à entity (identifiant), ou créer un frame dédié dans le seed Ω ?
- **bpm.qrCode** — Identification & traçabilité (barcode/qrCode/nfcBadge) : Ω n'a pas de frame identification. Rattachement proposé à connector — valider, ou rattacher à entity, ou créer un frame dédié ?
- **bpm.nfcBadge** — Identification & traçabilité (barcode/qrCode/nfcBadge) : Ω n'a pas de frame identification. Rattachement proposé à connector — valider, ou rattacher à entity, ou créer un frame dédié ?
- **bpm.diffViewer** — diffViewer : frame ai (revue de sorties IA, catégorie actuelle) ou entity (versionnage de données métier) ? Le rattachement détermine ses associations sémantiques.
- **bpm.gantt** — gantt : simple affichage d'un planning ou indicateur de respect d'échéance (retard/avance vs jalons) ? Si indicateur, porter un bloc indicator (statut/progression, temporality série) et trancher le frame — workflow vs un frame 'planning' aujourd'hui absent de Ω.

## Backlog de curation — 0 composants sans sémantique

_Couverture complète._

## Valeurs proposées par composant (sémantique présente)

| Composant | Rôle | Frame Ω | Type d'indicateur | Direction | Temporalité | Relations d'indicateurs | Statut |
|---|---|---|---|---|---|---|---|
| bpm.metric | indicateur | kpi | scalaire-kpi, monetaire, compte, taux | contextuel | instantane | derive-de → bpm.lineChart; contraste-avec → bpm.progress | proposed |
| bpm.table | affichage | entity | — | — | — | — | proposed |
| bpm.title | affichage | section | — | — | — | — | proposed |
| bpm.title1 | affichage | section | — | — | — | — | proposed |
| bpm.title2 | affichage | section | — | — | — | — | proposed |
| bpm.title3 | affichage | section | — | — | — | — | proposed |
| bpm.text | affichage | section | — | — | — | — | proposed |
| bpm.caption | affichage | section | — | — | — | — | proposed |
| bpm.badge | indicateur | workflow | statut | neutre | instantane | compose-dans → bpm.statusTracker; contraste-avec → bpm.statusBox | proposed |
| bpm.progress | indicateur | kpi | progression, taux | borne-cible | cumule | derive-de → bpm.metric; contraste-avec → bpm.statusTracker | proposed |
| bpm.skeleton | feedback | section | — | — | — | — | proposed |
| bpm.jsonViewer | affichage | entity | — | — | — | — | proposed |
| bpm.avatar | affichage | entity | — | — | — | — | **needs-curation** |
| bpm.panel | feedback | section | — | — | — | — | proposed |
| bpm.tabs | conteneur | section | — | — | — | — | proposed |
| bpm.expander | conteneur | section | — | — | — | — | proposed |
| bpm.accordion | conteneur | section | — | — | — | — | proposed |
| bpm.card | conteneur | section | — | — | — | — | proposed |
| bpm.highlightBox | conteneur | section | — | — | — | — | proposed |
| bpm.divider | affichage | section | — | — | — | — | proposed |
| bpm.grid | conteneur | section | — | — | — | — | proposed |
| bpm.column | conteneur | section | — | — | — | — | proposed |
| bpm.emptyState | feedback | entity | — | — | — | — | proposed |
| bpm.container | conteneur | section | — | — | — | — | proposed |
| bpm.empty | feedback | entity | — | — | — | — | proposed |
| bpm.popover | conteneur | section | — | — | — | — | proposed |
| bpm.button | action | event | — | — | — | — | proposed |
| bpm.theme | action | meta | — | — | — | — | proposed |
| bpm.selectbox | saisie | entity | — | — | — | — | proposed |
| bpm.numberInput | saisie | entity | — | — | — | — | proposed |
| bpm.input | saisie | entity | — | — | — | — | proposed |
| bpm.textarea | saisie | entity | — | — | — | — | proposed |
| bpm.checkbox | saisie | entity | — | — | — | — | proposed |
| bpm.radioGroup | saisie | entity | — | — | — | — | proposed |
| bpm.slider | saisie | entity | — | — | — | — | proposed |
| bpm.dateInput | saisie | entity | — | — | — | — | proposed |
| bpm.dateRangePicker | saisie | entity | — | — | — | — | proposed |
| bpm.timeInput | saisie | entity | — | — | — | — | proposed |
| bpm.rating | saisie | entity | — | — | — | — | proposed |
| bpm.fileUploader | saisie | entity | — | — | — | — | proposed |
| bpm.colorPicker | saisie | meta | — | — | — | — | proposed |
| bpm.chip | affichage | entity | — | — | — | — | proposed |
| bpm.message | feedback | event | — | — | — | — | proposed |
| bpm.spinner | feedback | section | — | — | — | — | proposed |
| bpm.loadingBar | feedback | section | — | — | — | — | proposed |
| bpm.tooltip | feedback | section | — | — | — | — | proposed |
| bpm.statusBox | indicateur | workflow | statut | neutre | instantane | contraste-avec → bpm.badge | proposed |
| bpm.anomalyAlert | indicateur | kpi | scalaire-kpi, statut | contextuel | instantane | derive-de → bpm.metric | proposed |
| bpm.breadcrumb | navigation | section | — | — | — | — | proposed |
| bpm.stepper | navigation | workflow | — | — | — | — | proposed |
| bpm.audio | affichage | entity | — | — | — | — | proposed |
| bpm.video | affichage | entity | — | — | — | — | proposed |
| bpm.html | affichage | section | — | — | — | — | proposed |
| bpm.lineChart | indicateur | kpi | tendance | contextuel | serie | contraste-avec → bpm.barChart; contraste-avec → bpm.areaChart | proposed |
| bpm.barChart | indicateur | kpi | distribution, compte | contextuel | instantane | contraste-avec → bpm.lineChart | proposed |
| bpm.areaChart | indicateur | kpi | tendance | contextuel | cumule | derive-de → bpm.lineChart | proposed |
| bpm.scatterChart | indicateur | kpi | distribution | neutre | instantane | contraste-avec → bpm.lineChart | proposed |
| bpm.modal | conteneur | section | — | — | — | — | proposed |
| bpm.codeBlock | affichage | section | — | — | — | — | proposed |
| bpm.topNav | navigation | section | — | — | — | — | proposed |
| bpm.fab | action | event | — | — | — | — | proposed |
| bpm.treeview | affichage | entity | — | — | — | — | proposed |
| bpm.timeline | affichage | event | — | — | — | — | **needs-curation** |
| bpm.flowDiagram | affichage | workflow | — | — | — | — | proposed |
| bpm.statusTracker | indicateur | workflow | progression, statut | borne-cible | instantane | derive-de → bpm.badge; contraste-avec → bpm.progress | proposed |
| bpm.activityFeed | affichage | event | — | — | — | — | **needs-curation** |
| bpm.liveGauge | indicateur | kpi | scalaire-kpi, ratio | borne-cible | instantane | contraste-avec → bpm.liveChart | proposed |
| bpm.approvalFlow | composite | workflow | — | — | — | — | proposed |
| bpm.orgChart | affichage | entity | — | — | — | — | **needs-curation** |
| bpm.masterDetail | conteneur | entity | — | — | — | — | proposed |
| bpm.wizardForm | saisie | entity | — | — | — | — | proposed |
| bpm.commandPalette | navigation | section | — | — | — | — | proposed |
| bpm.image | affichage | entity | — | — | — | — | proposed |
| bpm.pdfViewer | affichage | entity | — | — | — | — | proposed |
| bpm.autocomplete | saisie | entity | — | — | — | — | proposed |
| bpm.plotlyChart | indicateur | kpi | tendance, distribution, ratio | contextuel | contextuel | contraste-avec → bpm.metric | **needs-curation** |
| bpm.map | affichage | entity | — | — | — | — | proposed |
| bpm.altairChart | indicateur | kpi | tendance, distribution | contextuel | contextuel | — | proposed |
| bpm.barcode | affichage | connector | — | — | — | — | **needs-curation** |
| bpm.qrCode | affichage | connector | — | — | — | — | **needs-curation** |
| bpm.nfcBadge | affichage | connector | — | — | — | — | **needs-curation** |
| bpm.drawer | conteneur | section | — | — | — | — | proposed |
| bpm.pagination | navigation | entity | — | — | — | — | proposed |
| bpm.filterPanel | saisie | section | — | — | — | — | proposed |
| bpm.confirmModal | feedback | rule | — | — | — | — | proposed |
| bpm.toast | feedback | event | — | — | — | — | proposed |
| bpm.pageLayout | conteneur | section | — | — | — | — | proposed |
| bpm.scrollContainer | conteneur | section | — | — | — | — | proposed |
| bpm.labelValue | affichage | entity | — | — | — | — | proposed |
| bpm.spinnerDot | feedback | section | — | — | — | — | proposed |
| bpm.titleBpm | affichage | section | — | — | — | — | proposed |
| bpm.markdown | affichage | section | — | — | — | — | proposed |
| bpm.codeEditor | saisie | entity | — | — | — | — | proposed |
| bpm.crud | composite | entity | — | — | — | — | proposed |
| bpm.gps | saisie | entity | — | — | — | — | proposed |
| bpm.jsonEditor | saisie | entity | — | — | — | — | proposed |
| bpm.notificationCenter | affichage | event | — | — | — | — | proposed |
| bpm.filePreview | affichage | entity | — | — | — | — | proposed |
| bpm.dataExplorer | composite | entity | — | — | — | — | proposed |
| bpm.chatInterface | composite | ai | — | — | — | — | proposed |
| bpm.promptInput | saisie | ai | — | — | — | — | proposed |
| bpm.streamingText | affichage | ai | — | — | — | — | proposed |
| bpm.diffViewer | affichage | ai | — | — | — | — | **needs-curation** |
| bpm.modelSelector | saisie | ai | — | — | — | — | proposed |
| bpm.addressInput | saisie | entity | — | — | — | — | proposed |
| bpm.aiQueryBar | saisie | ai | — | — | — | — | proposed |
| bpm.aircraftMarker | affichage | entity | — | — | — | — | proposed |
| bpm.airportBoard | composite | entity | — | — | — | — | proposed |
| bpm.alarmPanel | composite | event | — | — | — | — | proposed |
| bpm.assistantPanel | composite | ai | — | — | — | — | proposed |
| bpm.breadcrumbs | navigation | section | — | — | — | — | proposed |
| bpm.cartographicMap | composite | entity | — | — | — | — | proposed |
| bpm.celestialBody | affichage | entity | — | — | — | — | proposed |
| bpm.celestialScene | composite | entity | — | — | — | — | proposed |
| bpm.changelog | affichage | event | — | — | — | — | proposed |
| bpm.chat | composite | ai | — | — | — | — | proposed |
| bpm.checklist | composite | workflow | — | — | — | — | proposed |
| bpm.commentThread | composite | event | — | — | — | — | proposed |
| bpm.comparison | indicateur | kpi | distribution, scalaire-kpi | contextuel | instantane | contraste-avec → bpm.metric | proposed |
| bpm.conflictResolver | composite | workflow | — | — | — | — | proposed |
| bpm.contextMenu | action | section | — | — | — | — | proposed |
| bpm.copyField | action | entity | — | — | — | — | proposed |
| bpm.creationMenu | action | workflow | — | — | — | — | proposed |
| bpm.decisionTree | composite | rule | — | — | — | — | proposed |
| bpm.drillDown | navigation | section | — | — | — | — | proposed |
| bpm.emailComposer | composite | connector | — | — | — | — | proposed |
| bpm.errorSummary | feedback | workflow | — | — | — | — | proposed |
| bpm.exportButton | action | entity | — | — | — | — | proposed |
| bpm.flightInstruments | affichage | entity | — | — | — | — | proposed |
| bpm.flightMap | composite | entity | — | — | — | — | proposed |
| bpm.flightProfile | affichage | entity | — | — | — | — | proposed |
| bpm.fontSpecimen | affichage | meta | — | — | — | — | proposed |
| bpm.free | conteneur | section | — | — | — | — | proposed |
| bpm.funnelChart | indicateur | kpi | taux, compte | hausse=bon | instantane | contraste-avec → bpm.statusTracker | proposed |
| bpm.galaxyView | composite | entity | — | — | — | — | proposed |
| bpm.gantt | affichage | workflow | — | — | — | — | **needs-curation** |
| bpm.geofence | saisie | entity | — | — | — | — | proposed |
| bpm.groupedList | conteneur | entity | — | — | — | — | proposed |
| bpm.heatmap | indicateur | kpi | distribution, compte | contextuel | instantane | contraste-avec → bpm.barChart | proposed |
| bpm.inlineEdit | saisie | entity | — | — | — | — | proposed |
| bpm.invoiceTemplate | affichage | entity | — | — | — | — | proposed |
| bpm.liveChart | indicateur | kpi | tendance | contextuel | serie | contraste-avec → bpm.lineChart | proposed |
| bpm.locationField | saisie | entity | — | — | — | — | proposed |
| bpm.machineStatus | indicateur | connector | statut | contextuel | instantane | — | proposed |
| bpm.mapLayerControl | action | entity | — | — | — | — | proposed |
| bpm.mapLegend | affichage | entity | — | — | — | — | proposed |
| bpm.mapView | affichage | entity | — | — | — | — | proposed |
| bpm.metricRow | conteneur | section | — | — | — | — | proposed |
| bpm.moonPhase | affichage | entity | — | — | — | — | proposed |
| bpm.offlineIndicator | feedback | connector | — | — | — | — | proposed |
| bpm.orbitalSystem | composite | entity | — | — | — | — | proposed |
| bpm.page | conteneur | section | — | — | — | — | proposed |
| bpm.passwordField | saisie | entity | — | — | — | — | proposed |
| bpm.pivotTable | indicateur | kpi | distribution, compte | contextuel | instantane | contraste-avec → bpm.barChart | proposed |
| bpm.plcConnector | saisie | connector | — | — | — | — | proposed |
| bpm.predictiveChart | indicateur | ai | tendance | contextuel | serie | contraste-avec → bpm.lineChart | proposed |
| bpm.printLayout | conteneur | section | — | — | — | — | proposed |
| bpm.progressRing | indicateur | kpi | progression, ratio | borne-cible | instantane | contraste-avec → bpm.progress | proposed |
| bpm.quantityStepper | saisie | entity | — | — | — | — | proposed |
| bpm.radarChart | indicateur | kpi | distribution | contextuel | instantane | contraste-avec → bpm.barChart | proposed |
| bpm.relationGraph | affichage | entity | — | — | — | — | proposed |
| bpm.reportPage | composite | section | — | — | — | — | proposed |
| bpm.reviewCard | composite | workflow | — | — | — | — | proposed |
| bpm.richTextEditor | saisie | entity | — | — | — | — | proposed |
| bpm.routePlanner | composite | entity | — | — | — | — | proposed |
| bpm.scheduler | composite | event | — | — | — | — | proposed |
| bpm.searchField | saisie | entity | — | — | — | — | proposed |
| bpm.seatMap | saisie | entity | — | — | — | — | proposed |
| bpm.segmentedControl | saisie | rule | — | — | — | — | proposed |
| bpm.sensorGrid | indicateur | connector | statut, scalaire-kpi | contextuel | instantane | — | proposed |
| bpm.signaturePad | saisie | entity | — | — | — | — | proposed |
| bpm.skyMap | affichage | entity | — | — | — | — | proposed |
| bpm.solarSystem | composite | entity | — | — | — | — | proposed |
| bpm.sparkline | indicateur | kpi | tendance | contextuel | serie | contraste-avec → bpm.lineChart | proposed |
| bpm.splitView | conteneur | section | — | — | — | — | proposed |
| bpm.stateMachine | composite | workflow | — | — | — | — | proposed |
| bpm.suggestionCard | composite | ai | — | — | — | — | proposed |
| bpm.swatchPicker | saisie | entity | — | — | — | — | proposed |
| bpm.syncStatus | feedback | connector | — | — | — | — | proposed |
| bpm.tagEditor | saisie | entity | — | — | — | — | proposed |
| bpm.title4 | affichage | section | — | — | — | — | proposed |
| bpm.toggle | saisie | entity | — | — | — | — | proposed |
| bpm.tour | navigation | section | — | — | — | — | proposed |
| bpm.transition | conteneur | section | — | — | — | — | proposed |
| bpm.treemap | indicateur | kpi | distribution | contextuel | contextuel | contraste-avec → bpm.barChart | proposed |
| bpm.undoNotice | feedback | event | — | — | — | — | proposed |
| bpm.waterfall | indicateur | kpi | monetaire, scalaire-kpi | contextuel | cumule | contraste-avec → bpm.barChart | proposed |
| bpm.worldClock | affichage | entity | — | — | — | — | proposed |

## Légende

- **Rôle** : indicateur, affichage, saisie, action, conteneur, navigation, feedback, composite.
- **Frame Ω** : kpi, entity, workflow, rule, event, section, ai, connector, permission, meta.
- **Direction `contextuel`** : la polarité dépend du KPI affiché, pas du composant (ex. metric via deltaType).
- **Relations** : compose-dans / derive-de / contraste-avec — relations de SENS entre indicateurs,
  distinctes de l'imbrication de composants (associated/parent du registre).
