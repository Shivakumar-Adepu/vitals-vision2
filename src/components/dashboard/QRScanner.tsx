import { useMemo, useState } from 'react';
import { Check, Copy, QrCode, Smartphone, Wifi, Radio } from 'lucide-react';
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
    if (!lastSeenAt) return 'Waiting for first frame…';
    return `Last frame ${lastSeenAt.toLocaleTimeString()}`;
  }, [lastSeenAt]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(mobileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <Card className={cn('glass-card card-hover border-0 overflow-hidden relative', isMobileConnected ? 'neon-border animate-glow-pulse' : 'neon-border')}>
      <CardHeader className="pb-2 relative">
        <CardTitle className="text-xs font-formal flex items-center justify-between">
          <span className="flex items-center gap-2">
            <div className="p-1 rounded-lg bg-primary/10">
              <QrCode className="h-3.5 w-3.5 text-primary" />
            </div>
            <span className="gradient-text">QR Mobile Connect</span>
          </span>
          <Badge variant={isMobileConnected ? 'default' : 'secondary'} className={cn('text-[9px] gap-1', isMobileConnected && 'bg-success neon-border')}>
            {isMobileConnected ? <Radio className="h-2.5 w-2.5" /> : <Wifi className="h-2.5 w-2.5" />}
            {isMobileConnected ? 'Streaming' : 'Scan to Link'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="relative space-y-2.5">
        <div className="grid grid-cols-[90px_1fr] gap-3 items-center rounded-lg border border-border/20 bg-muted/20 p-2.5">
          <div className="rounded-lg bg-background/80 p-1.5 border border-border/30 mx-auto">
            <QRCodeSVG value={mobileUrl} size={78} bgColor="transparent" fgColor="hsl(195, 100%, 50%)" />
          </div>
          <div className="space-y-1.5 min-w-0">
            <p className="text-[10px] text-muted-foreground/70">
              Scan QR on mobile to stream 33-point skeleton data.
            </p>
            <div className="rounded-md bg-muted/40 px-2 py-1 border border-border/20">
              <p className="text-[9px] text-muted-foreground/50 uppercase tracking-wider">Session</p>
              <p className="text-[11px] font-bold font-mono tracking-widest text-primary/80">{sessionId}</p>
            </div>
            <p className="text-[9px] text-muted-foreground/50">{lastSeenLabel}</p>
          </div>
        </div>

        <Button variant="outline" size="sm" className="w-full text-[10px] gap-1.5 h-7 neon-border hover:bg-primary/5" onClick={handleCopy}>
          {copied ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copied!' : 'Copy link'}
        </Button>
      </CardContent>
    </Card>
  );
}
