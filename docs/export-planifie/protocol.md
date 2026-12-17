# Export planifié · Protocole avant correction

Les choix du simulateur définissent la règle. En heure locale du navigateur, prendre la première occurrence strictement future à l’heure choisie. Quotidien du lundi au vendredi sans calendrier de jours fériés, hebdomadaire le lundi, mensuel le premier même le week-end. Un envoi simulé à la demande ne change pas la planification. Suspendre retire l’échéance et reprendre la recalcule. Aucun service réel ni envoi de courriel.

Les 22 lignes de cases.json indiquent fréquence, instant local et date attendue à 08:00. Comparer la version e63f9b0, la règle minimale qui propose aujourd’hui ou demain à la même heure sans lire la fréquence, puis le candidat. Une date proposée à tort compte pour une erreur. Distinguer une abstention. Contrôler aussi les cinq horaires proposés et les changements d’heure à Paris, à New York et en UTC.

Dans le navigateur, tester à 390 et 1440 px, avec une date fixée avant 08:00 un lundi qui est le premier du mois. Vérifier la saisie erronée et sa correction, la création, la pause, la reprise un vendredi après l’heure, l’envoi manuel simulé, l’annulation de la suppression puis sa confirmation. Tester aussi le passage au lundi pour un quotidien et le premier du mois à venir pour un mensuel. Contrôler les exemples initiaux, le français et l’anglais. Aucune sortie réseau requise.

Ce sont des cas de régression issus du contrat affiché. Aucune conclusion sur la qualité indépendante, la sélection de composants ou le coût d’une IA.
