import React from 'react'

export default function SalesByRegion({regions}){
  if(!regions || regions.length===0) return <div style={{color:'#999',fontSize:14}}>Aucune donnée</div>

  // Générer objectifs fictifs (70% du CA actuel par région)
  const objectives = regions.map(r => ({region: r.region, objective: Math.round(r.value * 0.7)}))

  return (
    <table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}>
      <thead>
        <tr style={{background:'#f3f4f6',borderBottom:'2px solid #e5e7eb'}}>
          <th style={{padding:'10px 8px',textAlign:'left'}}>Région</th>
          <th style={{padding:'10px 8px',textAlign:'right'}}>CA réel</th>
          <th style={{padding:'10px 8px',textAlign:'right'}}>Objectif</th>
          <th style={{padding:'10px 8px',textAlign:'right'}}>Écart</th>
        </tr>
      </thead>
      <tbody>
        {regions.map((r, i) => {
          const obj = objectives[i]?.objective || 0
          const ecart = r.value - obj
          const isGood = ecart >= 0
          const bgColor = isGood ? '#ecfdf5' : '#fee2e2'
          const textColor = isGood ? '#059669' : '#dc2626'
          return (
            <tr key={r.region} style={{background:bgColor,borderBottom:'1px solid #e5e7eb'}}>
              <td style={{padding:'10px 8px'}}>{r.region}</td>
              <td style={{padding:'10px 8px',textAlign:'right',fontWeight:600}}>€ {Math.round(r.value).toLocaleString()}</td>
              <td style={{padding:'10px 8px',textAlign:'right'}}>€ {Math.round(obj).toLocaleString()}</td>
              <td style={{padding:'10px 8px',textAlign:'right',color:textColor,fontWeight:700}}>
                {isGood ? '+' : ''}€ {Math.round(ecart).toLocaleString()}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
