import React from 'react';

export function OptimizationTechs({ data }) {
  if (!data?.optimization_techniques) {
    return <div className="card">Données d'optimisation non disponibles</div>;
  }

  const techniques = data.optimization_techniques || [];
  const totalTimeRef = 32500;

  return (
    <div className="optimization-section">
      <h3>🔧 Techniques d'Optimisation Appliquées</h3>
      
      <div className="techniques-grid">
        {techniques.map((tech, idx) => (
          <div key={idx} className="technique-card">
            <div className="technique-header">
              <h4>{tech.name}</h4>
              <span className={`status-badge ${tech.status.toLowerCase()}`}>
                {tech.status}
              </span>
            </div>

            <div className="technique-metrics">
              <div className="metric">
                <span className="label">Impact:</span>
                <span className="value">{tech.impact_pct}%</span>
              </div>
              <div className="metric">
                <span className="label">Temps économisé:</span>
                <span className="value">{(tech.time_saved_ms / 1000).toFixed(2)}s</span>
              </div>
              <div className="metric">
                <span className="label">Difficulté:</span>
                <span className={`difficulty ${tech.difficulty.toLowerCase().replace(' ', '')}`}>
                  {tech.difficulty}
                </span>
              </div>
            </div>

            {/* Impact bar */}
            <div className="impact-bar">
              <div
                className="impact-fill"
                style={{
                  width: `${tech.impact_pct}%`,
                  backgroundColor: tech.impact_pct > 30 ? '#4CAF50' : tech.impact_pct > 15 ? '#FFC107' : '#2196F3'
                }}
              />
              <span className="impact-label">{tech.impact_pct}%</span>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="optimization-summary">
        <h4>📊 Résumé Global</h4>
        <div className="summary-stats">
          <div className="stat">
            <span className="stat-label">Techniques appliquées:</span>
            <span className="stat-value">{techniques.length}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Impact total:</span>
            <span className="stat-value">{techniques.reduce((sum, t) => sum + t.impact_pct, 0)}%</span>
          </div>
          <div className="stat">
            <span className="stat-label">Temps économisé:</span>
            <span className="stat-value">{(techniques.reduce((sum, t) => sum + t.time_saved_ms, 0) / 1000).toFixed(1)}s</span>
          </div>
        </div>
      </div>
    </div>
  );
}
