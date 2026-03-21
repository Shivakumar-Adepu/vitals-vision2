import { useMemo, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import { Header } from '@/components/dashboard/Header';
import { StatusCards } from '@/components/dashboard/StatusCards';
import { LiveCameraFeed } from '@/components/dashboard/LiveCameraFeed';
import { AlertLog } from '@/components/dashboard/AlertLog';
import { VitalsChart } from '@/components/dashboard/VitalsChart';
import { QRScanner } from '@/components/dashboard/QRScanner';
import { EmergencyAlertLog } from '@/components/dashboard/EmergencyAlertLog';
import { PatientTimeline } from '@/components/dashboard/PatientTimeline';
import { useMockAI } from '@/hooks/useMockAI';
import { useSkeletonHost } from '@/hooks/useRealtimeSkeletonStream';
import { useRealtimeAlerts } from '@/hooks/useRealtimeAlerts';
import { Badge } from '@/components/ui/badge';
import { PageTransition, staggerItem } from '@/components/PageTransition';
import type { AdvancedDetectionResult } from '@/hooks/useAdvancedAIDetection';

const Index = () => {
  const {
    alerts, vitals, patientsMonitored, activeAlerts,
    systemHealth, currentStatus, addAlert,
  } = useMockAI();

  const { createAlert } = useRealtimeAlerts();

  const [mobileSessionId] = useState(() => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase();
    }
    return Math.random().toString(36).slice(2, 12).toUpperCase();
  });

  const mobileUrl = useMemo(() => {
    if (typeof window === 'undefined') return `/mobile-camera?session=${mobileSessionId}`;
    return `${window.location.origin}/mobile-camera?session=${mobileSessionId}`;
  }, [mobileSessionId]);

  const { remotePose, isMobileConnected, lastSeenAt } = useSkeletonHost(mobileSessionId);

  const handleAIResult = useCallback((result: AdvancedDetectionResult) => {
    if (result.isEmergency && result.problems.length > 0) {
      const alertType = result.problems.includes('fall') ? 'Fall' as const :
                        result.problems.includes('seizure') ? 'Seizure' as const : 'Respiratory' as const;
      createAlert(alertType, result.confidence, 'ICU-101');
    }
  }, [createAlert]);

  return (
    <div className="min-h-screen grid-bg" style={{ background: 'var(--gradient-surface)' }}>
      <Header />
      <PageTransition>
        <main className="container mx-auto px-4 py-6">
          <motion.div variants={staggerItem} className="mb-6 flex items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10 neon-border">
                <Activity className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold font-formal gradient-text">Command Center</h2>
                <p className="text-[10px] text-muted-foreground/50">Multi-AI patient monitoring • Fall • Seizure • Respiratory • Vitals</p>
              </div>
            </div>
            <div className="h-px flex-1 bg-gradient-to-r from-primary/20 to-transparent" />
            <Badge variant="outline" className="text-[10px] neon-border text-primary gap-1 animate-glow-pulse">
              <div className="w-1.5 h-1.5 rounded-full bg-success animate-status-pulse" />
              Live
            </Badge>
          </motion.div>

          <motion.section variants={staggerItem} className="mb-6">
            <StatusCards
              patientsMonitored={patientsMonitored}
              activeAlerts={activeAlerts}
              systemHealth={systemHealth}
            />
          </motion.section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <motion.div variants={staggerItem} className="lg:col-span-2 space-y-5">
              <LiveCameraFeed
                currentStatus={currentStatus}
                onFallDetected={() => addAlert('fall')}
                onAIResult={handleAIResult}
                remotePose={remotePose ?? undefined}
                mobileConnected={isMobileConnected}
              />
              <QRScanner
                sessionId={mobileSessionId}
                mobileUrl={mobileUrl}
                isMobileConnected={isMobileConnected}
                lastSeenAt={lastSeenAt}
              />
              <VitalsChart vitals={vitals} currentStatus={currentStatus} />
            </motion.div>

            <motion.div variants={staggerItem} className="space-y-4">
              <AlertLog alerts={alerts} />
              <PatientTimeline sessionId={mobileSessionId} roomNumber="ICU-101" compact />
            </motion.div>
          </div>

          <motion.section variants={staggerItem} className="mt-6">
            <EmergencyAlertLog />
          </motion.section>

          <footer className="mt-10 text-center pb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card neon-border">
              <div className="w-1.5 h-1.5 rounded-full bg-success animate-status-pulse" />
              <p className="text-[9px] text-muted-foreground/40">
                Vitals-Vision AI — Non-invasive multi-AI monitoring
              </p>
            </div>
          </footer>
        </main>
      </PageTransition>
    </div>
  );
};

export default Index;
