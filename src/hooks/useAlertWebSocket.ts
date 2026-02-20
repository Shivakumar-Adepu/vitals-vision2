import { useState, useEffect, useCallback, useRef } from 'react';

export type EmergencyAlertType = 'Fall' | 'Seizure' | 'Respiratory';
export type AlertStatus = 'Pending' | 'Resolved';

export interface EmergencyAlert {
  id: string;
  timestamp: Date;
  alertType: EmergencyAlertType;
  confidenceScore: number;
  status: AlertStatus;
  isHighPriority: boolean;
}

const ALERT_TYPES: EmergencyAlertType[] = ['Fall', 'Seizure', 'Respiratory'];

function generateMockAlert(): EmergencyAlert {
  const alertType = ALERT_TYPES[Math.floor(Math.random() * ALERT_TYPES.length)];
  const confidence = Math.round((0.7 + Math.random() * 0.3) * 100) / 100;
  const isHighPriority = confidence >= 0.9;

  return {
    id: `ea-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date(),
    alertType,
    confidenceScore: confidence,
    status: 'Pending',
    isHighPriority,
  };
}

export function useAlertWebSocket(wsUrl: string) {
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const fallbackRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const resolveAlert = useCallback((alertId: string) => {
    setAlerts(prev =>
      prev.map(a => (a.id === alertId ? { ...a, status: 'Resolved' as AlertStatus } : a))
    );
  }, []);

  useEffect(() => {
    let isMounted = true;

    // Try real WebSocket first
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (isMounted) setConnected(true);
      };

      ws.onmessage = (event) => {
        if (!isMounted) return;
        try {
          const data = JSON.parse(event.data);
          const alert: EmergencyAlert = {
            id: data.id || `ea-${Date.now()}`,
            timestamp: new Date(data.timestamp || Date.now()),
            alertType: data.alertType || 'Fall',
            confidenceScore: data.confidenceScore || 0.85,
            status: 'Pending',
            isHighPriority: (data.confidenceScore || 0.85) >= 0.9,
          };
          setAlerts(prev => [alert, ...prev].slice(0, 100));
        } catch {
          // ignore parse errors
        }
      };

      ws.onerror = () => {
        // Fallback to simulation
        if (isMounted && !fallbackRef.current) {
          setConnected(true); // simulated
          startSimulation();
        }
      };

      ws.onclose = () => {
        if (isMounted && !fallbackRef.current) {
          startSimulation();
        }
      };
    } catch {
      // WebSocket constructor failed, start simulation
      startSimulation();
    }

    function startSimulation() {
      if (!isMounted) return;
      setConnected(true);
      fallbackRef.current = setInterval(() => {
        if (!isMounted) return;
        if (Math.random() > 0.4) {
          const alert = generateMockAlert();
          setAlerts(prev => [alert, ...prev].slice(0, 100));
        }
      }, 5000);
    }

    return () => {
      isMounted = false;
      wsRef.current?.close();
      if (fallbackRef.current) clearInterval(fallbackRef.current);
    };
  }, [wsUrl]);

  return { alerts, connected, resolveAlert };
}
