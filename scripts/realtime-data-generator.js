/**
 * Générateur de données temps réel cohérentes - Connecté aux vrais CSV
 * Génère des commandes basées sur les vrais clients, produits et régions des CSV
 */

const fs = require('fs');
const path = require('path');

// Fonction pour parser les CSV
function parseCSV(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
  const header = lines[0].split(';');
  const rows = lines.slice(1).map(line => {
    const cols = line.split(';');
    const obj = {};
    header.forEach((h, i) => obj[h] = cols[i] === undefined ? '' : cols[i]);
    return obj;
  });
  return { header, rows };
}

// Charger les données des CSV
const workspace = path.resolve(__dirname, '..', '..');
const csvDir = path.join(workspace, 'csv_data');

console.log('📂 Chargement des données CSV...');
const produitsCsv = parseCSV(path.join(csvDir, 'data_produits.csv'));
const clientsCsv = parseCSV(path.join(csvDir, 'data_clients.csv'));
const commandesCsv = parseCSV(path.join(csvDir, 'data_commandes.csv'));
const lignesCsv = parseCSV(path.join(csvDir, 'data_lignes_commandes.csv'));

console.log(`✅ ${produitsCsv.rows.length} produits chargés`);
console.log(`✅ ${clientsCsv.rows.length} clients chargés`);
console.log(`✅ ${commandesCsv.rows.length} commandes chargées`);
console.log(`✅ ${lignesCsv.rows.length} lignes chargées\n`);

// Créer des maps pour accès rapide
const PRODUITS = produitsCsv.rows.map(r => ({
  id: r.produit_id,
  nom: r.nom_produit,
  categorie: r.categorie || 'Divers',
  prix: parseFloat(r.prix_unitaire?.replace(',', '.') || 0),
  stock: parseInt(r.stock_actuel || 0)
})).filter(p => p.prix > 0);

const CLIENTS = clientsCsv.rows.map(r => ({
  id: r.client_id,
  nom: r.nom_client,
  region: r.region || 'Île-de-France'
}));

const STATUTS = ['Livrée', 'Expédiée', 'En attente', 'En cours'];

// Extraire les régions uniques
const REGIONS = [...new Set(CLIENTS.map(c => c.region))].filter(r => r);

const dataPath = path.join(workspace, 'dashboard-react', 'public', 'data.json');

console.log('📊 Données chargées:');
console.log(`   • ${PRODUITS.length} produits uniques`);
console.log(`   • ${CLIENTS.length} clients uniques`);
console.log(`   • ${REGIONS.length} régions`);
console.log(`   • Statuts: ${STATUTS.join(', ')}\n`);

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomRecentDate() {
  const now = new Date();
  const daysAgo = randomBetween(0, 30);
  const date = new Date(now);
  date.setDate(date.getDate() - daysAgo);
  date.setHours(randomBetween(8, 20));
  date.setMinutes(randomBetween(0, 59));
  return date.toISOString().split('T')[0];
}

function generateCommandeId() {
  return 'CMD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
}

/**
 * Génère une nouvelle commande cohérente basée sur les vrais données
 */
function generateNewCommande() {
  const client = CLIENTS[Math.floor(Math.random() * CLIENTS.length)];
  const nbArticles = randomBetween(1, 4);
  const articles = [];
  let montantTotal = 0;

  for (let i = 0; i < nbArticles; i++) {
    const produit = PRODUITS[Math.floor(Math.random() * PRODUITS.length)];
    const quantite = randomBetween(1, 5);
    const montant = produit.prix * quantite;
    montantTotal += montant;
    articles.push({
      produit_id: produit.id,
      nom_produit: produit.nom,
      quantite,
      prix_unitaire: produit.prix,
      montant,
      categorie: produit.categorie
    });
  }

  return {
    commande_id: generateCommandeId(),
    client_id: client.id,
    client_nom: client.nom,
    date: getRandomRecentDate(),
    statut: STATUTS[Math.floor(Math.random() * STATUTS.length)],
    montant_ht: parseFloat(montantTotal.toFixed(2)),
    montant_ttc: parseFloat((montantTotal * 1.2).toFixed(2)),
    region: client.region,
    articles,
  };
}

/**
 * Génère plusieurs commandes cohérentes
 */
function generateBatchCommandes(count = 5) {
  const commandes = [];
  for (let i = 0; i < count; i++) {
    commandes.push(generateNewCommande());
  }
  return commandes;
}

/**
 * Ajoute les nouvelles commandes aux données existantes
 */
function addNewCommandes(newCommandes) {
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

  if (!data.orders) {
    data.orders = [];
  }

  data.orders = [...newCommandes, ...data.orders];

  // Limiter à 1000 dernières commandes
  if (data.orders.length > 1000) {
    data.orders = data.orders.slice(0, 1000);
  }

  // Mettre à jour les statistiques par région
  const currentYear = new Date().getFullYear().toString();
  if (!data.regions_by_year) data.regions_by_year = {};
  if (!data.regions_by_year[currentYear]) data.regions_by_year[currentYear] = [];

  const regionStats = {};
  data.orders.forEach(order => {
    if (order.date.startsWith(currentYear)) {
      regionStats[order.region] = (regionStats[order.region] || 0) + order.montant_ht;
    }
  });

  data.regions_by_year[currentYear] = Object.entries(regionStats).map(([region, value]) => ({
    region,
    value: parseFloat(value.toFixed(2))
  }));

  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
  return newCommandes;
}

/**
 * Met à jour les KPIs basés sur les nouvelles commandes
 */
function updateKPIs(newCommandes) {
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  const currentYear = new Date().getFullYear().toString();

  if (!data.kpis_by_year[currentYear]) {
    data.kpis_by_year[currentYear] = {
      ca_total: 0,
      nombre_commandes: 0,
      panier_moyen: 0,
      marge_brute_pct: 45,
    };
  }

  const kpis = data.kpis_by_year[currentYear];

  newCommandes.forEach((cmd) => {
    if (cmd.statut === 'Livrée') {
      kpis.ca_total += cmd.montant_ht;
      kpis.nombre_commandes += 1;
    }
  });

  if (kpis.nombre_commandes > 0) {
    kpis.panier_moyen = parseFloat((kpis.ca_total / kpis.nombre_commandes).toFixed(2));
  }

  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
  return kpis;
}

/**
 * Génère un rapport des nouvelles données
 */
function generateReport(newCommandes, updatedKPIs) {
  console.log('\n╔════════════════════════════════════════════╗');
  console.log('║  📊 RAPPORT - DONNÉES TEMPS RÉEL GÉNÉRÉES  ║');
  console.log('╚════════════════════════════════════════════╝\n');

  console.log(`✅ ${newCommandes.length} nouvelle(s) commande(s) générée(s)`);

  const byRegion = {};
  const byStatus = {};
  const byCategory = {};
  let totalAmount = 0;

  newCommandes.forEach((cmd) => {
    byRegion[cmd.region] = (byRegion[cmd.region] || 0) + 1;
    byStatus[cmd.statut] = (byStatus[cmd.statut] || 0) + 1;
    totalAmount += cmd.montant_ht;
    
    cmd.articles?.forEach(art => {
      byCategory[art.categorie] = (byCategory[art.categorie] || 0) + 1;
    });
  });

  console.log('\n📍 Par région:');
  Object.entries(byRegion).forEach(([region, count]) => {
    console.log(`   • ${region}: ${count}`);
  });

  console.log('\n📦 Par statut:');
  Object.entries(byStatus).forEach(([status, count]) => {
    console.log(`   • ${status}: ${count}`);
  });

  console.log('\n🏷️ Par catégorie:');
  Object.entries(byCategory).forEach(([cat, count]) => {
    console.log(`   • ${cat}: ${count}`);
  });

  console.log('\n💰 Montant total généré:', `€${totalAmount.toFixed(2)}`);

  console.log('\n📈 KPIs mis à jour:');
  console.log(`   • CA total ${new Date().getFullYear()}: €${updatedKPIs.ca_total.toFixed(2)}`);
  console.log(`   • Nombre de commandes: ${updatedKPIs.nombre_commandes}`);
  console.log(`   • Panier moyen: €${updatedKPIs.panier_moyen.toFixed(2)}`);

  console.log('\n💾 Données sauvegardées dans:', dataPath);
  console.log(`⏰ ${new Date().toLocaleTimeString('fr-FR')}\n`);
}

/**
 * Mode interactif - génère continuellement des données
 */
function startRealtimeMode(intervalMs = 5000) {
  console.log('🚀 Mode temps réel activé');
  console.log(`⏱️  Nouvelle commande toutes les ${intervalMs / 1000} secondes`);
  console.log('Appuyez sur Ctrl+C pour arrêter\n');

  setInterval(() => {
    const newCommandes = generateBatchCommandes(1);
    const updatedKPIs = updateKPIs(newCommandes);
    generateReport(newCommandes, updatedKPIs);
  }, intervalMs);
}

// Exports pour utilisation en module
module.exports = {
  generateNewCommande,
  generateBatchCommandes,
  addNewCommandes,
  updateKPIs,
  generateReport,
  startRealtimeMode,
  PRODUITS,
  CLIENTS,
  REGIONS,
  STATUTS
};

// Si exécuté directement
if (require.main === module) {
  const args = process.argv.slice(2);
  const mode = args[0] || 'once';
  const count = parseInt(args[1]) || 5;
  const interval = parseInt(args[2]) || 5000;

  if (mode === 'once') {
    // Générer une fois
    const newCommandes = generateBatchCommandes(count);
    const updatedKPIs = updateKPIs(newCommandes);
    generateReport(newCommandes, updatedKPIs);
  } else if (mode === 'realtime') {
    // Mode continu
    startRealtimeMode(interval);
  } else {
    console.log('Usage:');
    console.log('  npm run generate:data              - Générer 5 commandes une fois');
    console.log('  npm run generate:data:realtime     - Mode temps réel (5s)');
    console.log('  node scripts/realtime-data-generator.js once 10');
    console.log('  node scripts/realtime-data-generator.js realtime 3000');
  }
}
