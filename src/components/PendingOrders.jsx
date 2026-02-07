import React from 'react'

export default function PendingOrders({orders}){
  const pending = (orders||[]).filter(o=> (o.statut||'').toLowerCase().includes('en cours')).slice(0,20)
  
  if(pending.length===0) return <div style={{color:'#059669',fontSize:13}}>✓ Aucune commande en attente</div>
  
  return (
    <div style={{overflowX:'auto'}}>
      <table style={{width:'100%',borderCollapse:'collapse',fontSize:12}}>
        <thead>
          <tr style={{background:'#f3f4f6',borderBottom:'2px solid #e5e7eb'}}>
            <th style={{padding:'8px',textAlign:'left'}}>Commande</th>
            <th style={{padding:'8px',textAlign:'left'}}>Client</th>
            <th style={{padding:'8px',textAlign:'left'}}>Date</th>
            <th style={{padding:'8px',textAlign:'right'}}>Montant</th>
          </tr>
        </thead>
        <tbody>
          {pending.map(o=> (
            <tr key={o.commande_id} style={{borderBottom:'1px solid #e5e7eb'}}>
              <td style={{padding:'8px'}}>{o.commande_id}</td>
              <td style={{padding:'8px'}}>{o.client_id}</td>
              <td style={{padding:'8px'}}>{o.date}</td>
              <td style={{padding:'8px',textAlign:'right',fontWeight:600}}>€ {Math.round(o.montant_ht).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
