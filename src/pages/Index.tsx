import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Activity, Shield } from 'lucide-react';
import { Header } from '@/components/dashboard/Header';
import { StatusCards } from '@/components/dashboard/StatusCards';
import { LiveCameraFeed } from '@/components/dashboard/LiveCameraFeed';
import { AlertLog } from '@/components/dashboard/AlertLog';
import { VitalsChart } from '@/components/dashboard/VitalsChart';
import { QRScanner } from '@/components/dashboard/QRScanner';
import { EmergencyAlertLog } from '@/components/dashboard/EmergencyAlertLog';
import { useMockAI } from '@/hooks/useMockAI';
import { useSkeletonHost } from '@/hooks/useRealtimeSkeletonStream';
import { Badge } from '@/components/ui/badge';
import { PageTransition, staggerItem } from '@/components/PageTransition';

const Index = () => {
  const {
    alerts,
    vitals,
    patientsMonitored,
    activeAlerts,
    systemHealth,
    currentStatus,
    addAlert,
  } = useMockAI();

  const [mobileSessionId] = useState(() => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase();
    }
    return Math.random().toString(36).slice(2, 12).toUpperCase();
  });

  const mobileUrl = useMemo(() => {
    if (typeof window === 'undefined') {
      return `/mobile-camera?session=${mobileSessionId}`;
    }
    return `${window.location.origin}/mobile-camera?session=${mobileSessionId}`;
  }, [mobileSessionId]);

  const { remotePose, isMobileConnected, lastSeenAt } = useSkeletonHost(mobileSessionId);

  const handleFallDetected = () => {
    addAlert('fall');
  };

  return (
    <div className="min-h-screen grid-bg" style={{ background: 'var(--gradient-surface)' }}>
      <Header />

      <PageTransition>
        <main className="container mx-auto px-4 py-8">
          {/* Title */}
          <motion.div variants={staggerItem} className="mb-8 flex items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10 neon-border">
                <Activity className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold font-formal gradient-text">
                  Command Center
                </h2>
                <p className="text-[10px] text-muted-foreground">Real-time patient monitoring dashboard</p>
              </div>
            </div>
            <div className="h-px flex-1 bg-gradient-to-r from-primary/20 to-transparent" />
            <Badge variant="outline" className="text-[10px] neon-border text-primary gap-1 animate-glow-pulse">
              <div className="w-1.5 h-1.5 rounded-full bg-success animate-status-pulse" />
              Live
            </Badge>
          </motion.div>

          {/* Status */}
          <motion.section variants={staggerItem} className="mb-8">
            <StatusCards
              patientsMonitored={patientsMonitored}
              activeAlerts={activeAlerts}
              systemHealth={systemHealth}
            />
          </motion.section>

          {/* Main grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <motion.div variants={staggerItem} className="lg:col-span-2 space-y-8">
              <LiveCameraFeed
                currentStatus={currentStatus}
                onFallDetected={handleFallDetected}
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

            <motion.div variants={staggerItem} className="lg:col-span-1 space-y-6">
              <AlertLog alerts={alerts} />
            </motion.div>
          </div>

          <motion.section variants={staggerItem} className="mt-8">
            <EmergencyAlertLog />
          </motion.section>

          <footer className="mt-12 text-center pb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card neon-border">
              <div className="w-1.5 h-1.5 rounded-full bg-success animate-status-pulse" />
              <p className="text-[10px] text-muted-foreground">
                Vitals-Vision AI — Non-invasive monitoring for Golden Hour response
              </p>
            </div>
          </footer>
        </main>
      </PageTransition>
    </div>
  );
};

export default Index;
