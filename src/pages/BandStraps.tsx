import { motion } from 'framer-motion';
import { Header } from '@/components/dashboard/Header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Watch, Bluetooth, Signal, Battery, Heart, Plus, Loader2, WifiOff, RefreshCw, Trash2, AlertCircle } from 'lucide-react';
import { useBluetooth, type BLEDevice } from '@/hooks/useBluetooth';
import { cn } from '@/lib/utils';
import { PageTransition, staggerItem } from '@/components/PageTransition';

function getSignalIcon(signal: BLEDevice['signal']) {
  switch (signal) {
    case 'Strong': return <Signal className="h-4 w-4 text-success" />;
    case 'Medium': return <Signal className="h-4 w-4 text-warning" />;
    case 'Weak': return <Signal className="h-4 w-4 text-destructive" />;
    default: return <WifiOff className="h-4 w-4 text-muted-foreground" />;
  }
}

function formatTime(date: Date) {
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function BandStraps() {
  const { devices, isScanning, error, isSupported, scanForDevices, disconnectDevice, reconnectDevice } = useBluetooth();

  return (
    <div className="min-h-screen" style={{ background: 'var(--gradient-surface)' }}>
      <Header />
      <PageTransition>
        <main className="container mx-auto px-4 py-6">
          <motion.div variants={staggerItem} className="mb-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-bold font-formal mb-1 gradient-text">Band Straps & Wearables</h2>
                <p className="text-sm text-muted-foreground">
                  Connect Bluetooth heart rate monitors and fitness bands for real-time vitals.
                </p>
              </div>
              <Button
                onClick={scanForDevices}
                disabled={isScanning || !isSupported}
                className="gap-2"
              >
                {isScanning ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Bluetooth className="h-4 w-4" />
                )}
                {isScanning ? 'Scanning...' : 'Pair New Device'}
              </Button>
            </div>

            {!isSupported && (
              <div className="mt-4 p-3 rounded-xl bg-warning/10 border border-warning/20 flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-warning shrink-0" />
                <p className="text-sm text-warning">
                  Web Bluetooth is not supported in this browser. Please use Chrome or Edge on desktop.
                </p>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}
          </motion.div>

          {/* Connected Devices */}
          <motion.div variants={staggerItem}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {devices.map((device, i) => (
                <motion.div
                  key={device.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className={cn(
                    'glass-card card-hover border-0 overflow-hidden relative',
                    device.connected && 'ring-1 ring-success/30'
                  )}>
                    <div className={cn(
                      'absolute top-0 left-0 right-0 h-1',
                      device.connected ? 'bg-success' : 'bg-muted'
                    )} />
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="font-formal text-base flex items-center gap-2">
                          <Watch className="h-5 w-5 text-primary" />
                          {device.name}
                        </CardTitle>
                        <Badge
                          variant={device.connected ? 'default' : 'destructive'}
                          className={cn('text-[10px]', device.connected && 'bg-success')}
                        >
                          {device.connected ? 'Connected' : 'Disconnected'}
                        </Badge>
                      </div>
                      <CardDescription className="text-[10px] font-mono">ID: {device.id.slice(0, 16)}...</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {/* Heart Rate - Large Display */}
                      {device.heartRate !== null && (
                        <div className="p-4 rounded-xl bg-destructive/5 border border-destructive/10 text-center">
                          <div className="flex items-center justify-center gap-2 mb-1">
                            <Heart className="h-5 w-5 text-destructive animate-pulse" />
                            <span className="text-3xl font-bold font-formal text-destructive">{device.heartRate}</span>
                            <span className="text-sm text-muted-foreground">bpm</span>
                          </div>
                          <p className="text-[10px] text-muted-foreground">Real-time Heart Rate</p>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <Battery className="h-4 w-4" /> Battery
                        </span>
                        <span className={cn(
                          device.battery !== null && device.battery < 20 ? 'text-destructive font-medium' : ''
                        )}>
                          {device.battery !== null ? `${device.battery}%` : 'N/A'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          Signal
                        </span>
                        <span className="flex items-center gap-1.5">
                          {getSignalIcon(device.signal)}
                          {device.signal}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <Bluetooth className="h-4 w-4" /> Protocol
                        </span>
                        <span>BLE GATT</span>
                      </div>

                      <div className="text-[10px] text-muted-foreground text-right">
                        Last update: {formatTime(device.lastUpdated)}
                      </div>

                      <div className="flex gap-2">
                        {!device.connected ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 text-xs gap-1"
                            onClick={() => reconnectDevice(device.id)}
                          >
                            <RefreshCw className="h-3 w-3" /> Reconnect
                          </Button>
                        ) : null}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs text-destructive gap-1"
                          onClick={() => disconnectDevice(device.id)}
                        >
                          <Trash2 className="h-3 w-3" /> Remove
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}

              {/* Pair New Device Card */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: devices.length * 0.1 }}
              >
                <Card
                  className={cn(
                    'border-dashed border-2 flex items-center justify-center min-h-[300px] cursor-pointer transition-all group',
                    'hover:bg-primary/5 hover:border-primary/30',
                    !isSupported && 'opacity-50 cursor-not-allowed'
                  )}
                  onClick={isSupported ? scanForDevices : undefined}
                >
                  <div className="text-center p-6">
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                      {isScanning ? (
                        <Loader2 className="h-8 w-8 text-primary animate-spin" />
                      ) : (
                        <Plus className="h-8 w-8 text-primary" />
                      )}
                    </div>
                    <p className="text-sm font-semibold font-formal">
                      {isScanning ? 'Scanning nearby...' : 'Pair New Device'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {isSupported
                        ? 'Connect a Bluetooth heart rate monitor or fitness band'
                        : 'Web Bluetooth not supported in this browser'}
                    </p>
                  </div>
                </Card>
              </motion.div>
            </div>
          </motion.div>

          {devices.length === 0 && (
            <motion.div
              variants={staggerItem}
              className="mt-8 text-center py-12"
            >
              <Watch className="h-16 w-16 mx-auto mb-4 text-muted-foreground/20" />
              <h3 className="text-lg font-formal font-semibold text-muted-foreground mb-2">No Devices Connected</h3>
              <p className="text-sm text-muted-foreground/60 max-w-md mx-auto">
                Click "Pair New Device" to connect a Bluetooth heart rate monitor. 
                Compatible with any BLE device that supports the Heart Rate Service profile.
              </p>
            </motion.div>
          )}
        </main>
      </PageTransition>
    </div>
  );
}
