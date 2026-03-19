import { AlertTriangle, Wifi, WifiOff, ShieldCheck, Activity, Zap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { useRealtimeAlerts, type EmergencyAlert } from '@/hooks/useRealtimeAlerts';

function formatTimestamp(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
}

function getAlertTypeIcon(type: string) {
  switch (type) {
    case 'Fall': return <AlertTriangle className="h-4 w-4 text-destructive" />;
    case 'Seizure': return <Zap className="h-4 w-4 text-warning" />;
    case 'Respiratory': return <ShieldCheck className="h-4 w-4 text-primary" />;
    default: return <AlertTriangle className="h-4 w-4" />;
  }
}

export function EmergencyAlertLog() {
  const { alerts, connected, resolveAlert } = useRealtimeAlerts();

  const pendingCount = alerts.filter(a => a.status === 'Pending').length;
  const highPriorityCount = alerts.filter(a => a.isHighPriority && a.status === 'Pending').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-formal font-semibold flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-destructive/10">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <span className="gradient-text-danger">Emergency Alerts</span>
          </h2>
          <Badge
            variant={connected ? 'default' : 'destructive'}
            className={cn('text-[10px] gap-1', connected && 'bg-success neon-border')}
          >
            {connected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {connected ? 'Real-Time' : 'Offline'}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs font-mono">
            {pendingCount} Pending
          </Badge>
          {highPriorityCount > 0 && (
            <Badge variant="destructive" className="text-xs animate-pulse-alert neon-danger">
              {highPriorityCount} Critical
            </Badge>
          )}
        </div>
      </div>

      <Card className="glass-card neon-border overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border/30 hover:bg-transparent">
                  <TableHead className="text-muted-foreground font-semibold text-[10px] uppercase tracking-wider w-[140px]">Time</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-[10px] uppercase tracking-wider sticky left-0 bg-card/80 backdrop-blur-sm z-10 min-w-[130px]">Type</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-[10px] uppercase tracking-wider w-[100px]">Room</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-[10px] uppercase tracking-wider w-[130px]">Confidence</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-[10px] uppercase tracking-wider w-[120px]">Status</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-[10px] uppercase tracking-wider w-[100px]">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {alerts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                      <Activity className="h-10 w-10 mx-auto mb-3 opacity-30 text-primary" />
                      <p className="text-sm font-medium">Monitoring Active</p>
                      <p className="text-xs text-muted-foreground/60 mt-1">No emergency alerts detected — system operational</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  alerts.map((alert, index) => (
                    <AlertRow
                      key={alert.id}
                      alert={alert}
                      isNew={index === 0}
                      onResolve={resolveAlert}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AlertRow({
  alert,
  isNew,
  onResolve,
}: {
  alert: EmergencyAlert;
  isNew: boolean;
  onResolve: (id: string) => void;
}) {
  return (
    <TableRow
      className={cn(
        'border-border/20 transition-all duration-500',
        isNew && 'animate-fade-in',
        alert.isHighPriority && alert.status === 'Pending' && 'animate-pulse-alert bg-destructive/5',
      )}
    >
      <TableCell className="text-[11px] font-mono text-primary/80">
        {formatTimestamp(alert.timestamp)}
      </TableCell>
      <TableCell className="sticky left-0 bg-card/80 backdrop-blur-sm z-10">
        <div className="flex items-center gap-2">
          {getAlertTypeIcon(alert.alertType)}
          <span className="text-sm font-medium">{alert.alertType}</span>
        </div>
      </TableCell>
      <TableCell className="text-xs font-mono text-muted-foreground">
        {alert.roomNumber || '—'}
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all',
                alert.confidenceScore >= 0.9 ? 'bg-destructive' : alert.confidenceScore >= 0.8 ? 'bg-warning' : 'bg-success'
              )}
              style={{ width: `${alert.confidenceScore * 100}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-muted-foreground">{(alert.confidenceScore * 100).toFixed(0)}%</span>
        </div>
      </TableCell>
      <TableCell>
        <Badge
          variant={alert.status === 'Pending' ? 'destructive' : 'secondary'}
          className={cn('text-[10px]', alert.status === 'Pending' && 'neon-danger')}
        >
          {alert.status}
        </Badge>
      </TableCell>
      <TableCell>
        {alert.status === 'Pending' ? (
          <Button
            variant="outline"
            size="sm"
            className="text-[10px] h-6 px-3 neon-border hover:bg-primary/10"
            onClick={() => onResolve(alert.id)}
          >
            Resolve
          </Button>
        ) : (
          <span className="text-[10px] text-success">✓</span>
        )}
      </TableCell>
    </TableRow>
  );
}
