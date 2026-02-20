import { Header } from '@/components/dashboard/Header';
import { EmergencyAlertLog } from '@/components/dashboard/EmergencyAlertLog';

const AlertLogPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <EmergencyAlertLog />
        <footer className="mt-8 text-center">
          <p className="text-xs text-muted-foreground font-formal">
            Vitals-Vision AI — Real-Time Emergency Alert Monitoring
          </p>
        </footer>
      </main>
    </div>
  );
};

export default AlertLogPage;
