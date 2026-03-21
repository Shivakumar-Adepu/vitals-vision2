import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export type EmergencyAlertType = 'Fall' | 'Seizure' | 'Respiratory';
export type AlertStatus = 'Pending' | 'Resolved';

export interface EmergencyAlert {
  id: string;
  timestamp: Date;
  alertType: EmergencyAlertType;
  confidenceScore: number;
  status: AlertStatus;
  isHighPriority: boolean;
  roomNumber?: string;
  patientId?: string;
}

export function useRealtimeAlerts() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!user) return;

    supabase
      .from('alert_logs')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (data) {
          setAlerts(
            data.map((row) => ({
              id: row.id,
              timestamp: new Date(row.created_at),
              alertType: row.alert_type as EmergencyAlertType,
              confidenceScore: Number(row.confidence),
              status: row.status as AlertStatus,
              isHighPriority: row.is_high_priority,
              roomNumber: row.room_number ?? undefined,
              patientId: row.patient_id ?? undefined,
            }))
          );
        }
      });

    const channel = supabase
      .channel('alert-logs-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'alert_logs',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const row = payload.new as any;
            const alert: EmergencyAlert = {
              id: row.id,
              timestamp: new Date(row.created_at),
              alertType: row.alert_type,
              confidenceScore: Number(row.confidence),
              status: row.status,
              isHighPriority: row.is_high_priority,
              roomNumber: row.room_number ?? undefined,
              patientId: row.patient_id ?? undefined,
            };
            setAlerts((prev) => [alert, ...prev].slice(0, 100));
            
            // Show toast notification
            toast.error(`🚨 ${row.alert_type} Detected!`, {
              description: `Room ${row.room_number || 'Unknown'} — Confidence ${(Number(row.confidence) * 100).toFixed(0)}%`,
              duration: 10000,
            });

            // Browser notification
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification(`🚨 ${row.alert_type} Detected!`, {
                body: `Room ${row.room_number || 'Unknown'} — Confidence ${(Number(row.confidence) * 100).toFixed(0)}%`,
                tag: 'emergency-alert',
              });
            }
          } else if (payload.eventType === 'UPDATE') {
            const row = payload.new as any;
            setAlerts((prev) =>
              prev.map((a) =>
                a.id === row.id ? { ...a, status: row.status as AlertStatus } : a
              )
            );
          }
        }
      )
      .subscribe((status) => {
        setConnected(status === 'SUBSCRIBED');
      });

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const resolveAlert = useCallback(
    async (alertId: string) => {
      if (!user) return;
      await supabase
        .from('alert_logs')
        .update({ status: 'Resolved' as const, resolved_at: new Date().toISOString() })
        .eq('id', alertId)
        .eq('user_id', user.id);

      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, status: 'Resolved' as AlertStatus } : a))
      );
    },
    [user]
  );

  const createAlert = useCallback(
    async (
      alertType: EmergencyAlertType,
      confidence: number = 0.85,
      roomNumber?: string,
      patientId?: string
    ) => {
      if (!user) return;

      try {
        // Call edge function which handles notification + alert creation
        const { data: funcData, error: funcError } = await supabase.functions.invoke(
          'send-alert-notification',
          {
            body: {
              alert_type: alertType,
              confidence,
              room_number: roomNumber || 'ICU-101',
              user_id: user.id,
            },
          }
        );

        if (funcError) {
          console.warn('Edge function failed, creating alert directly:', funcError);
          // Fallback: create alert directly
          await supabase.from('alert_logs').insert({
            user_id: user.id,
            alert_type: alertType,
            confidence,
            is_high_priority: confidence >= 0.9,
            room_number: roomNumber || 'ICU-101',
            patient_id: patientId || `P-${Math.floor(Math.random() * 9000 + 1000)}`,
            status: 'Pending' as const,
          });
        }

        return funcData;
      } catch (err) {
        console.error('Alert creation error:', err);
        // Fallback
        await supabase.from('alert_logs').insert({
          user_id: user.id,
          alert_type: alertType,
          confidence,
          is_high_priority: confidence >= 0.9,
          room_number: roomNumber || 'ICU-101',
          patient_id: patientId || `P-${Math.floor(Math.random() * 9000 + 1000)}`,
          status: 'Pending' as const,
        });
      }
    },
    [user]
  );

  return { alerts, connected, resolveAlert, createAlert };
}
