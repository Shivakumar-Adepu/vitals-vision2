import { useMemo, useState } from 'react';
import { Check, Copy, QrCode, Smartphone, Wifi } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface QRScannerProps {
  sessionId: string;
  mobileUrl: string;
  isMobileConnected?: boolean;
  lastSeenAt?: Date | null;
}

export function QRScanner({ sessionId, mobileUrl, isMobileConnected = false, lastSeenAt = null }: QRScannerProps) {
  const [copied, setCopied] = useState(false);

  const lastSeenLabel = useMemo(() => {
    if (!lastSeenAt) return 'Waiting for first frame';
    return `Last frame ${lastSeenAt.toLocaleTimeString()}`;
  }, [lastSeenAt]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(mobileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <Card className={cn('glass-card card-hover border-0 overflow-hidden relative', isMobileConnected && 'animate-glow-pulse')}>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-success/10 pointer-events-none" />
      <CardHeader className="pb-3 relative">
        <CardTitle className="text-sm font-formal flex items-center justify-between">
          <span className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary/10">
              <QrCode className="h-4 w-4 text-primary" />
            </div>
            Mobile Camera QR Connect
          </span>
          <Badge variant={isMobileConnected ? 'default' : 'secondary'} className={cn('text-[10px] gap-1', isMobileConnected && 'bg-success')}>
            <Wifi className="h-3 w-3" />
            {isMobileConnected ? 'Live Linked' : 'Awaiting Scan'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="relative space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-4 items-center rounded-xl border border-border/50 bg-card/60 p-3">
          <div className="mx-auto rounded-lg bg-background p-2 border border-border/70">
            <QRCodeSVG value={mobileUrl} size={104} bgColor="transparent" fgColor="hsl(var(--foreground))" />
          </div>

          <div className="space-y-2 min-w-0">
            <p className="text-xs text-muted-foreground">
              Scan this QR on your phone to open mobile camera and stream 33-point skeleton in real time.
            </p>
            <div className="rounded-md bg-muted/60 px-2 py-1.5 border border-border/40">
              <p className="text-[10px] text-muted-foreground">Session</p>
              <p className="text-xs font-semibold tracking-wider truncate">{sessionId}</p>
            </div>
            <p className="text-[10px] text-muted-foreground">{lastSeenLabel}</p>
          </div>
        </div>

        <Button variant="outline" size="sm" className="w-full text-xs gap-1.5" onClick={handleCopy}>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied mobile link' : 'Copy mobile link'}
        </Button>

        <div className="text-[10px] text-muted-foreground/80 flex items-center gap-1">
          <Smartphone className="h-3 w-3" />
          Keep this dashboard open while the mobile stream is active.
        </div>
      </CardContent>
    </Card>
  );
}
