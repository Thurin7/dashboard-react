import React, { useState } from 'react'

export default function GeoMap({regions}){
  const [hover, setHover] = useState(null)

  if(!regions || regions.length===0) return (
    <div className="map-placeholder">Pas de données régionales pour cette année</div>
  )

  // build map from region data
  const regionMap = {}
  regions.forEach(r=> regionMap[r.region]=r.value)

  const values = Object.values(regionMap)
  const minVal = Math.min(...values)
  const maxVal = Math.max(...values)
  const total = values.reduce((s,v)=>s+v, 0)

  // color scale: light blue to dark blue
  const getColor = v => {
    const norm = (v - minVal) / (maxVal - minVal || 1)
    const hsl = [210, 60, Math.round(90 - norm*50)]
    return `hsl(${hsl[0]},${hsl[1]}%,${hsl[2]}%)`
  }

  const regionList = Object.entries(regionMap).sort((a,b)=>b[1]-a[1])

  // Simple SVG map of France with regions (choropleth without external deps)
  const regionCircles = [
    {name: 'Bretagne', x: 80, y: 100},
    {name: 'Normandie', x: 150, y: 80},
    {name: 'Hauts-de-France', x: 180, y: 40},
    {name: 'Grand Est', x: 250, y: 70},
    {name: 'Bourgogne-Franche-Comté', x: 200, y: 130},
    {name: 'Pays de la Loire', x: 120, y: 120},
    {name: 'Centre-Val de Loire', x: 160, y: 130},
    {name: 'Île-de-France', x: 180, y: 100},
    {name: 'Auvergne-Rhône-Alpes', x: 200, y: 160},
    {name: 'Nouvelle-Aquitaine', x: 100, y: 160},
    {name: 'Occitanie', x: 140, y: 200},
    {name: 'Provence-Alpes-Côte d\'Azur', x: 220, y: 190}
  ]

  return (
    <div>
      <div style={{position:'relative',marginBottom:16}}>
        <svg width="100%" viewBox="0 0 300 240" style={{background:'#fafbfc',border:'1px solid #e5e7eb',borderRadius:8}}>
          {regionCircles.map(({name, x, y})=>{
            const val = regionMap[name] || 0
            const color = getColor(val)
            const radius = 12
            return (
              <g key={name}>
                <circle
                  cx={x}
                  cy={y}
                  r={radius}
                  fill={color}
                  stroke="#fff"
                  strokeWidth="1"
                  onMouseEnter={()=>val>0&&setHover({name,val})}
                  onMouseLeave={()=>setHover(null)}
                  style={{cursor: val>0?'pointer':'default',filter: hover?.name===name? 'brightness(0.85)' : 'brightness(1)',transition:'filter 0.2s'}}
                />
                <text x={x} y={y+radius+12} fontSize="9" textAnchor="middle" fill="#1f2937" style={{pointerEvents:'none'}}>{name.substring(0,8)}</text>
              </g>
            )
          })}
        </svg>

        {/* tooltip */}
        {hover && (
          <div style={{position:'absolute',top:20,right:20,background:'#fff',border:'1px solid #e5e7eb',padding:'10px 12px',borderRadius:6,fontSize:12,boxShadow:'0 4px 12px rgba(0,0,0,0.08)',zIndex:10}}>
            <div style={{fontWeight:700,marginBottom:4}}>{hover.name}</div>
            <div style={{color:'#1f77b4',fontWeight:600}}>€ {Math.round(hover.val).toLocaleString()}</div>
            <div style={{color:'#6b7280',fontSize:11}}>{Math.round(hover.val/total*100)}% du total</div>
          </div>
        )}
      </div>

      {/* legend */}
      <div>
        <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:8}}>
          <div style={{fontSize:11,color:'#6b7280'}}>Faible</div>
          <div style={{display:'flex',height:20}}>
            {[0,0.25,0.5,0.75,1].map(n=>(
              <div key={n} style={{flex:1,background:getColor(minVal + (maxVal-minVal)*n),borderRight:'1px solid #fff'}} />
            ))}
          </div>
          <div style={{fontSize:11,color:'#6b7280'}}>Élevé</div>
          <div style={{marginLeft:'auto',fontSize:12,color:'#1f2937',fontWeight:600}}>Total: € {total.toLocaleString()}</div>
        </div>
      </div>

      {/* table: rank by region */}
      <table style={{width:'100%',marginTop:12,fontSize:12,borderCollapse:'collapse'}}>
        <tbody>
          {regionList.slice(0,5).map(([name,val],i)=>(
            <tr key={name} style={{borderTop:i===0?'1px solid #e5e7eb':''}}>
              <td style={{padding:'6px 0',color:'#6b7280'}}>{i+1}.</td>
              <td style={{padding:'6px 8px'}}>{name}</td>
              <td style={{padding:'6px 0',textAlign:'right',fontWeight:600,color:'#1f77b4'}}>€ {Math.round(val).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

