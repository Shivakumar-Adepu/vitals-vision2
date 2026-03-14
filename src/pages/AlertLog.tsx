import { Header } from '@/components/dashboard/Header';
import { EmergencyAlertLog } from '@/components/dashboard/EmergencyAlertLog';
import { NotificationContacts } from '@/components/dashboard/NotificationContacts';

const AlertLogPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <EmergencyAlertLog />
          </div>
          <div className="lg:col-span-1">
            <NotificationContacts />
          </div>
        </div>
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
