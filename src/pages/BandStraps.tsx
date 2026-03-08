import { Header } from '@/components/dashboard/Header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Watch, Bluetooth, Signal, Battery } from 'lucide-react';

const mockDevices = [
  { id: 'BS-001', name: 'Ward-A Wristband', battery: 87, signal: 'Strong', status: 'Connected' },
  { id: 'BS-002', name: 'ICU-101 Wristband', battery: 42, signal: 'Medium', status: 'Connected' },
  { id: 'BS-003', name: 'ER-05 Wristband', battery: 15, signal: 'Weak', status: 'Low Battery' },
];

export default function BandStraps() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <h2 className="text-2xl font-bold font-formal mb-2">Band Straps & Wearables</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Manage connected wearable devices for vitals data collection. This feature is under development.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockDevices.map(device => (
            <Card key={device.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-formal text-base flex items-center gap-2">
                    <Watch className="h-5 w-5 text-primary" />
                    {device.name}
                  </CardTitle>
                  <Badge variant={device.status === 'Connected' ? 'default' : 'destructive'} className="text-[10px]">
                    {device.status}
                  </Badge>
                </div>
                <CardDescription>ID: {device.id}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Battery className="h-4 w-4" /> Battery
                  </span>
                  <span className={device.battery < 20 ? 'text-destructive font-medium' : ''}>
                    {device.battery}%
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Signal className="h-4 w-4" /> Signal
                  </span>
                  <span>{device.signal}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Bluetooth className="h-4 w-4" /> Protocol
                  </span>
                  <span>BLE 5.0</span>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Add new device card */}
          <Card className="border-dashed flex items-center justify-center min-h-[200px] cursor-pointer hover:bg-muted/50 transition-colors">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <Bluetooth className="h-6 w-6 text-primary" />
              </div>
              <p className="text-sm font-medium">Pair New Device</p>
              <p className="text-xs text-muted-foreground">Coming Soon</p>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
