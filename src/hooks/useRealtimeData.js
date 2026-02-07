import { useEffect, useState, useCallback } from 'react';

/**
 * Hook personnalisé pour WebSocket temps réel
 * Se connecte au serveur WebSocket et met à jour les données en temps réel
 */
export function useRealtimeData(wsUrl = 'ws://localhost:3001') {
  const [data, setData] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [newCommandes, setNewCommandes] = useState([]);
  const [connectionError, setConnectionError] = useState(null);

  useEffect(() => {
    let ws;
    let reconnectTimer;

    // Ne pas se connecter si l'URL est null
    if (!wsUrl) {
      setIsConnected(false);
      return;
    }

    const connectWebSocket = () => {
      try {
        ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          console.log('✅ Connecté au serveur WebSocket');
          setIsConnected(true);
          setConnectionError(null);
        };

        ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);

            if (message.type === 'initial') {
              // Données initiales
              console.log('📦 Données initiales reçues');
              setData(message.data);
              setLastUpdate(message.timestamp);
            } else if (message.type === 'new_commande') {
              // Nouvelle commande
              console.log('📬 Nouvelle commande reçue:', message.commande.commande_id);
              setNewCommandes((prev) => [message.commande, ...prev]);
              setLastUpdate(message.timestamp);

              // Mettre à jour les données
              setData((prevData) => {
                if (!prevData) return prevData;
                const updated = { ...prevData };
                if (!updated.orders) updated.orders = [];
                updated.orders = [message.commande, ...updated.orders];
                if (updated.orders.length > 1000) {
                  updated.orders = updated.orders.slice(0, 1000);
                }
                return updated;
              });
            } else if (message.type === 'kpi_update') {
              // Mise à jour KPI
              console.log('📊 KPI mis à jour');
              const currentYear = new Date().getFullYear().toString();
              setData((prevData) => {
                if (!prevData) return prevData;
                const updated = { ...prevData };
                if (!updated.kpis_by_year) updated.kpis_by_year = {};
                updated.kpis_by_year[currentYear] = message.kpis;
                return updated;
              });
              setLastUpdate(message.timestamp);
            }
          } catch (err) {
            console.error('Erreur parsing message:', err);
          }
        };

        ws.onerror = (error) => {
          console.error('❌ Erreur WebSocket:', error);
          setConnectionError('Erreur de connexion au serveur WebSocket');
          setIsConnected(false);
        };

        ws.onclose = () => {
          console.log('🔌 Déconnecté du serveur WebSocket');
          setIsConnected(false);

          // Reconnecter après 3 secondes
          reconnectTimer = setTimeout(() => {
            console.log('🔄 Tentative de reconnexion...');
            connectWebSocket();
          }, 3000);
        };
      } catch (err) {
        console.error('Erreur connexion WebSocket:', err);
        setConnectionError('Impossible de se connecter au serveur WebSocket');
        setIsConnected(false);
      }
    };

    connectWebSocket();

    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }, [wsUrl]);

  const clearNewCommandes = useCallback(() => {
    setNewCommandes([]);
  }, []);

  return {
    data,
    isConnected,
    lastUpdate,
    newCommandes,
    connectionError,
    clearNewCommandes,
  };
}
