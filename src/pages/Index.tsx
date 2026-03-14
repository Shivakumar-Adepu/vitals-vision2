import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Header } from '@/components/dashboard/Header';
import { StatusCards } from '@/components/dashboard/StatusCards';
import { LiveCameraFeed } from '@/components/dashboard/LiveCameraFeed';
import { AlertLog } from '@/components/dashboard/AlertLog';
import { VitalsChart } from '@/components/dashboard/VitalsChart';
import { QRScanner } from '@/components/dashboard/QRScanner';
import { EmergencyAlertLog } from '@/components/dashboard/EmergencyAlertLog';
import { useMockAI } from '@/hooks/useMockAI';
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

  const handleFallDetected = () => {
    addAlert('fall');
  };

  const handleDeviceConnected = (url: string) => {
    console.log('Mobile device connected:', url);
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--gradient-surface)' }}>
      <Header />
      
      <PageTransition>
        <main className="container mx-auto px-4 py-8">
          {/* Welcome Banner */}
          <motion.div variants={staggerItem} className="mb-8 flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold font-formal gradient-text">
                Monitoring Dashboard
              </h2>
            </div>
            <div className="h-px flex-1 bg-gradient-to-r from-primary/20 to-transparent" />
            <Badge variant="outline" className="text-[10px] border-primary/20 text-primary">
              Live
            </Badge>
          </motion.div>

          <motion.section variants={staggerItem} className="mb-8">
            <StatusCards
              patientsMonitored={patientsMonitored}
              activeAlerts={activeAlerts}
              systemHealth={systemHealth}
            />
          </motion.section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <motion.div variants={staggerItem} className="lg:col-span-2 space-y-8">
              <LiveCameraFeed 
                currentStatus={currentStatus} 
                onFallDetected={handleFallDetected}
              />
              
              {/* QR Scanner above Vitals */}
              <QRScanner onDeviceConnected={handleDeviceConnected} />
              
              <VitalsChart vitals={vitals} currentStatus={currentStatus} />
            </motion.div>

            <motion.div variants={staggerItem} className="lg:col-span-1 space-y-6">
              <AlertLog alerts={alerts} />
            </motion.div>
          </div>

          {/* Real-Time Emergency Alert Monitoring */}
          <motion.section variants={staggerItem} className="mt-8">
            <EmergencyAlertLog />
          </motion.section>

          <footer className="mt-12 text-center pb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card/60 backdrop-blur-sm border border-border/30">
              <div className="w-1.5 h-1.5 rounded-full bg-success animate-status-pulse" />
              <p className="text-xs text-muted-foreground font-formal">
                Vitals-Vision AI — Non-invasive monitoring for Golden Hour response
              </p>
            </div>
            <p className="text-[10px] text-muted-foreground/60 mt-2">
              MediaPipe AI Pose Detection • Privacy-preserving skeleton mapping • Real-time vital signs
            </p>
          </footer>
        </main>
      </PageTransition>
    </div>
  );
};

export default Index;
