import React from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export function PerformanceGauge({ data }) {
  if (!data?.performance_metrics || !data?.performance_timeline) {
    return <div className="card">Données de performance non disponibles</div>;
  }

  const { before, after } = data.performance_metrics;
  const timeline = data.performance_timeline || [];

  const improvement = ((before.loading_time_ms - after.loading_time_ms) / before.loading_time_ms * 100).toFixed(1);

  return (
    <div className="performance-section">
      <div className="performance-header">
        <h2>⚡ Performance System</h2>
        <div className="improvement-badge">
          <span className="badge-value">{improvement}%</span>
          <span className="badge-label">Amélioration</span>
        </div>
      </div>

      {/* Before/After Comparison */}
      <div className="performance-grid">
        <div className="performance-card before">
          <h3>❌ Avant Optimisation</h3>
          <div className="metric-row">
            <span>Temps de chargement:</span>
            <strong>{(before.loading_time_ms / 1000).toFixed(1)}s</strong>
          </div>
          <div className="metric-row">
            <span>Utilisation CPU:</span>
            <strong>{before.cpu_usage_pct}%</strong>
          </div>
          <div className="metric-row">
            <span>Mémoire utilisée:</span>
            <strong>{before.memory_mb}MB</strong>
          </div>
          <div className="metric-row">
            <span>Requêtes exécutées:</span>
            <strong>{before.queries_executed}</strong>
          </div>
          <div className="metric-row">
            <span>Temps DB:</span>
            <strong>{(before.database_queries_ms / 1000).toFixed(2)}s</strong>
          </div>
        </div>

        <div className="performance-card after">
          <h3>✅ Après Optimisation</h3>
          <div className="metric-row">
            <span>Temps de chargement:</span>
            <strong style={{ color: '#4CAF50' }}>{(after.loading_time_ms / 1000).toFixed(1)}s</strong>
          </div>
          <div className="metric-row">
            <span>Utilisation CPU:</span>
            <strong style={{ color: '#4CAF50' }}>{after.cpu_usage_pct}%</strong>
          </div>
          <div className="metric-row">
            <span>Mémoire utilisée:</span>
            <strong style={{ color: '#4CAF50' }}>{after.memory_mb}MB</strong>
          </div>
          <div className="metric-row">
            <span>Requêtes exécutées:</span>
            <strong style={{ color: '#4CAF50' }}>{after.queries_executed}</strong>
          </div>
          <div className="metric-row">
            <span>Temps DB:</span>
            <strong style={{ color: '#4CAF50' }}>{(after.database_queries_ms / 1000).toFixed(2)}s</strong>
          </div>
        </div>
      </div>

      {/* Timeline Chart */}
      <div className="chart-container">
        <h3>📈 Évolution de la Performance (par semaine)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={timeline}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis dataKey="semaine" stroke="#666" />
            <YAxis stroke="#666" />
            <Tooltip 
              formatter={(value) => `${(value / 1000).toFixed(1)}s`}
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #ddd' }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="loading_time_ms"
              stroke="#FF6B6B"
              strokeWidth={3}
              dot={{ fill: '#FF6B6B' }}
              activeDot={{ r: 6 }}
              name="Temps de chargement (ms)"
            />
            <Line
              type="monotone"
              dataKey={() => 5000}
              stroke="#4CAF50"
              strokeWidth={2}
              strokeDasharray="5 5"
              name="Objectif: 5000ms"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
