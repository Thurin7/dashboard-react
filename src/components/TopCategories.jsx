import React from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export default function TopCategories({data}){
  // horizontal bar: recharts uses layout="vertical"
  return (
    <div style={{height:200}}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{left:20}}>
          <XAxis type="number" hide />
          <YAxis dataKey="category" type="category" width={120} />
          <Tooltip formatter={(v)=>`€ ${v.toLocaleString()}`} />
          <Bar dataKey="value" fill="#1976d2" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
