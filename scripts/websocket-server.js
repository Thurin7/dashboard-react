/**
 * Serveur WebSocket pour synchronisation temps réel
 * Envoie les nouvelles données au dashboard en temps réel
 */

const WebSocket = require('ws');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { generateNewCommande, generateBatchCommandes, updateKPIs } = require('./realtime-data-generator');

const PORT = 3001;
const dataPath = path.join(__dirname, '../public/data.json');

// Créer un serveur HTTP simple
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('WebSocket Server running on ws://localhost:3001');
});

// Créer le serveur WebSocket
const wss = new WebSocket.Server({ server });

let connectedClients = 0;

wss.on('connection', (ws) => {
  connectedClients++;
  console.log(`\n📡 Nouveau client connecté (Total: ${connectedClients})`);

  // Envoyer les données actuelles au client
  try {
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
    ws.send(
      JSON.stringify({
        type: 'initial',
        data: data,
        timestamp: new Date().toISOString(),
      })
    );
  } catch (err) {
    console.error('Erreur lecture data.json:', err);
  }

  ws.on('close', () => {
    connectedClients--;
    console.log(`\n❌ Client déconnecté (Total: ${connectedClients})`);
  });

  ws.on('error', (err) => {
    console.error('Erreur WebSocket:', err);
  });
});

/**
 * Envoie une nouvelle commande à tous les clients
 */
function broadcastNewCommande(commande) {
  if (wss.clients.size === 0) return;

  const message = JSON.stringify({
    type: 'new_commande',
    commande,
    timestamp: new Date().toISOString(),
  });

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });

  console.log(
    `📤 Broadcast commande ${commande.commande_id} à ${wss.clients.size} client(s)`
  );
}

/**
 * Envoie une mise à jour KPI à tous les clients
 */
function broadcastKPIUpdate(kpis) {
  if (wss.clients.size === 0) return;

  const message = JSON.stringify({
    type: 'kpi_update',
    kpis,
    timestamp: new Date().toISOString(),
  });

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });

  console.log(`📊 Broadcast KPI update à ${wss.clients.size} client(s)`);
}

/**
 * Mode de génération temps réel avec broadcast
 */
function startRealtimeBroadcast(intervalMs = 5000) {
  console.log(
    `\n🚀 Mode broadcast temps réel activé (${intervalMs / 1000}s)\n`
  );

  setInterval(() => {
    const newCommandes = generateBatchCommandes(1);
    const commande = newCommandes[0];

    // Ajouter à data.json
    try {
      const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
      if (!data.orders) data.orders = [];
      data.orders.unshift(commande);
      if (data.orders.length > 1000) {
        data.orders = data.orders.slice(0, 1000);
      }
      fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));

      // Envoyer aux clients
      broadcastNewCommande(commande);

      // Mettre à jour KPIs si livré
      if (commande.statut === 'Livrée') {
        updateKPIs(newCommandes);
        const currentYear = new Date().getFullYear().toString();
        const updatedKPIs = data.kpis_by_year[currentYear];
        broadcastKPIUpdate(updatedKPIs);
      }
    } catch (err) {
      console.error('Erreur:', err);
    }
  }, intervalMs);
}

// Démarrer le serveur
server.listen(PORT, () => {
  console.log('\n╔═══════════════════════════════════╗');
  console.log('║  🌐 WEBSOCKET SERVER DÉMARRÉ     ║');
  console.log('╚═══════════════════════════════════╝');
  console.log(`\n🔗 ws://localhost:${PORT}`);
  console.log('📦 En attente de connexions...\n');

  // Démarrer la génération automatique
  startRealtimeBroadcast(5000);
});

process.on('SIGINT', () => {
  console.log('\n\n🛑 Arrêt du serveur...');
  server.close();
  process.exit(0);
});
