import { Users, AlertTriangle, Zap, Shield } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatusCardsProps {
  patientsMonitored: number;
  activeAlerts: number;
  systemHealth: number;
}

export function StatusCards({ patientsMonitored, activeAlerts, systemHealth }: StatusCardsProps) {
  const cards = [
    {
      title: 'Patients Monitored',
      value: patientsMonitored,
      icon: Users,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      description: 'Active sessions',
    },
    {
      title: 'Active Alerts',
      value: activeAlerts,
      icon: AlertTriangle,
      color: activeAlerts > 0 ? 'text-destructive' : 'text-success',
      bgColor: activeAlerts > 0 ? 'bg-destructive/10' : 'bg-success/10',
      description: activeAlerts > 0 ? 'Immediate action' : 'All clear',
      pulse: activeAlerts > 0,
    },
    {
      title: 'AI Engine',
      value: `${systemHealth.toFixed(1)}%`,
      icon: Zap,
      color: systemHealth > 95 ? 'text-success' : 'text-warning',
      bgColor: systemHealth > 95 ? 'bg-success/10' : 'bg-warning/10',
      description: 'Processing health',
    },
    {
      title: 'Privacy Shield',
      value: 'ACTIVE',
      icon: Shield,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      description: 'Skeleton-only mode',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => (
        <Card
          key={card.title}
          className={cn(
            'relative overflow-hidden border border-border shadow-sm card-hover',
            card.pulse && 'border-destructive/30 animate-pulse-alert'
          )}
        >
          <CardContent className="p-4 relative">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-[10px] font-medium text-muted-foreground tracking-widest uppercase">
                  {card.title}
                </p>
                <p className={cn('text-2xl lg:text-3xl font-bold font-formal tracking-tight', card.color)}>
                  {card.value}
                </p>
                <p className="text-[10px] text-muted-foreground">{card.description}</p>
              </div>
              <div className={cn('p-2 rounded-lg', card.bgColor)}>
                <card.icon className={cn('h-4 w-4', card.color)} />
              </div>
            </div>
            
            {card.pulse && (
              <div className="absolute top-2 right-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive" />
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
