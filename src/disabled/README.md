# Écrans désactivés

Ces écrans correspondent aux modules désactivés côté backend (`nj-backend/routes/disabled/`) :
demandes de prix, commandes fournisseurs, analyse des flux, attributs, tags, permissions
individuelles, ancien tableau de bord.

Rien ici n'est compilé ni servi : le dossier est exclu de `tsconfig.json` et d'ESLint, et il
est hors de `src/app`. Pour réactiver un module, remettre ses fichiers à la même place sous
`src/app/(protected)` et `src/modules`, rétablir son entrée dans `src/config/navigation.ts`,
puis réactiver ses routes côté backend.
