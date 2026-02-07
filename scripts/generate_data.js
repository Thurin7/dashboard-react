const fs = require('fs')
const path = require('path')

function parseCSV(filePath){
  const text = fs.readFileSync(filePath, 'utf8')
  const lines = text.split(/\r?\n/).filter(l=>l.trim().length>0)
  const header = lines[0].split(';')
  const rows = lines.slice(1).map(line=>{
    const cols = line.split(';')
    const obj = {}
    header.forEach((h,i)=>obj[h]=cols[i]===undefined?"":cols[i])
    return obj
  })
  return {header, rows}
}

function toNumber(v){
  if(v==null || v==='') return 0
  const n = parseFloat(v.replace(',','.'))
  return isNaN(n)?0:n
}

const workspace = path.resolve(__dirname, '..', '..')
const csvDir = path.join(workspace, 'csv_data')
const outDir = path.join(workspace, 'dashboard-react', 'public')
if(!fs.existsSync(outDir)) fs.mkdirSync(outDir, {recursive:true})

const produits = parseCSV(path.join(csvDir,'data_produits.csv'))
const clients = parseCSV(path.join(csvDir,'data_clients.csv'))
const commandes = parseCSV(path.join(csvDir,'data_commandes.csv'))
const lignes = parseCSV(path.join(csvDir,'data_lignes_commandes.csv'))

// maps
const prodMap = new Map()
produits.rows.forEach(r=>{
  prodMap.set(r.produit_id, {
    categorie: r.categorie || 'Unknown',
    prix_unitaire: toNumber(r.prix_unitaire),
    cout_achat: toNumber(r.cout_achat)
  })
})

const clientRegion = new Map()
clients.rows.forEach(r=> clientRegion.set(r.client_id, r.region || 'Unknown'))

// order map
const orderMap = new Map()
commandes.rows.forEach(r=>{
  orderMap.set(r.commande_id, {
    commande_id: r.commande_id,
    client_id: r.client_id,
    date: r.date_commande,
    statut: r.statut,
    montant_ht: toNumber(r.montant_ht)
  })
})

// group lines by order
const linesByOrder = new Map()
lignes.rows.forEach(r=>{
  const arr = linesByOrder.get(r.commande_id) || []
  arr.push({
    ...r,
    quantite: toNumber(r.quantite),
    prix_unitaire: toNumber(r.prix_unitaire),
    montant_ligne: toNumber(r.montant_ligne)
  })
  linesByOrder.set(r.commande_id, arr)
})

// options
const argYear = (()=>{
  const idx = process.argv.findIndex(a=>a.startsWith('--year='))
  if(idx>=0) return process.argv[idx].split('=')[1]
  const yidx = process.argv.indexOf('--year')
  if(yidx>=0) return process.argv[yidx+1]
  return new Date().getFullYear().toString()
})()
const YEAR = parseInt(argYear,10)
const PREV = YEAR-1

const allowedStatuses = new Set(['Livrée','Expédiée', 'LivrÃ©e', 'ExpÃ©diÃ©e'])

function monthKey(dateStr){
  if(!dateStr) return null
  // expect YYYY-MM-DD
  const [y,m] = dateStr.split('-')
  return {year: parseInt(y,10), month: parseInt(m,10)}
}

function isAllowedStatus(status){
  // normalize encoding issues
  const norm = status.replace(/Ã©/g,'é').replace(/Ã¢/g,'â').replace(/Ã§/g,'ç').replace(/Ã\n/g,'à')
  return allowedStatuses.has(norm)
}

function initMonths(year){
  const out = []
  for(let m=1;m<=12;m++) out.push({month: `${year}-${String(m).padStart(2,'0')}`, value:0})
  return out
}

const revenueThis = initMonths(YEAR)
const revenueLast = initMonths(PREV)
// build revenue buckets for all years present
const revenue_by_year = {}

// aggregate per-year stats across all orders
const perYear = {} // year -> {ca_total, count_cmd, margin_sum, categoryTotals: Map, regionTotals: Map}

for(const ord of orderMap.values()){
  const mk = monthKey(ord.date)
  if(!mk) continue
  const statusOk = isAllowedStatus(ord.statut)
  if(!statusOk) continue

  const y = mk.year
  const mon = mk.month

  // revenue buckets for selected YEAR/PREV
  if(y === YEAR){
    revenueThis[mon-1].value += ord.montant_ht
  } else if(y === PREV){
    revenueLast[mon-1].value += ord.montant_ht
  }

  // ensure revenue_by_year record
  if(!revenue_by_year[y]) revenue_by_year[y] = initMonths(y)
  revenue_by_year[y][mon-1].value += ord.montant_ht

  // ensure per-year record
  if(!perYear[y]){
    perYear[y] = {ca_total:0, count_cmd:0, margin_sum:0, categoryTotals:new Map(), regionTotals:new Map()}
  }
  const rec = perYear[y]
  rec.ca_total += ord.montant_ht
  rec.count_cmd += 1

  const region = clientRegion.get(ord.client_id) || 'Unknown'
  rec.regionTotals.set(region, (rec.regionTotals.get(region)||0)+ord.montant_ht)

  const lines = linesByOrder.get(ord.commande_id) || []
  for(const ln of lines){
    const p = prodMap.get(ln.produit_id) || {categorie:'Unknown', cout_achat:0}
    // category totals
    rec.categoryTotals.set(p.categorie, (rec.categoryTotals.get(p.categorie)||0) + ln.montant_ligne)

    // margin contribution
    const cost = (p.cout_achat || 0) * ln.quantite
    const margin = ln.montant_ligne - cost
    rec.margin_sum += margin
  }
}

// build global top categories (for selected YEAR arg)
const selectedRec = perYear[YEAR] || {categoryTotals:new Map(), regionTotals:new Map(), ca_total:0, count_cmd:0, margin_sum:0}
const topCats = Array.from(selectedRec.categoryTotals.entries()).map(([category,value])=>({category,value})).sort((a,b)=>b.value-a.value).slice(0,5)
const regionsArr = Array.from(selectedRec.regionTotals.entries()).map(([region,value])=>({region,value})).sort((a,b)=>b.value-b.value? b.value-a.value:0)

// build kpis_by_year
const kpis_by_year = {}
Object.keys(perYear).forEach(y=>{
  const r = perYear[y]
  const ca = Math.round(r.ca_total)
  const count = r.count_cmd
  const panier = count>0? Math.round((r.ca_total/count)*100)/100 : 0
  const marge_pct = r.ca_total>0? Math.round((r.margin_sum/r.ca_total*100)*10)/10 : 0
  kpis_by_year[y] = {
    ca_total: ca,
    nombre_commandes: count,
    panier_moyen: panier,
    marge_brute_pct: marge_pct
  }
})

// build top_categories_by_year and regions_by_year
const top_categories_by_year = {}
const regions_by_year = {}
Object.keys(perYear).forEach(y=>{
  const r = perYear[y]
  top_categories_by_year[y] = Array.from(r.categoryTotals.entries()).map(([category,value])=>({category,value})).sort((a,b)=>b.value-a.value).slice(0,5)
  regions_by_year[y] = Array.from(r.regionTotals.entries()).map(([region,value])=>({region,value})).sort((a,b)=>b.value-a.value).slice(0,10)
})

// fallback: keep simple ca_prev for backward compatibility (sum of PREV)
const ca_prev = Math.round(perYear[PREV]?.ca_total || 0)

const out = {
  kpis: {
    ca_total: Math.round(perYear[YEAR]?.ca_total || 0),
    ca_prev: ca_prev,
    nombre_commandes: perYear[YEAR]?.count_cmd || 0,
    panier_moyen: perYear[YEAR]? (perYear[YEAR].count_cmd>0? (Math.round((perYear[YEAR].ca_total/perYear[YEAR].count_cmd)*100)/100) : 0) : 0,
    marge_brute_pct: perYear[YEAR]? (perYear[YEAR].ca_total>0? Math.round((perYear[YEAR].margin_sum/perYear[YEAR].ca_total*100)*10)/10 : 0) : 0
  },
  kpis_by_year,
  top_categories_by_year,
  regions_by_year,
  revenue: {
    this_year: revenueThis,
    last_year: revenueLast
  },
  revenue_by_year,
  // raw orders for dashboard 2 (minimal fields)
  orders: Array.from(orderMap.values()).map(o=>({
    commande_id: o.commande_id,
    client_id: o.client_id,
    date: o.date,
    statut: (o.statut||'').replace(/Ã©/g,'é').replace(/Ã©/g,'é').replace(/Ã¨/g,'è').trim(),
    montant_ht: o.montant_ht,
    region: clientRegion.get(o.client_id) || 'Unknown'
  })),
  // products inventory
  products: produits.rows.map(r=>({
    produit_id: r.produit_id,
    nom_produit: r.nom_produit,
    categorie: r.categorie,
    prix_unitaire: toNumber(r.prix_unitaire),
    stock_actuel: toNumber(r.stock_actuel),
    stock_min: toNumber(r.stock_min)
  })),
  low_stock: produits.rows.map(r=>({
    produit_id: r.produit_id,
    nom_produit: r.nom_produit,
    stock_actuel: toNumber(r.stock_actuel),
    stock_min: toNumber(r.stock_min)
  })).filter(p=>p.stock_actuel < p.stock_min),
  top_categories: topCats,
  regions: regionsArr
}

const outPath = path.join(outDir,'data.json')
fs.writeFileSync(outPath, JSON.stringify(out,null,2), 'utf8')
console.log('Wrote', outPath)
