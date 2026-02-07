import React, { useState, useEffect } from 'react'
import SalesByRegion from './SalesByRegion'
import Funnel from './Funnel'
import StockAlerts from './StockAlerts'
import PendingOrders from './PendingOrders'
import { RealtimeNotifications } from './RealtimeNotifications'
import { useRealtimeData } from '../hooks/useRealtimeData'

export function Dashboard2Commercial({ 
  data: initialData, 
  year, 
  filterRegion, 
  setFilterRegion,
  filterStatus, 
  setFilterStatus,
  filterPeriod, 
  setFilterPeriod 
}) {
  const [data, setData] = useState(initialData)
  const [realtimeEnabled, setRealtimeEnabled] = useState(false)
  
  // Hook WebSocket pour données temps réel
  const { 
    data: wsData, 
    isConnected, 
    newCommandes, 
    clearNewCommandes 
  } = useRealtimeData(realtimeEnabled ? 'ws://localhost:3001' : null)

  // Mettre à jour les données avec le WebSocket
  useEffect(() => {
    if (wsData && realtimeEnabled) {
      setData(wsData)
    }
  }, [wsData, realtimeEnabled])

  // Réinitialiser les notifications après 10s
  useEffect(() => {
    if (newCommandes.length > 0) {
      const timer = setTimeout(() => {
        clearNewCommandes()
      }, 10000)
      return () => clearTimeout(timer)
    }
  }, [newCommandes, clearNewCommandes])

  const displayData = data || initialData
  
  if (!displayData) return <div className="card">Chargement des données...</div>
  if (!year) return <div className="card">Année non sélectionnée...</div>

  return (
    <div className="dashboard-2-commercial">
      {/* Notifications temps réel */}
      <RealtimeNotifications 
        newCommandes={newCommandes} 
        isConnected={isConnected && realtimeEnabled}
      />

      <div className="commercial-header">
        <div style={{flex: 1}}>
          <h2>🎯 Performance Commerciale</h2>
          <p className="subtitle">Suivi des ventes, commandes et stocks en temps réel</p>
        </div>
        <button 
          onClick={() => setRealtimeEnabled(!realtimeEnabled)}
          style={{
            padding: '8px 16px',
            background: realtimeEnabled ? '#10b981' : '#e5e7eb',
            color: realtimeEnabled ? '#fff' : '#6b7280',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: '600',
            transition: 'all 0.2s',
            whiteSpace: 'nowrap',
            marginLeft: '12px'
          }}
          title={realtimeEnabled ? 'Désactiver temps réel' : 'Activer temps réel'}
        >
          {realtimeEnabled ? '🔴 Temps réel ON' : '⚪ Temps réel OFF'}
        </button>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label>Région</label>
          <select value={filterRegion} onChange={e=>setFilterRegion(e.target.value)}>
            <option value="all">Toutes les régions</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Statut commande</label>
          <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}>
            <option value="all">Tous les statuts</option>
            <option value="en cours">En cours</option>
            <option value="expédiée">Expédiée</option>
            <option value="livrée">Livrée</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Période</label>
          <select value={filterPeriod} onChange={e=>setFilterPeriod(e.target.value)}>
            <option value="all">Toute la période</option>
            <option value="30">30 derniers jours</option>
            <option value="90">90 derniers jours</option>
            <option value="180">6 derniers mois</option>
          </select>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="section-ventes">
          <div className="section-header">
            <h3>📊 Ventes par Région</h3>
            <p className="section-desc">Comparaison réel vs objectif (70%)</p>
          </div>
          <div className="section-content">
            {(() => {
              const allRegions = displayData.regions_by_year && displayData.regions_by_year[year] ? displayData.regions_by_year[year] : (displayData.regions || [])
              const filteredRegions = allRegions.filter(r => filterRegion === 'all' || r.region === filterRegion)
              return <SalesByRegion regions={filteredRegions} />
            })()}
          </div>
        </div>

        <div className="section-funnel">
          <div className="section-header">
            <h3>🔻 Funnel Commandes</h3>
            <p className="section-desc">Distribution par statut</p>
          </div>
          <div className="section-content">
            {(() => {
              const now = new Date()
              const filteredOrders = (displayData.orders||[]).filter(o => {
                if(filterRegion !== 'all' && o.region !== filterRegion) return false
                if(filterStatus !== 'all' && !(o.statut||'').toLowerCase().includes(filterStatus.toLowerCase())) return false
                if(filterPeriod !== 'all') {
                  try {
                    const orderDate = new Date(o.date)
                    const daysDiff = Math.floor((now - orderDate)/(1000*60*60*24))
                    if(daysDiff > parseInt(filterPeriod)) return false
                  } catch(e) {
                    return false
                  }
                }
                return true
              })
              return <Funnel orders={filteredOrders} />
            })()}
          </div>
        </div>
      </div>

      <div className="section-alerts">
        <div className="section-header">
          <h3>⚠️ Produits en Alerte</h3>
          <p className="section-desc">Stock actuel inférieur au seuil minimum</p>
        </div>
        <div className="section-content">
          <StockAlerts lowStock={displayData.low_stock || []} />
        </div>
      </div>

      <div className="section-pending">
        <div className="section-header">
          <h3>⏳ Commandes en Attente</h3>
          <p className="section-desc">À traiter en priorité</p>
        </div>
        <div className="section-content">
          {(() => {
            const now = new Date()
            const filteredOrders = (displayData.orders||[]).filter(o => {
              if(filterRegion !== 'all' && o.region !== filterRegion) return false
              if(filterStatus !== 'all' && !(o.statut||'').toLowerCase().includes(filterStatus.toLowerCase())) return false
              if(filterPeriod !== 'all') {
                try {
                  const orderDate = new Date(o.date)
                  const daysDiff = Math.floor((now - orderDate)/(1000*60*60*24))
                  if(daysDiff > parseInt(filterPeriod)) return false
                } catch(e) {
                  return false
                }
              }
              return true
            })
            return <PendingOrders orders={filteredOrders} />
          })()}
        </div>
      </div>
    </div>
  )
}
