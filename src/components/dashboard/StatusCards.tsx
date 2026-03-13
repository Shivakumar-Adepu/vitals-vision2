import { Users, AlertTriangle, Activity, Shield } from 'lucide-react';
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
      gradient: 'from-primary/10 via-transparent to-transparent',
      description: 'Active monitoring sessions',
    },
    {
      title: 'Active Alerts',
      value: activeAlerts,
      icon: AlertTriangle,
      color: activeAlerts > 0 ? 'text-destructive' : 'text-success',
      bgColor: activeAlerts > 0 ? 'bg-destructive/10' : 'bg-success/10',
      gradient: activeAlerts > 0 ? 'from-destructive/10 via-transparent to-transparent' : 'from-success/10 via-transparent to-transparent',
      description: activeAlerts > 0 ? 'Requires attention' : 'All clear',
      pulse: activeAlerts > 0,
    },
    {
      title: 'System Health',
      value: `${systemHealth.toFixed(1)}%`,
      icon: Activity,
      color: systemHealth > 95 ? 'text-success' : systemHealth > 85 ? 'text-warning' : 'text-destructive',
      bgColor: systemHealth > 95 ? 'bg-success/10' : systemHealth > 85 ? 'bg-warning/10' : 'bg-destructive/10',
      gradient: systemHealth > 95 ? 'from-success/10 via-transparent to-transparent' : 'from-warning/10 via-transparent to-transparent',
      description: 'AI Processing Status',
    },
    {
      title: 'Privacy Shield',
      value: 'Active',
      icon: Shield,
      color: 'text-success',
      bgColor: 'bg-success/10',
      gradient: 'from-success/10 via-transparent to-transparent',
      description: 'Skeleton-only processing',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card
          key={card.title}
          className={cn(
            'relative overflow-hidden card-hover border-0 glass-card',
            card.pulse && 'animate-pulse-alert border border-destructive'
          )}
        >
          {/* Gradient accent */}
          <div className={cn('absolute inset-0 bg-gradient-to-br pointer-events-none', card.gradient)} />
          
          <CardContent className="p-5 relative">
            <div className="flex items-start justify-between">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground tracking-wide uppercase">
                  {card.title}
                </p>
                <p className={cn('text-3xl font-bold font-formal tracking-tight', card.color)}>
                  {card.value}
                </p>
                <p className="text-[11px] text-muted-foreground/80">{card.description}</p>
              </div>
              <div className={cn('p-2.5 rounded-xl', card.bgColor)}>
                <card.icon className={cn('h-5 w-5', card.color)} />
              </div>
            </div>
            {card.pulse && (
              <div className="absolute top-3 right-3">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-destructive"></span>
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
