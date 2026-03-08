import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle, Brain, Wind, TrendingUp } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';
import { Skeleton } from '@/components/ui/skeleton';

interface Props {
  alerts: Tables<'alert_logs'>[];
  loading: boolean;
}

export function AlertSummaryCards({ alerts, loading }: Props) {
  const falls = alerts.filter(a => a.alert_type === 'Fall').length;
  const seizures = alerts.filter(a => a.alert_type === 'Seizure').length;
  const respiratory = alerts.filter(a => a.alert_type === 'Respiratory').length;
  const avgConfidence = alerts.length
    ? (alerts.reduce((sum, a) => sum + Number(a.confidence), 0) / alerts.length).toFixed(2)
    : '—';

  const cards = [
    { label: 'Total Falls', value: falls, icon: AlertTriangle, color: 'text-destructive' },
    { label: 'Seizures', value: seizures, icon: Brain, color: 'text-warning' },
    { label: 'Respiratory', value: respiratory, icon: Wind, color: 'text-primary' },
    { label: 'Avg Confidence', value: avgConfidence, icon: TrendingUp, color: 'text-success' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map(c => (
        <Card key={c.label}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className={`${c.color}`}>
              <c.icon className="h-8 w-8" />
            </div>
            <div>
              {loading ? (
                <Skeleton className="h-7 w-12" />
              ) : (
                <p className="text-2xl font-bold font-formal">{c.value}</p>
              )}
              <p className="text-xs text-muted-foreground">{c.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
