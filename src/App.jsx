import React, { useEffect, useState } from 'react'
import KPIs from './components/KPIs'
import LineRevenue from './components/LineRevenue'
import TopCategories from './components/TopCategories'
import GeoMap from './components/GeoMap'
import { Dashboard2Commercial } from './components/Dashboard2Commercial'
import { Dashboard3Optimization } from './components/Dashboard3Optimization'
import { RealtimeDashboard } from './components/RealtimeDashboard'
import { Dashboard4Performance } from './components/Dashboard4Performance'

export default function App(){
  const [tab, setTab] = useState('realtime')
  const [data,setData] = useState(null)
  const [year,setYear] = useState(null)
  const [quarter,setQuarter] = useState('all')
  const [filterRegion, setFilterRegion] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPeriod, setFilterPeriod] = useState('all')

  useEffect(()=>{
    fetch('/data.json').then(r=>r.json()).then(setData).catch(()=>{
      import('./data.sample.json').then(m=>setData(m.default))
    })
  },[])

  useEffect(()=>{
    if(!data) return
    try{
      const thisArr = data.revenue?.this_year || []
      const lastArr = data.revenue?.last_year || []
      const sum = arr=>arr.reduce((s,v)=>s+(v?.value||0),0)
      const sumThis = sum(thisArr)
      const sumLast = sum(lastArr)
      const thisY = (thisArr[0]?.month||'').split('-')[0]
      const lastY = (lastArr[0]?.month||'').split('-')[0]
      if(sumThis>0) setYear(thisY)
      else if(sumLast>0) setYear(lastY)
      else setYear(thisY || lastY || new Date().getFullYear().toString())
    }catch(e){
      setYear(new Date().getFullYear().toString())
    }
  },[data])

  if(!data) return (
    <div className="container" style={{paddingTop:40}}>
      <div style={{color:'#ef4444',padding:20,background:'#fee2e2',borderRadius:8}}>
        <strong>Erreur de chargement</strong> — impossible de charger data.json. Avez-vous lancé <code>npm run generate-data</code> ?
      </div>
    </div>
  )

  if(!year) return <div className="container">Chargement…</div>

  return (
    <div className="container">
      <div style={{marginBottom:12}}>
        <button onClick={()=>setTab('realtime')} style={{marginRight:8}} className={tab==='realtime'?'btn-active':''}>📡 Temps Réel</button>
        <button onClick={()=>setTab('direction')} style={{marginRight:8}} className={tab==='direction'?'btn-active':''}>Vue Direction</button>
        <button onClick={()=>setTab('commercial')} style={{marginRight:8}} className={tab==='commercial'?'btn-active':''}>Performance Commerciale</button>
        <button onClick={()=>setTab('optimization')} style={{marginRight:8}} className={tab==='optimization'?'btn-active':''}>Optimisation BI</button>
        <button onClick={()=>setTab('performance')} className={tab==='performance'?'btn-active':''}>📊 Performances</button>
      </div>

      <div style={{marginBottom:12,fontSize:13,color:'#374151'}}>Onglet actif: <strong>{tab}</strong></div>

      {tab==='realtime' && (
        <RealtimeDashboard initialData={data} />
      )}

      {tab==='direction' && (
        <>
          <div className="filters">
            {(() => {
                const yearKeys = data.kpis_by_year ? Object.keys(data.kpis_by_year).sort() : null
                if(yearKeys && yearKeys.length>0){
                  return (
                    <select value={year} onChange={e=>setYear(e.target.value)}>
                      {yearKeys.map(y=> <option key={y} value={y}>{y}</option>) }
                    </select>
                  )
                }
                const thisYearMonth = data.revenue?.this_year?.[0]?.month || ''
                const lastYearMonth = data.revenue?.last_year?.[0]?.month || ''
                const thisY = thisYearMonth.split('-')[0]
                const lastY = lastYearMonth.split('-')[0]
                const years = Array.from(new Set([thisY, lastY].filter(Boolean)))
                return (
                  <select value={year} onChange={e=>setYear(e.target.value)}>
                    {years.map(y=> <option key={y} value={y}>{y}</option>) }
                  </select>
                )
            })()}
            <select value={quarter} onChange={e=>setQuarter(e.target.value)}>
              <option value="all">Année</option>
              <option value="Q1">T1</option>
              <option value="Q2">T2</option>
              <option value="Q3">T3</option>
              <option value="Q4">T4</option>
            </select>
          </div>

          {(() => {
            const serverKpis = data.kpis_by_year && data.kpis_by_year[year] ? data.kpis_by_year[year] : null
            const prevYear = String(parseInt(year, 10) - 1)
            const prevKpis = data.kpis_by_year && data.kpis_by_year[prevYear] ? data.kpis_by_year[prevYear] : null

            const ca_total = serverKpis ? serverKpis.ca_total : 0
            const ca_prev = prevKpis ? prevKpis.ca_total : 0
            const nombre_commandes = serverKpis ? serverKpis.nombre_commandes : null
            const panier_moyen = serverKpis ? serverKpis.panier_moyen : null
            const marge_brute_pct = serverKpis ? serverKpis.marge_brute_pct : null

            const computed = {ca_total, ca_prev, nombre_commandes, panier_moyen, marge_brute_pct}
            return <KPIs kpis={computed} />
          })()}

          <div className="top-section">
            <div className="card main-chart">
              <h3>Évolution du CA (12 mois)</h3>
              {(() => {
                const prevYear = String(parseInt(year,10)-1)
                const thisArr = data.revenue_by_year && data.revenue_by_year[year] ? data.revenue_by_year[year] : (data.revenue && data.revenue.this_year ? data.revenue.this_year : [])
                const lastArr = data.revenue_by_year && data.revenue_by_year[prevYear] ? data.revenue_by_year[prevYear] : (data.revenue && data.revenue.last_year ? data.revenue.last_year : [])
                const series = {this_year: thisArr, last_year: lastArr}
                return <LineRevenue series={series} />
              })()}
            </div>

            <div className="side-charts">
              <div className="card">
                <h3>Top 5 catégories</h3>
                <TopCategories data={data.top_categories_by_year && data.top_categories_by_year[year] ? data.top_categories_by_year[year] : data.top_categories} />
              </div>
              <div className="card">
                <h3>Répartition géographique</h3>
                <GeoMap regions={data.regions_by_year && data.regions_by_year[year] ? data.regions_by_year[year] : data.regions} />
              </div>
            </div>
          </div>
        </>
      )}

      {tab==='commercial' && (
        <Dashboard2Commercial 
          data={data} 
          year={year}
          filterRegion={filterRegion}
          setFilterRegion={setFilterRegion}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          filterPeriod={filterPeriod}
          setFilterPeriod={setFilterPeriod}
        />
      )}

      {tab==='optimization' && (
        <Dashboard3Optimization data={data} />
      )}

      {tab==='performance' && (
        <Dashboard4Performance initialData={data} />
      )}
    </div>
  )
}

