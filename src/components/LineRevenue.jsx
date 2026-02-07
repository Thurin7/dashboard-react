import React from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

function formatMonth(m){
  const d = new Date(m+"-01")
  return d.toLocaleString('fr-FR',{month:'short'})
}

export default function LineRevenue({series}){
  const data = series.this_year.map((s,i)=>({
    name: formatMonth(s.month),
    thisYear: s.value,
    lastYear: (series.last_year[i] && series.last_year[i].value) || null
  }))

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="thisYear" stroke="#1976d2" dot={false} />
        <Line type="monotone" dataKey="lastYear" stroke="#9e9e9e" dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}
