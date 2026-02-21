import { Header } from '@/components/dashboard/Header';
import { StatusCards } from '@/components/dashboard/StatusCards';
import { LiveCameraFeed } from '@/components/dashboard/LiveCameraFeed';
import { AlertLog } from '@/components/dashboard/AlertLog';
import { VitalsChart } from '@/components/dashboard/VitalsChart';
import { useMockAI } from '@/hooks/useMockAI';
import { Link } from 'react-router-dom';
import { Smartphone, ExternalLink, AlertTriangle, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { QRCodeSVG } from 'qrcode.react';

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
            <LiveCameraFeed 
              currentStatus={currentStatus} 
              onFallDetected={handleFallDetected}
            />
            
            {/* Mobile Camera QR Code Card */}
            <Card className="bg-secondary/30 border-dashed">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <QrCode className="h-4 w-4 text-primary" />
                  Connect Mobile Camera
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-4">
                  <div className="bg-white p-2 rounded-lg shrink-0">
                    <QRCodeSVG
                      value={`${window.location.origin}/camera`}
                      size={120}
                      level="M"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground mb-3">
                      Scan this QR code with your mobile phone to instantly open the camera page for real-time AI pose detection monitoring.
                    </p>
                    <Link to="/camera" target="_blank">
                      <Button variant="outline" size="sm" className="flex items-center gap-2">
                        <ExternalLink className="h-4 w-4" />
                        Open Camera Page
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Emergency Alert Log Link */}
            <Card className="bg-secondary/30 border-dashed">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  Real-Time Emergency Alert Log
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-3">
                  Open the dedicated emergency alert monitoring page with live camera feed, WebSocket alerts, and real-time table.
                </p>
                <Link to="/alerts">
                  <Button variant="outline" size="sm" className="flex items-center gap-2">
                    <ExternalLink className="h-4 w-4" />
                    Open Alert Log
                  </Button>
                </Link>
              </CardContent>
            </Card>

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
            MediaPipe AI Pose Detection • Privacy-preserving skeleton mapping • Real-time vital signs analysis
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Index;
