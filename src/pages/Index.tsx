import { Header } from '@/components/dashboard/Header';
import { StatusCards } from '@/components/dashboard/StatusCards';
import { CameraFeed } from '@/components/dashboard/CameraFeed';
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
  } = useMockAI();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6">
        {/* Status Cards */}
        <section className="mb-6">
          <StatusCards
            patientsMonitored={patientsMonitored}
            activeAlerts={activeAlerts}
            systemHealth={systemHealth}
          />
        </section>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Camera Feed - Takes 2 columns */}
          <div className="lg:col-span-2 space-y-6">
            <CameraFeed currentStatus={currentStatus} />
            <VitalsChart vitals={vitals} currentStatus={currentStatus} />
          </div>

          {/* Alert Log Sidebar */}
          <div className="lg:col-span-1">
            <AlertLog alerts={alerts} />
          </div>
        </div>

        {/* Footer Note */}
        <footer className="mt-8 text-center">
          <p className="text-xs text-muted-foreground font-formal">
            Vitals-Vision AI — Non-invasive monitoring system for Golden Hour emergency response
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            CNN-LSTM based fall detection • Privacy-preserving skeleton mapping • Real-time vital signs analysis
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Index;
