import { useState, useEffect } from 'react';
import { Header } from '@/components/dashboard/Header';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertSummaryCards } from '@/components/analytics/AlertSummaryCards';
import { VitalsHistoryChart } from '@/components/analytics/VitalsHistoryChart';
import { FallHistoryChart } from '@/components/analytics/FallHistoryChart';
import { EmergencyTimeline } from '@/components/analytics/EmergencyTimeline';
import type { Tables } from '@/integrations/supabase/types';

export default function Analytics() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<Tables<'alert_logs'>[]>([]);
  const [vitals, setVitals] = useState<Tables<'vitals_history'>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const [alertRes, vitalsRes] = await Promise.all([
        supabase
          .from('alert_logs')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(200),
        supabase
          .from('vitals_history')
          .select('*')
          .eq('user_id', user.id)
          .order('timestamp', { ascending: true })
          .limit(500),
      ]);

      if (alertRes.data) setAlerts(alertRes.data);
      if (vitalsRes.data) setVitals(vitalsRes.data);
      setLoading(false);
    };

    fetchData();
  }, [user]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <h2 className="text-2xl font-bold font-formal mb-6">Analytics & Vitals History</h2>

        <AlertSummaryCards alerts={alerts} loading={loading} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <VitalsHistoryChart vitals={vitals} loading={loading} />
          <FallHistoryChart alerts={alerts} loading={loading} />
        </div>

        <div className="mt-6">
          <EmergencyTimeline alerts={alerts} loading={loading} />
        </div>
      </main>
    </div>
  );
}
