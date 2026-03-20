import { useState, useEffect } from 'react';
import { Header } from '@/components/dashboard/Header';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { AlertSummaryCards } from '@/components/analytics/AlertSummaryCards';
import { VitalsHistoryChart } from '@/components/analytics/VitalsHistoryChart';
import { FallHistoryChart } from '@/components/analytics/FallHistoryChart';
import { EmergencyTimeline } from '@/components/analytics/EmergencyTimeline';
import { PatientTimeline } from '@/components/dashboard/PatientTimeline';
import { PageTransition, staggerItem } from '@/components/PageTransition';
import { BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';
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
        supabase.from('alert_logs').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(200),
        supabase.from('vitals_history').select('*').eq('user_id', user.id).order('timestamp', { ascending: true }).limit(500),
      ]);
      if (alertRes.data) setAlerts(alertRes.data);
      if (vitalsRes.data) setVitals(vitalsRes.data);
      setLoading(false);
    };

    fetchData();
  }, [user]);

  return (
    <div className="min-h-screen grid-bg" style={{ background: 'var(--gradient-surface)' }}>
      <Header />
      <PageTransition>
        <main className="container mx-auto px-4 py-6">
          <motion.div variants={staggerItem} className="mb-6 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 neon-border">
              <BarChart3 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-formal gradient-text">Analytics & History</h2>
              <p className="text-[10px] text-muted-foreground/50">Historical data analysis and trends</p>
            </div>
            <div className="h-px flex-1 bg-gradient-to-r from-primary/20 to-transparent" />
          </motion.div>

          <AlertSummaryCards alerts={alerts} loading={loading} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <VitalsHistoryChart vitals={vitals} loading={loading} />
            <FallHistoryChart alerts={alerts} loading={loading} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <EmergencyTimeline alerts={alerts} loading={loading} />
            <PatientTimeline />
          </div>
        </main>
      </PageTransition>
    </div>
  );
}
