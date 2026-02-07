import React, { useEffect, useState } from 'react';

/**
 * Composant pour afficher les notifications de nouvelles commandes
 */
export function RealtimeNotifications({ newCommandes, isConnected }) {
  const [displayedCommandes, setDisplayedCommandes] = useState([]);

  useEffect(() => {
    if (newCommandes.length > 0) {
      const latest = newCommandes[0];
      setDisplayedCommandes((prev) => [latest, ...prev].slice(0, 5));

      // Retirer la notification après 10 secondes
      const timer = setTimeout(() => {
        setDisplayedCommandes((prev) => prev.slice(1));
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, [newCommandes]);

  return (
    <div className="realtime-notifications">
      {/* Statut de connexion */}
      <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
        <span className="status-dot"></span>
        {isConnected ? 'En temps réel' : 'Mode offline'}
      </div>

      {/* Notifications */}
      {displayedCommandes.map((cmd, idx) => (
        <div key={idx} className="notification notification-enter">
          <div className="notification-icon">🔔</div>
          <div className="notification-content">
            <div className="notification-title">Nouvelle commande</div>
            <div className="notification-detail">
              {cmd.client_nom} • €{cmd.montant_ht.toFixed(2)}
            </div>
            <div className="notification-region">{cmd.region}</div>
          </div>
          <div className={`notification-status status-${cmd.statut.toLowerCase()}`}>
            {cmd.statut}
          </div>
        </div>
      ))}
    </div>
  );
}
