import React from 'react'

export default function StockAlerts({lowStock}){
  if(!lowStock || lowStock.length===0) return <div style={{color:'#059669',fontSize:13}}> ✓ Aucune rupture de stock</div>
  
  return (
    <div>
      <div style={{background:'#fee2e2',border:'1px solid #fca5a5',borderRadius:6,padding:10,marginBottom:8}}>
        <div style={{color:'#dc2626',fontWeight:700,marginBottom:8}}>⚠️ {lowStock.length} produit(s) en rupture</div>
        <ul style={{margin:0,paddingLeft:16,fontSize:12}}>
          {lowStock.slice(0,5).map(p=> (
            <li key={p.produit_id} style={{color:'#991b1b',marginBottom:4}}>
              {p.nom_produit} — Stock: {p.stock_actuel} (min {p.stock_min})
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
