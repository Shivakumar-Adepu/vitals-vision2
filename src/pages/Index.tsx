import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Smartphone, Copy, Check, ExternalLink } from 'lucide-react';
import { Header } from '@/components/dashboard/Header';
import { StatusCards } from '@/components/dashboard/StatusCards';
import { LiveCameraFeed } from '@/components/dashboard/LiveCameraFeed';
import { AlertLog } from '@/components/dashboard/AlertLog';
import { VitalsChart } from '@/components/dashboard/VitalsChart';
import { EmergencyAlertLog } from '@/components/dashboard/EmergencyAlertLog';
import { useMockAI } from '@/hooks/useMockAI';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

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

  const [copied, setCopied] = useState(false);

  const handleFallDetected = () => {
    addAlert('fall');
  };

  const mobileUrl = `${window.location.origin}/alerts`;

  const handleCopy = () => {
    navigator.clipboard.writeText(mobileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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

          <div className="lg:col-span-1 space-y-6">
            <AlertLog alerts={alerts} />

            {/* Mobile Access QR Card */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-formal flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-primary" />
                  Mobile Monitoring Access
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Scan to open real-time monitoring on your mobile device
                </p>
                <div className="flex items-center gap-4">
                  <div className="bg-white p-2 rounded-lg">
                    <QRCodeSVG value={mobileUrl} size={96} />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Badge variant="outline" className="text-[10px]">
                      <ExternalLink className="h-3 w-3 mr-1" />
                      /alerts
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs gap-1"
                      onClick={handleCopy}
                    >
                      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copied ? 'Copied!' : 'Copy Link'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Real-Time Emergency Alert Monitoring */}
        <section className="mt-6">
          <EmergencyAlertLog />
        </section>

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
