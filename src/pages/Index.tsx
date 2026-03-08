import { Header } from '@/components/dashboard/Header';
import { StatusCards } from '@/components/dashboard/StatusCards';
import { LiveCameraFeed } from '@/components/dashboard/LiveCameraFeed';
import { AlertLog } from '@/components/dashboard/AlertLog';
import { VitalsChart } from '@/components/dashboard/VitalsChart';
import { useMockAI } from '@/hooks/useMockAI';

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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6">
        <section className="mb-6">
          <StatusCards
            patientsMonitored={patientsMonitored}
            activeAlerts={activeAlerts}
            systemHealth={systemHealth}
          />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <LiveCameraFeed 
              currentStatus={currentStatus} 
              onFallDetected={handleFallDetected}
            />
            <VitalsChart vitals={vitals} currentStatus={currentStatus} />
          </div>

          <div className="lg:col-span-1">
            <AlertLog alerts={alerts} />
          </div>
        </div>

        <footer className="mt-8 text-center">
          <p className="text-xs text-muted-foreground font-formal">
            Vitals-Vision AI — Non-invasive monitoring system for Golden Hour emergency response
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            MediaPipe AI Pose Detection • Privacy-preserving skeleton mapping • Real-time vital signs analysis
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Index;
