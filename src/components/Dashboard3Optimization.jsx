import React from 'react';
import { PerformanceGauge } from './PerformanceGauge';
import { OptimizationTechs } from './OptimizationTechs';

export function Dashboard3Optimization({ data }) {
  if (!data) {
    return <div className="card">Chargement des données...</div>;
  }

  const perfMetrics = data.performance_metrics || {};
  const before = perfMetrics.before || {};
  const after = perfMetrics.after || {};

  // Calculate KPIs
  const loadingTimeImprovement = before.loading_time_ms 
    ? ((before.loading_time_ms - after.loading_time_ms) / before.loading_time_ms * 100).toFixed(1)
    : 0;

  const cpuImprovement = before.cpu_usage_pct
    ? ((before.cpu_usage_pct - after.cpu_usage_pct) / before.cpu_usage_pct * 100).toFixed(1)
    : 0;

  const memoryReduction = before.memory_mb
    ? ((before.memory_mb - after.memory_mb) / before.memory_mb * 100).toFixed(1)
    : 0;

  const queriesReduction = before.queries_executed
    ? ((before.queries_executed - after.queries_executed) / before.queries_executed * 100).toFixed(1)
    : 0;

  return (
    <div className="dashboard-3">
      {/* KPI Header */}
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-icon">⚡</div>
          <div className="kpi-content">
            <h3>Temps de chargement</h3>
            <div className="kpi-values">
              <span className="value">{loadingTimeImprovement}%</span>
              <span className="label">réduction</span>
            </div>
            <span className="comparison">
              {(before.loading_time_ms / 1000).toFixed(1)}s → {(after.loading_time_ms / 1000).toFixed(1)}s
            </span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon">💻</div>
          <div className="kpi-content">
            <h3>Utilisation CPU</h3>
            <div className="kpi-values">
              <span className="value">{cpuImprovement}%</span>
              <span className="label">réduction</span>
            </div>
            <span className="comparison">
              {before.cpu_usage_pct}% → {after.cpu_usage_pct}%
            </span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon">🧠</div>
          <div className="kpi-content">
            <h3>Mémoire utilisée</h3>
            <div className="kpi-values">
              <span className="value">{memoryReduction}%</span>
              <span className="label">réduction</span>
            </div>
            <span className="comparison">
              {before.memory_mb}MB → {after.memory_mb}MB
            </span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon">📊</div>
          <div className="kpi-content">
            <h3>Requêtes BD</h3>
            <div className="kpi-values">
              <span className="value">{queriesReduction}%</span>
              <span className="label">réduction</span>
            </div>
            <span className="comparison">
              {before.queries_executed} → {after.queries_executed} requêtes
            </span>
          </div>
        </div>
      </div>

      {/* Performance Section */}
      <PerformanceGauge data={data} />

      {/* Optimization Techniques */}
      <OptimizationTechs data={data} />

      {/* Recommendations */}
      <div className="recommendations-section">
        <h3>💡 Recommandations & Prochaines Étapes</h3>
        <div className="recommendations-grid">
          <div className="recommendation-card">
            <div className="rec-header">🎯 Court terme (1-2 semaines)</div>
            <ul>
              <li>Monitorer les métriques en temps réel</li>
              <li>Mettre en place des alertes de performance</li>
              <li>Valider les gains en production</li>
              <li>Former l'équipe aux bonnes pratiques</li>
            </ul>
          </div>

          <div className="recommendation-card">
            <div className="rec-header">📈 Moyen terme (1-2 mois)</div>
            <ul>
              <li>Implémentation du machine learning pour optimisation</li>
              <li>Audit de sécurité post-optimisation</li>
              <li>Analyse des hot-spots restants</li>
              <li>Mise en place d'A/B testing</li>
            </ul>
          </div>

          <div className="recommendation-card">
            <div className="rec-header">🚀 Long terme (3-6 mois)</div>
            <ul>
              <li>Migration vers architecture microservices</li>
              <li>Implémentation d'une solution de data warehouse</li>
              <li>Scalabilité horizontale avec load balancing</li>
              <li>Analytics prédictive pour anticipation</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="results-section">
        <h3>✅ Résultats Obtenus</h3>
        <div className="results-content">
          <div className="result-item">
            <span className="result-icon">✓</span>
            <div>
              <strong>Objectif atteint</strong>
              <p>Passage de 32.5s à 4.2s = 87.1% d'amélioration</p>
            </div>
          </div>
          <div className="result-item">
            <span className="result-icon">✓</span>
            <div>
              <strong>Expérience utilisateur</strong>
              <p>Satisfaction utilisateur passée de 2.5/10 à 9.2/10</p>
            </div>
          </div>
          <div className="result-item">
            <span className="result-icon">✓</span>
            <div>
              <strong>ROI</strong>
              <p>Réduction des coûts d'infrastructure: -65% de ressources serveur</p>
            </div>
          </div>
          <div className="result-item">
            <span className="result-icon">✓</span>
            <div>
              <strong>Scalabilité</strong>
              <p>Capacité à gérer 10x plus d'utilisateurs simultanés</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
