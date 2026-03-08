import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import type { Tables } from '@/integrations/supabase/types';

interface Props {
  vitals: Tables<'vitals_history'>[];
  loading: boolean;
}

export function VitalsHistoryChart({ vitals, loading }: Props) {
  const chartData = vitals.map(v => ({
    time: new Date(v.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    respiratory: v.respiratory_rate ? Number(v.respiratory_rate) : null,
    heartRate: v.heart_rate ? Number(v.heart_rate) : null,
    movement: v.movement_score ? Number(v.movement_score) : null,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-formal text-lg">Vitals Over Time</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : chartData.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
            No vitals data recorded yet. Data will appear once monitoring begins.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="time" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 'var(--radius)',
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="respiratory" stroke="hsl(var(--primary))" name="Respiratory Rate" dot={false} />
              <Line type="monotone" dataKey="heartRate" stroke="hsl(var(--destructive))" name="Heart Rate" dot={false} />
              <Line type="monotone" dataKey="movement" stroke="hsl(var(--success))" name="Movement Score" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
