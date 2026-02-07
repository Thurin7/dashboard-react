import React, { useState, useEffect } from 'react'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { useRealtimeData } from '../hooks/useRealtimeData'

export function Dashboard4Performance({ initialData }) {
  const [realtimeEnabled, setRealtimeEnabled] = useState(true)
  const [data, setData] = useState(initialData)
  const [performanceMetrics, setPerformanceMetrics] = useState({
    caTotal: 0,
    commandesTotal: 0,
    panierMoyen: 0,
    tauxConversion: 0,
    top3Products: [],
    top3Clients: [],
    performanceByRegion: [],
    performanceByStatus: [],
    dailyTrend: [],
    monthlyTrend: [],
    categoryPerformance: []
  })

  const { 
    data: wsData, 
    isConnected 
  } = useRealtimeData(realtimeEnabled ? 'ws://localhost:3001' : null)

  // Mettre à jour les données avec WebSocket
  useEffect(() => {
    if (wsData && realtimeEnabled) {
      setData(wsData)
    }
  }, [wsData, realtimeEnabled])

  // Calculer les métriques de performance
  useEffect(() => {
    if (!data || !data.orders) return

    const orders = data.orders || []
    const deliveredOrders = orders.filter(o => o.statut === 'Livrée')

    // CA et commandes
    const caTotal = deliveredOrders.reduce((sum, o) => sum + (o.montant_ht || 0), 0)
    const commandesTotal = orders.length
    const panierMoyen = deliveredOrders.length > 0 ? caTotal / deliveredOrders.length : 0

    // Top 3 produits
    const productMap = {}
    orders.forEach(order => {
      order.articles?.forEach(art => {
        if (!productMap[art.nom_produit]) {
          productMap[art.nom_produit] = { nom: art.nom_produit, ventes: 0, montant: 0, quantite: 0 }
        }
        productMap[art.nom_produit].ventes += 1
        productMap[art.nom_produit].montant += art.montant || 0
        productMap[art.nom_produit].quantite += art.quantite || 0
      })
    })
    const top3Products = Object.values(productMap)
      .sort((a, b) => b.montant - a.montant)
      .slice(0, 3)

    // Top 3 clients
    const clientMap = {}
    orders.forEach(order => {
      if (!clientMap[order.client_nom]) {
        clientMap[order.client_nom] = { nom: order.client_nom, commandes: 0, montant: 0 }
      }
      clientMap[order.client_nom].commandes += 1
      clientMap[order.client_nom].montant += order.montant_ht || 0
    })
    const top3Clients = Object.values(clientMap)
      .sort((a, b) => b.montant - a.montant)
      .slice(0, 3)

    // Performance par région
    const regionMap = {}
    orders.forEach(order => {
      if (!regionMap[order.region]) {
        regionMap[order.region] = { region: order.region, montant: 0, commandes: 0 }
      }
      regionMap[order.region].montant += order.montant_ht || 0
      regionMap[order.region].commandes += 1
    })
    const performanceByRegion = Object.values(regionMap).sort((a, b) => b.montant - a.montant)

    // Performance par statut
    const statusMap = {}
    orders.forEach(order => {
      statusMap[order.statut] = (statusMap[order.statut] || 0) + 1
    })
    const performanceByStatus = Object.entries(statusMap).map(([statut, nombre]) => ({
      statut,
      nombre
    }))

    // Tendance journalière (derniers 7 jours)
    const dailyMap = {}
    orders.forEach(order => {
      const date = order.date
      if (!dailyMap[date]) {
        dailyMap[date] = { date, montant: 0, commandes: 0 }
      }
      dailyMap[date].montant += order.montant_ht || 0
      dailyMap[date].commandes += 1
    })
    const dailyTrend = Object.values(dailyMap)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(-7)

    // Performance par catégorie
    const categoryMap = {}
    orders.forEach(order => {
      order.articles?.forEach(art => {
        const cat = art.categorie || 'Divers'
        if (!categoryMap[cat]) {
          categoryMap[cat] = { categorie: cat, montant: 0, quantite: 0 }
        }
        categoryMap[cat].montant += art.montant || 0
        categoryMap[cat].quantite += art.quantite || 0
      })
    })
    const categoryPerformance = Object.values(categoryMap).sort((a, b) => b.montant - a.montant)

    // Tendance mensuelle
    const monthlyMap = {}
    orders.forEach(order => {
      const month = order.date.substring(0, 7)
      if (!monthlyMap[month]) {
        monthlyMap[month] = { month, montant: 0, commandes: 0 }
      }
      monthlyMap[month].montant += order.montant_ht || 0
      monthlyMap[month].commandes += 1
    })
    const monthlyTrend = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month))

    setPerformanceMetrics({
      caTotal,
      commandesTotal,
      panierMoyen,
      tauxConversion: ((deliveredOrders.length / commandesTotal) * 100).toFixed(1),
      top3Products,
      top3Clients,
      performanceByRegion,
      performanceByStatus,
      dailyTrend,
      monthlyTrend,
      categoryPerformance
    })
  }, [data])

  const COLORS = ['#0ea5e9', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

  return (
    <div className="dashboard-4-performance">
      {/* Header */}
      <div className="perf-header">
        <div>
          <h1>📈 Performances Commerciales</h1>
          <p className="perf-subtitle">
            {isConnected && realtimeEnabled ? '🟢 Temps réel actif' : '⚪ Mode hors ligne'}
          </p>
        </div>
        <button 
          onClick={() => setRealtimeEnabled(!realtimeEnabled)}
          style={{
            padding: '10px 20px',
            background: realtimeEnabled && isConnected ? '#10b981' : '#ef4444',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '600'
          }}
        >
          {realtimeEnabled && isConnected ? '🔴 ACTIF' : '⚪ INACTIF'}
        </button>
      </div>

      {/* KPI Principal Cards */}
      <div className="kpi-grid-perf">
        <div className="kpi-card-perf kpi-ca">
          <div className="kpi-icon-perf">💰</div>
          <div className="kpi-body-perf">
            <h3>Chiffre d'affaires</h3>
            <div className="kpi-value-perf">€{performanceMetrics.caTotal.toFixed(2)}</div>
            <p className="kpi-meta">{performanceMetrics.commandesTotal} commandes</p>
          </div>
        </div>

        <div className="kpi-card-perf kpi-cmd">
          <div className="kpi-icon-perf">📦</div>
          <div className="kpi-body-perf">
            <h3>Commandes totales</h3>
            <div className="kpi-value-perf">{performanceMetrics.commandesTotal}</div>
            <p className="kpi-meta">Taux conv: {performanceMetrics.tauxConversion}%</p>
          </div>
        </div>

        <div className="kpi-card-perf kpi-panier">
          <div className="kpi-icon-perf">🛒</div>
          <div className="kpi-body-perf">
            <h3>Panier moyen</h3>
            <div className="kpi-value-perf">€{performanceMetrics.panierMoyen.toFixed(2)}</div>
            <p className="kpi-meta">Par commande livrée</p>
          </div>
        </div>

        <div className="kpi-card-perf kpi-regions">
          <div className="kpi-icon-perf">🗺️</div>
          <div className="kpi-body-perf">
            <h3>Top région</h3>
            <div className="kpi-value-perf">
              {performanceMetrics.performanceByRegion.length > 0 
                ? performanceMetrics.performanceByRegion[0].region 
                : 'N/A'}
            </div>
            <p className="kpi-meta">
              €{performanceMetrics.performanceByRegion.length > 0 
                ? performanceMetrics.performanceByRegion[0].montant.toFixed(2) 
                : '0'}
            </p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid-perf">
        {/* Tendance journalière */}
        <div className="chart-card-perf">
          <h3>📅 Tendance journalière (7 jours)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={performanceMetrics.dailyTrend}>
              <defs>
                <linearGradient id="colorMontant" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip 
                formatter={(value) => `€${value.toFixed(2)}`}
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '6px' }}
              />
              <Area type="monotone" dataKey="montant" stroke="#0ea5e9" fill="url(#colorMontant)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Performance par statut */}
        <div className="chart-card-perf">
          <h3>📊 Distribution des statuts</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={performanceMetrics.performanceByStatus}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ statut, nombre }) => `${statut}: ${nombre}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="nombre"
              >
                {performanceMetrics.performanceByStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Top 3 Produits */}
        <div className="chart-card-perf">
          <h3>🏆 Top 3 produits</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={performanceMetrics.top3Products}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="nom" stroke="#6b7280" fontSize={11} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip formatter={(value) => `€${value.toFixed(2)}`} />
              <Bar dataKey="montant" fill="#10b981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Performance par région */}
        <div className="chart-card-perf">
          <h3>📍 Performance par région</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={performanceMetrics.performanceByRegion.slice(0, 5)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="region" stroke="#6b7280" fontSize={11} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip formatter={(value) => `€${value.toFixed(2)}`} />
              <Bar dataKey="montant" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tendance mensuelle */}
        <div className="chart-card-perf">
          <h3>📈 Tendance mensuelle</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={performanceMetrics.monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip formatter={(value) => `€${value.toFixed(2)}`} />
              <Legend />
              <Line type="monotone" dataKey="montant" stroke="#f59e0b" strokeWidth={2} name="Montant" />
              <Line type="monotone" dataKey="commandes" stroke="#06b6d4" strokeWidth={2} name="Commandes" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Catégories */}
        <div className="chart-card-perf">
          <h3>🏷️ Performance par catégorie</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={performanceMetrics.categoryPerformance.slice(0, 5)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="categorie" stroke="#6b7280" fontSize={11} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip formatter={(value) => `€${value.toFixed(2)}`} />
              <Bar dataKey="montant" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Clients */}
      <div className="top-clients-section">
        <h3>👥 Top 3 clients</h3>
        <div className="clients-grid">
          {performanceMetrics.top3Clients.map((client, idx) => (
            <div key={idx} className="client-card">
              <div className="client-rank">#{idx + 1}</div>
              <div className="client-info">
                <h4>{client.nom}</h4>
                <div className="client-stats">
                  <div className="stat">
                    <span className="label">Montant</span>
                    <span className="value">€{client.montant.toFixed(2)}</span>
                  </div>
                  <div className="stat">
                    <span className="label">Commandes</span>
                    <span className="value">{client.commandes}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
