import React from 'react'

export default function KPIs({kpis}){
  const safe = v => (v===null||v===undefined)? '—' : v
  const caTotal = kpis.ca_total || 0
  const caPrev = kpis.ca_prev || 0
  const delta = (caPrev>0) ? (((caTotal - caPrev)/caPrev*100).toFixed(1) + '%') : '—'
  return (
    <div className="kpi-row">
      <div className="card">
        <div className="kpi-value">€ {caTotal.toLocaleString()}</div>
        <div className="kpi-desc">CA total • {delta} vs période précédente</div>
      </div>
      <div className="card">
        <div className="kpi-value">{safe(kpis.nombre_commandes) !== '—' ? kpis.nombre_commandes.toLocaleString() : '—'}</div>
        <div className="kpi-desc">Nombre de commandes</div>
      </div>
      <div className="card">
        <div className="kpi-value">{safe(kpis.panier_moyen) !== '—' ? `€ ${kpis.panier_moyen}` : '—'}</div>
        <div className="kpi-desc">Panier moyen</div>
      </div>
      <div className="card">
        <div className="kpi-value">{safe(kpis.marge_brute_pct) !== '—' ? `${kpis.marge_brute_pct}%` : '—'}</div>
        <div className="kpi-desc">Marge brute %</div>
      </div>
    </div>
  )
}
