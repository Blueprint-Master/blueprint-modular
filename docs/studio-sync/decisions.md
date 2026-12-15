# Simulation de synchronisation

La sélection était présente dans Studio, mais sans réglage. Le rendu forçait « Sur cet appareil ». Réutiliser les cinq valeurs de SyncStatusProps dans un sélecteur. Conserver la mention de simulation, le refus de toute propriété de rappel et le classement sampleOnly. Une sélection manuelle ne constitue jamais une preuve de synchronisation. Ne pas proposer une relance sans service.

Pour un ancien projet v2 sans champ, reprendre local en lecture sans réécriture du document. Pour une valeur explicite, exiger une chaîne de la liste sans correction silencieuse. Les anciens éditeurs stricts peuvent refuser un projet contenant le nouveau champ. Conserver l’original avant essai.

Le contrôle initial sur les quatre sorties refusait les vingt choix explicites et conservait les quatre plans sans champ. La nouvelle version accepte les vingt choix et les quatre valeurs par défaut, refuse les trente-deux entrées invalides et conserve la décision sample sans plan automatique. Le composant direct savait déjà rendre les cinq valeurs. Il reste préférable pour une intégration avec une source réelle.

Après construction, lancer `python scripts/verify-sync-sample.py` depuis la racine et les tests Node depuis Studio. Le navigateur a vérifié les cinq choix, l’absence de relance et la conservation de l’échec après rechargement à 390 et 1440 px. Cette vérification couvre l’état du projet local.
