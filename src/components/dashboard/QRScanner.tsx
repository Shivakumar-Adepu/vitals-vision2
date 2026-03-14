import { useState, useRef, useCallback, useEffect } from 'react';
import { QrCode, Camera, X, Smartphone, Wifi } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Html5Qrcode } from 'html5-qrcode';

interface QRScannerProps {
  onDeviceConnected?: (url: string) => void;
}

export function QRScanner({ onDeviceConnected }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [connectedDevice, setConnectedDevice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const startScanning = useCallback(async () => {
    setError(null);
    try {
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 200, height: 200 } },
        (decodedText) => {
          setConnectedDevice(decodedText);
          onDeviceConnected?.(decodedText);
          scanner.stop().catch(() => {});
          setIsScanning(false);
        },
        () => {}
      );
      setIsScanning(true);
    } catch (err: any) {
      setError(err?.message || 'Camera access denied');
    }
  }, [onDeviceConnected]);

  const stopScanning = useCallback(() => {
    scannerRef.current?.stop().catch(() => {});
    setIsScanning(false);
  }, []);

  const disconnect = useCallback(() => {
    setConnectedDevice(null);
  }, []);

  useEffect(() => {
    return () => {
      scannerRef.current?.stop().catch(() => {});
    };
  }, []);

  return (
    <Card className="glass-card card-hover border-0 overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-success/5 pointer-events-none" />
      <CardHeader className="pb-2 relative">
        <CardTitle className="text-sm font-formal flex items-center justify-between">
          <span className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary/10">
              <QrCode className="h-4 w-4 text-primary" />
            </div>
            Mobile Camera Link
          </span>
          {connectedDevice && (
            <Badge className="bg-success text-success-foreground text-[10px] gap-1">
              <Wifi className="h-3 w-3" />
              Connected
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 relative">
        {connectedDevice ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-success/10 border border-success/20">
              <Smartphone className="h-5 w-5 text-success" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium">Mobile Camera Active</p>
                <p className="text-[10px] text-muted-foreground truncate">{connectedDevice}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="w-full text-xs" onClick={disconnect}>
              <X className="h-3 w-3 mr-1" /> Disconnect
            </Button>
          </div>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">
              Scan QR code from a mobile device to stream its camera feed for AI monitoring
            </p>
            <div
              id="qr-reader"
              className={cn(
                'rounded-lg overflow-hidden bg-camera-bg',
                !isScanning && 'hidden'
              )}
              style={{ width: '100%' }}
            />
            {!isScanning ? (
              <Button
                onClick={startScanning}
                size="sm"
                className="w-full gap-2"
              >
                <Camera className="h-4 w-4" />
                Scan QR Code
              </Button>
            ) : (
              <Button
                onClick={stopScanning}
                variant="outline"
                size="sm"
                className="w-full gap-2"
              >
                <X className="h-4 w-4" />
                Cancel Scan
              </Button>
            )}
            {error && (
              <p className="text-xs text-destructive">{error}</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
