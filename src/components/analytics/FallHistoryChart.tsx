import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import type { Tables } from '@/integrations/supabase/types';
import { format, subDays, isSameDay, parseISO } from 'date-fns';

interface Props {
  alerts: Tables<'alert_logs'>[];
  loading: boolean;
}

export function FallHistoryChart({ alerts, loading }: Props) {
  // Group alerts by day for last 7 days
  const days = Array.from({ length: 7 }, (_, i) => subDays(new Date(), 6 - i));

  const chartData = days.map(day => {
    const dayAlerts = alerts.filter(a => isSameDay(parseISO(a.created_at), day));
    return {
      day: format(day, 'EEE'),
      Falls: dayAlerts.filter(a => a.alert_type === 'Fall').length,
      Seizures: dayAlerts.filter(a => a.alert_type === 'Seizure').length,
      Respiratory: dayAlerts.filter(a => a.alert_type === 'Respiratory').length,
    };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-formal text-lg">Alert History (7 Days)</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis allowDecimals={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 'var(--radius)',
                }}
              />
              <Legend />
              <Bar dataKey="Falls" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Seizures" fill="hsl(var(--warning))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Respiratory" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
