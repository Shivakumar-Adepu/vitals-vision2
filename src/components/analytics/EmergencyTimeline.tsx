import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, Brain, Wind } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';
import { format, parseISO } from 'date-fns';

interface Props {
  alerts: Tables<'alert_logs'>[];
  loading: boolean;
}

const iconMap = {
  Fall: AlertTriangle,
  Seizure: Brain,
  Respiratory: Wind,
};

export function EmergencyTimeline({ alerts, loading }: Props) {
  const recent = alerts.slice(0, 20);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-formal text-lg">Emergency Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : recent.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No emergency events recorded yet.
          </p>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {recent.map(alert => {
              const Icon = iconMap[alert.alert_type] || AlertTriangle;
              return (
                <div key={alert.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <Icon className={`h-5 w-5 shrink-0 ${
                    alert.alert_type === 'Fall' ? 'text-destructive' :
                    alert.alert_type === 'Seizure' ? 'text-warning' : 'text-primary'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{alert.alert_type} Detected</span>
                      {alert.is_high_priority && (
                        <Badge variant="destructive" className="text-[10px] px-1.5 py-0">HIGH</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {alert.room_number && `${alert.room_number} • `}
                      Confidence: {(Number(alert.confidence) * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <Badge variant={alert.status === 'Resolved' ? 'secondary' : 'outline'} className="text-[10px]">
                      {alert.status}
                    </Badge>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {format(parseISO(alert.created_at), 'MMM d, HH:mm')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
