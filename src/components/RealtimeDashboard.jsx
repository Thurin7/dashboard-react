import React, { useState, useEffect } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { useRealtimeData } from '../hooks/useRealtimeData'

export function RealtimeDashboard({ initialData }) {
  const [realtimeEnabled, setRealtimeEnabled] = useState(true)
  const [data, setData] = useState(initialData)
  const [realtimeStats, setRealtimeStats] = useState({
    totalToday: 0,
    commandesToday: 0,
    avgOrderValue: 0,
    lastUpdated: null
  })
  const [chartData, setChartData] = useState([])
  
  const { 
    data: wsData, 
    isConnected, 
    newCommandes 
  } = useRealtimeData(realtimeEnabled ? 'ws://localhost:3001' : null)

  // Mettre à jour les données avec WebSocket
  useEffect(() => {
    if (wsData && realtimeEnabled) {
      setData(wsData)
    }
  }, [wsData, realtimeEnabled])

  // Mettre à jour les statistiques temps réel
  useEffect(() => {
    if (!data || !data.orders) return

    const now = new Date()
    const today = now.toISOString().split('T')[0]
    
    const todayOrders = data.orders.filter(o => o.date === today && o.statut === 'Livrée')
    const totalToday = todayOrders.reduce((sum, o) => sum + (o.montant_ht || 0), 0)
    const avgOrderValue = todayOrders.length > 0 ? totalToday / todayOrders.length : 0

    setRealtimeStats({
      totalToday,
      commandesToday: todayOrders.length,
      avgOrderValue,
      lastUpdated: new Date().toLocaleTimeString('fr-FR')
    })

    // Mettre à jour le graphique avec les dernières commandes par heure
    const hourlyData = {}
    data.orders.slice(0, 48).forEach(order => {
      const date = new Date(order.date)
      const hour = `${date.getDate()}/${date.getMonth() + 1} ${date.getHours()}h`
      hourlyData[hour] = (hourlyData[hour] || 0) + (order.montant_ht || 0)
    })

    setChartData(Object.entries(hourlyData).map(([time, amount]) => ({
      time,
      montant: parseFloat(amount.toFixed(2))
    })).reverse())
  }, [data, newCommandes])

  if (!data) return <div className="card">Chargement...</div>

  const recentOrders = data.orders ? data.orders.slice(0, 10) : []
  const byStatus = {}
  data.orders?.forEach(o => {
    byStatus[o.statut] = (byStatus[o.statut] || 0) + 1
  })

  return (
    <div className="realtime-dashboard">
      {/* Header */}
      <div className="realtime-header">
        <div>
          <h1>📡 Dashboard Temps Réel</h1>
          <p className="realtime-subtitle">
            {isConnected && realtimeEnabled ? '🟢 Connecté - Données en direct' : '⚪ Mode offline'}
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
            fontWeight: '600',
            transition: 'all 0.3s'
          }}
        >
          {realtimeEnabled && isConnected ? '🔴 Temps réel ACTIF' : '⚪ Temps réel INACTIF'}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="kpi-row-realtime">
        <div className="kpi-card-realtime">
          <div className="kpi-icon-realtime">💰</div>
          <div className="kpi-content-realtime">
            <h3>CA du jour</h3>
            <div className="kpi-value-realtime">€{realtimeStats.totalToday.toFixed(2)}</div>
            <p className="kpi-timestamp">{realtimeStats.lastUpdated}</p>
          </div>
        </div>

        <div className="kpi-card-realtime">
          <div className="kpi-icon-realtime">📦</div>
          <div className="kpi-content-realtime">
            <h3>Commandes aujourd'hui</h3>
            <div className="kpi-value-realtime">{realtimeStats.commandesToday}</div>
            <p className="kpi-timestamp">Statut: Livrée</p>
          </div>
        </div>

        <div className="kpi-card-realtime">
          <div className="kpi-icon-realtime">📊</div>
          <div className="kpi-content-realtime">
            <h3>Panier moyen</h3>
            <div className="kpi-value-realtime">€{realtimeStats.avgOrderValue.toFixed(2)}</div>
            <p className="kpi-timestamp">{realtimeStats.commandesToday} commandes</p>
          </div>
        </div>

        <div className="kpi-card-realtime">
          <div className="kpi-icon-realtime">⚡</div>
          <div className="kpi-content-realtime">
            <h3>Total en attente</h3>
            <div className="kpi-value-realtime">{(data.orders?.filter(o => o.statut?.toLowerCase().includes('attente')).length || 0)}</div>
            <p className="kpi-timestamp">À traiter</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="realtime-charts-grid">
        {/* Montants par heure */}
        <div className="realtime-chart-card">
          <h3>📈 Montants par heure (48h)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorMontant" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="time" 
                stroke="#6b7280"
                fontSize={12}
                tick={{ fontSize: 11 }}
              />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip 
                formatter={(value) => `€${value.toFixed(2)}`}
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '6px' }}
              />
              <Area 
                type="monotone" 
                dataKey="montant" 
                stroke="#0ea5e9" 
                fillOpacity={1} 
                fill="url(#colorMontant)"
                strokeWidth={2}
                name="Montant (€)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Distribution par statut */}
        <div className="realtime-chart-card">
          <h3>📋 Distribution par statut</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={Object.entries(byStatus).map(([status, count]) => ({
              statut: status,
              nombre: count
            }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="statut" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '6px' }}
              />
              <Bar dataKey="nombre" fill="#0ea5e9" radius={[8, 8, 0, 0]} name="Nombre" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dernières commandes */}
      <div className="realtime-recent-orders">
        <h3>🔔 Dernières commandes</h3>
        <div className="orders-list">
          {recentOrders.length > 0 ? (
            recentOrders.map((order, idx) => (
              <div key={idx} className="order-item-realtime">
                <div className="order-left">
                  <div className="order-id">{order.commande_id?.slice(0, 15)}...</div>
                  <div className="order-client">{order.client_nom}</div>
                  <div className="order-meta">{order.date} • {order.region}</div>
                </div>
                <div className="order-right">
                  <div className="order-amount">€{order.montant_ht?.toFixed(2)}</div>
                  <span className={`order-status status-${(order.statut || '').toLowerCase().replace(/\s+/g, '-')}`}>
                    {order.statut}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div style={{ padding: '20px', textAlign: 'center', color: '#6b7280' }}>
              Aucune commande
            </div>
          )}
        </div>
      </div>

      {/* Stats par région */}
      <div className="realtime-regions">
        <h3>🗺️ Commandes par région</h3>
        <div className="regions-grid">
          {(() => {
            const byRegion = {}
            data.orders?.forEach(o => {
              byRegion[o.region] = (byRegion[o.region] || 0) + 1
            })
            return Object.entries(byRegion)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 6)
              .map(([region, count], idx) => (
                <div key={idx} className="region-card">
                  <div className="region-name">{region}</div>
                  <div className="region-count">{count} commandes</div>
                </div>
              ))
          })()}
        </div>
      </div>

      {/* Footer */}
      <div className="realtime-footer">
        <p>
          <small>
            ⏱️ Mis à jour: {realtimeStats.lastUpdated} | 
            📊 Total commandes: {data.orders?.length || 0} | 
            {isConnected && realtimeEnabled && ' 🟢 Connexion active'}
          </small>
        </p>
      </div>
    </div>
  )
}
