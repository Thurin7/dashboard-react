# 📡 Système Temps Réel - Dashboard Commandes

Ce système permet d'ajouter et de visualiser des données temps réel cohérentes dans votre dashboard, particulièrement dans le Dashboard 2 (Performance Commerciale).

## 🚀 Démarrage Rapide

### Option 1: Générer des données une fois
```bash
npm run generate:data           # Génère 5 commandes
npm run generate:data:many      # Génère 20 commandes
```

### Option 2: Mode Temps Réel (Batch)
```bash
npm run generate:data:realtime   # Génère 1 nouvelle commande tous les 5 secondes
```

### Option 3: Mode Temps Réel avec WebSocket (Recommandé)
```bash
# Terminal 1 - Serveur React
npm run dev

# Terminal 2 - Serveur WebSocket
npm run ws:server

# Terminal 3 (optionnel) - Générateur en continu
npm run generate:data:realtime
```

### Option 4: Lancer tout ensemble
```bash
npm run dev:full   # Lance Vite + WebSocket Server
```

## 📋 Comment ça marche?

### 1. **Générateur de Données** (`scripts/realtime-data-generator.js`)
- Crée des commandes cohérentes basées sur vos données existantes
- Utilise les clients, régions, produits et statuts réels
- Met à jour automatiquement les KPIs
- Ajoute les données au `public/data.json`

**Utilisation:**
```javascript
node scripts/realtime-data-generator.js once 5       // 5 commandes une fois
node scripts/realtime-data-generator.js realtime 3000 // 1 commande tous les 3s
```

### 2. **Serveur WebSocket** (`scripts/websocket-server.js`)
- Serveur sur `ws://localhost:3001`
- Envoie les nouvelles commandes aux clients React en temps réel
- Broadcast des mises à jour KPI
- Support multi-client avec reconnexion automatique

**Types de messages:**
```json
{
  "type": "initial",
  "data": { /* full data object */ }
}

{
  "type": "new_commande",
  "commande": { /* new order */ }
}

{
  "type": "kpi_update",
  "kpis": { /* updated KPIs */ }
}
```

### 3. **Hook React** (`src/hooks/useRealtimeData.js`)
- Se connecte automatiquement au serveur WebSocket
- Gère la reconnexion en cas de déconnexion
- Fournit les données et le statut de connexion
- Permet de tracer les nouvelles commandes

**Utilisation:**
```jsx
import { useRealtimeData } from '../hooks/useRealtimeData'

const { 
  data,           // Données complètes mises à jour
  isConnected,    // true si connecté
  newCommandes,   // Array des nouvelles commandes
  connectionError // Message d'erreur si applicable
} = useRealtimeData('ws://localhost:3001')
```

### 4. **Composant Notifications** (`src/components/RealtimeNotifications.jsx`)
- Affiche les nouvelles commandes en temps réel (coin supérieur droit)
- Montre le statut de connexion
- Animation d'entrée fluide
- Disparaît après 10 secondes

## 🎯 Utilisation dans Dashboard 2

Le Dashboard 2 a été amélioré avec:

1. **Bouton Temps Réel** (coin supérieur droit du header)
   - Click pour activer/désactiver
   - 🟢 Vert = ON (connecté)
   - ⚪ Gris = OFF

2. **Zone de Notifications** (coin supérieur droit de l'écran)
   - Affiche chaque nouvelle commande
   - Montant et région visibles
   - Statut de connexion visible

3. **Données qui se mettent à jour automatiquement**
   - Quand une nouvelle commande arrive
   - Les graphiques se rafraîchissent
   - Les KPIs se recalculent

## 📊 Structure des Données Générées

Chaque commande générée contient:
```javascript
{
  commande_id: "CMD-1707050400000-123",
  client_id: 1,
  client_nom: "Acme Corp",
  date: "2026-02-04",
  statut: "Livrée", // Livrée, Retournée, Annulée, En cours, En attente
  montant_ht: 2599.47,
  montant_ttc: 3119.36,
  region: "Île-de-France",
  articles: [
    {
      produit_id: 1,
      nom_produit: "Laptop Pro",
      quantite: 2,
      prix_unitaire: 1299,
      montant: 2598
    }
  ]
}
```

## 🔄 Workflow Recommandé

### Pour développement/test:
```bash
# Terminal 1
npm run dev

# Terminal 2
npm run ws:server

# Terminal 3 - Générer quelques commandes
npm run generate:data:many
```

### Pour tester en continu:
```bash
# Terminal 1
npm run dev

# Terminal 2
npm run ws:server

# Terminal 3 - Génération automatique
npm run generate:data:realtime
```

## 🛠️ Commandes Disponibles

| Commande | Description |
|----------|-------------|
| `npm run generate:data` | Génère 5 commandes une fois |
| `npm run generate:data:many` | Génère 20 commandes une fois |
| `npm run generate:data:realtime` | Génère 1 commande toutes les 5s |
| `npm run ws:server` | Lance le serveur WebSocket |
| `npm run dev:full` | Lance Vite + WebSocket (experimental) |
| `npm run dev` | Lance juste Vite |

## 🐛 Troubleshooting

### "Port 3001 already in use"
```bash
# Trouver le processus
netstat -ano | findstr :3001

# Ou utiliser un autre port
npm run ws:server 3002
```

### WebSocket ne se connecte pas
1. Vérifier que le serveur WebSocket tourne sur le port 3001
2. Vérifier la console du navigateur pour les erreurs
3. Vérifier le pare-feu

### Les données ne s'ajoutent pas
1. Vérifier que `public/data.json` existe
2. Vérifier que le script a accès en écriture
3. Vérifier les logs du terminal

## 📝 Exemples d'Utilisation

### Générer et afficher immédiatement
```bash
npm run generate:data:many  # Génère 20 commandes
# Puis cliquez sur "Temps réel ON" dans le dashboard
```

### Simulation d'une journée de vente
```bash
npm run ws:server            # Terminal 1
npm run generate:data:realtime  # Terminal 2
# Le dashboard reçoit les données en direct avec animations
```

### Batch loading
```bash
for i in {1..10}; do
  npm run generate:data
  sleep 2
done
```

## 🔐 Notes de Sécurité

- Le serveur WebSocket n'a pas d'authentification (dev only)
- Les données sont stockées localement en JSON (pas de BD)
- Pour production, ajouter authentification et persistance

## 📚 Fichiers Importants

```
scripts/
  ├── realtime-data-generator.js    # Générateur de données
  └── websocket-server.js           # Serveur WebSocket

src/
  ├── hooks/
  │   └── useRealtimeData.js        # Hook WebSocket
  ├── components/
  │   ├── Dashboard2Commercial.jsx  # Dashboard amélioré
  │   └── RealtimeNotifications.jsx # Composant notifications
  └── styles.css                     # Styles notifications

public/
  └── data.json                      # Données persistantes
```

## 🎨 Customisation

### Modifier la fréquence d'envoi
Dans `scripts/websocket-server.js`, ligne ~85:
```javascript
startRealtimeBroadcast(5000);  // 5000ms = 5 secondes
```

### Modifier les clients/régions
Dans `scripts/realtime-data-generator.js`, lignes ~15-20:
```javascript
const CLIENTS = [
  // Ajouter vos clients
];
```

### Modifier le style des notifications
Dans `src/styles.css`, section `.realtime-notifications`

---

**Questions?** Vérifiez les logs du navigateur et du terminal!
