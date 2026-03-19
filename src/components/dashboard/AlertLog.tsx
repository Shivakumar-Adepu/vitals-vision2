import { AlertTriangle, Activity, User, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Alert, AlertType } from '@/hooks/useMockAI';

interface AlertLogProps {
  alerts: Alert[];
}

const getAlertConfig = (type: AlertType) => {
  switch (type) {
    case 'fall':
      return {
        icon: AlertTriangle,
        color: 'text-destructive',
        bgColor: 'bg-destructive/10',
        borderColor: 'border-l-destructive',
        label: 'FALL ALERT',
        labelBg: 'bg-destructive',
      };
    case 'movement':
      return {
        icon: Activity,
        color: 'text-warning',
        bgColor: 'bg-warning/10',
        borderColor: 'border-l-warning',
        label: 'Movement',
        labelBg: 'bg-warning',
      };
    default:
      return {
        icon: User,
        color: 'text-success',
        bgColor: 'bg-success/10',
        borderColor: 'border-l-success',
        label: 'Normal',
        labelBg: 'bg-success',
      };
  }
};

function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  
  if (seconds < 60) return 'Just now';
  if (seconds < 120) return '1 min ago';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} mins ago`;
  if (seconds < 7200) return '1 hour ago';
  return `${Math.floor(seconds / 3600)} hours ago`;
}

export function AlertLog({ alerts }: AlertLogProps) {
  return (
    <Card className="h-full glass-card neon-border border-0 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-destructive/3 via-transparent to-transparent pointer-events-none" />
      <CardHeader className="pb-3 relative">
        <CardTitle className="flex items-center justify-between font-formal text-base">
          <span className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary/10">
              <AlertTriangle className="h-4 w-4 text-primary" />
            </div>
            Real-Time Alert Log
          </span>
          <Badge variant="secondary" className="text-[10px] font-mono">
            {alerts.length} events
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 relative">
        <ScrollArea className="h-[400px] px-4 pb-4">
          <div className="space-y-2">
            {alerts.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-muted/50 flex items-center justify-center">
                  <Activity className="h-6 w-6 opacity-40" />
                </div>
                <p className="text-sm font-medium">No alerts yet</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Monitoring active</p>
              </div>
            ) : (
              alerts.map((alert, index) => {
                const config = getAlertConfig(alert.type);
                const Icon = config.icon;
                
                return (
                  <div
                    key={alert.id}
                    className={cn(
                      'relative p-3 rounded-xl border-l-4 transition-all duration-300',
                      'bg-card/50 backdrop-blur-sm hover:bg-card/80',
                      config.borderColor,
                      index === 0 && 'animate-fade-in',
                      alert.type === 'fall' && 'animate-pulse-alert'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn('p-1.5 rounded-lg', config.bgColor)}>
                        <Icon className={cn('h-3.5 w-3.5', config.color)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge 
                            className={cn(
                              'text-[9px] px-1.5 py-0 rounded-md',
                              config.labelBg,
                              'text-white border-0'
                            )}
                          >
                            {config.label}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground font-mono">
                            {alert.roomNumber}
                          </span>
                        </div>
                        <p className={cn(
                          'text-sm font-medium truncate',
                          alert.type === 'fall' && 'text-destructive font-bold'
                        )}>
                          {alert.message}
                        </p>
                        <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground/70">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {alert.patientId}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatTimeAgo(alert.timestamp)}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {alert.type === 'fall' && (
                      <div className="absolute top-2.5 right-2.5">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive"></span>
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
