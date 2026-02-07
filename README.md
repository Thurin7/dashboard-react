# Dashboard Direction (Prototype)

Prototype React dashboard pour la **Vue Direction** (CEO / COMEX).

Installation:

```powershell
cd docker-stacks/dashboard-react
npm install
npm run dev
```

Le projet charge `public/data.json` si présent, sinon utilise des données d'exemple.

Remarques:
- Composants inclus: KPI cards, line chart CA (12 mois vs N-1), top 5 catégories, carte simplifiée.
- Pour une carte géographique détaillée, remplacer `GeoMap` par une implémentation basée sur `react-simple-maps` ou `leaflet` et fournir les coordonnées / TopoJSON.
