import React from 'react'

export default function Funnel({orders}){
  const counts = {"En cours":0, "Expédiée":0, "Livrée":0}
  
  (orders||[]).forEach(o=>{
    const s = (o.statut||'').toString().toLowerCase()
    if(s.includes('en cours')) counts['En cours']++
    else if(s.includes('expédi')) counts['Expédiée']++
    else if(s.includes('livr')) counts['Livrée']++
  })

  const total = counts['En cours']+counts['Expédiée']+counts['Livrée'] || 1

  return (
    <div>
      <div style={{display:'flex',flexDirection:'column',gap:12}}>
        {['En cours','Expédiée','Livrée'].map((k,i)=>{
          const pct = total>0 ? Math.round(counts[k]/total*100) : 0
          const colors = ['#f59e0b','#3b82f6','#10b981']
          return (
            <div key={k}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:6}}>
                <div style={{fontWeight:600}}>{k}</div>
                <div style={{color:'#666'}}>{counts[k]} ({pct}%)</div>
              </div>
              <div style={{height:16,background:'#e5e7eb',borderRadius:8,overflow:'hidden'}}>
                <div style={{width:`${pct}%`,height:'100%',background:colors[i],transition:'width 0.3s'}} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
