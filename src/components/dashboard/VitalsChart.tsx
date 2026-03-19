import { Activity, TrendingUp, Wind } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import type { VitalData } from '@/hooks/useMockAI';
import { cn } from '@/lib/utils';

interface VitalsChartProps {
  vitals: VitalData[];
  currentStatus: 'normal' | 'movement' | 'fall';
}

export function VitalsChart({ vitals, currentStatus }: VitalsChartProps) {
  const chartData = vitals.map((v, index) => ({
    time: index,
    respiratoryRate: Number(v.respiratoryRate.toFixed(1)),
    timestamp: v.timestamp.toLocaleTimeString(),
  }));

  const currentRate = vitals.length > 0 ? vitals[vitals.length - 1].respiratoryRate.toFixed(1) : '0';
  const avgRate = vitals.length > 0 ? (vitals.reduce((acc, v) => acc + v.respiratoryRate, 0) / vitals.length).toFixed(1) : '0';
  const isElevated = Number(currentRate) > 18;

  return (
    <Card className="h-full glass-card neon-border border-0">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm font-formal">
            <Wind className="h-4 w-4 text-primary" />
            <span className="gradient-text">Respiratory Analysis</span>
          </CardTitle>
          <Badge variant={isElevated ? 'destructive' : 'secondary'} className={cn('flex items-center gap-1 text-[9px]', isElevated && 'neon-danger')}>
            <Activity className="h-2.5 w-2.5" />
            {isElevated ? 'Elevated' : 'Normal'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { label: 'Current', value: currentRate, color: isElevated ? 'text-destructive' : 'text-primary' },
            { label: 'Average', value: avgRate, color: 'text-primary' },
            { label: 'Status', value: currentStatus === 'fall' ? 'Alert' : 'Stable', color: currentStatus === 'fall' ? 'text-destructive' : 'text-success', isStatus: true },
          ].map(item => (
            <div key={item.label} className="text-center p-2.5 rounded-lg bg-muted/30 border border-border/20">
              <p className="text-[9px] text-muted-foreground/60 uppercase tracking-wider mb-1">{item.label}</p>
              <p className={cn('text-xl font-bold font-formal', item.color)}>
                {item.isStatus ? (
                  <span className="flex items-center justify-center gap-1 text-sm">
                    <TrendingUp className="h-4 w-4" />
                    {item.value}
                  </span>
                ) : item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="h-[180px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 16%)" opacity={0.5} />
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'hsl(215, 16%, 45%)' }} axisLine={{ stroke: 'hsl(222, 20%, 16%)' }} tickLine={false} />
              <YAxis domain={[10, 25]} tick={{ fontSize: 9, fill: 'hsl(215, 16%, 45%)' }} axisLine={{ stroke: 'hsl(222, 20%, 16%)' }} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: 'hsl(222, 40%, 9%)', border: '1px solid hsl(195, 100%, 50%, 0.2)', borderRadius: '8px', fontSize: '11px', color: 'hsl(210, 40%, 96%)' }}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.timestamp || ''}
                formatter={(value: number) => [`${value} bpm`, 'Respiratory Rate']}
              />
              <ReferenceLine y={12} stroke="hsl(160, 84%, 45%)" strokeDasharray="5 5" opacity={0.4} />
              <ReferenceLine y={20} stroke="hsl(38, 92%, 60%)" strokeDasharray="5 5" opacity={0.4} />
              <Line
                type="monotone"
                dataKey="respiratoryRate"
                stroke={currentStatus === 'fall' ? 'hsl(0, 85%, 60%)' : 'hsl(195, 100%, 50%)'}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 3, fill: 'hsl(195, 100%, 50%)' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="flex items-center justify-center gap-6 mt-2 text-[10px] text-muted-foreground/50">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-success rounded" />
            <span>Low (12)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-warning rounded" />
            <span>High (20)</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
