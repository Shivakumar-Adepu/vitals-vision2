import { Users, AlertTriangle, Activity, Shield, Zap, TrendingUp } from 'lucide-react';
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
      glowColor: 'hsl(195 100% 50% / 0.1)',
      borderClass: 'neon-border',
      description: 'Active sessions',
    },
    {
      title: 'Active Alerts',
      value: activeAlerts,
      icon: AlertTriangle,
      color: activeAlerts > 0 ? 'text-destructive' : 'text-success',
      glowColor: activeAlerts > 0 ? 'hsl(0 85% 60% / 0.1)' : 'hsl(160 84% 45% / 0.1)',
      borderClass: activeAlerts > 0 ? 'neon-danger' : 'neon-border',
      description: activeAlerts > 0 ? 'Immediate action' : 'All clear',
      pulse: activeAlerts > 0,
    },
    {
      title: 'AI Engine',
      value: `${systemHealth.toFixed(1)}%`,
      icon: Zap,
      color: systemHealth > 95 ? 'text-success' : 'text-warning',
      glowColor: 'hsl(160 84% 45% / 0.1)',
      borderClass: 'neon-border',
      description: 'Processing health',
    },
    {
      title: 'Privacy Shield',
      value: 'ACTIVE',
      icon: Shield,
      color: 'text-accent',
      glowColor: 'hsl(165 80% 45% / 0.1)',
      borderClass: 'neon-border',
      description: 'Skeleton-only mode',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => (
        <Card
          key={card.title}
          className={cn(
            'relative overflow-hidden glass-card card-hover border-0',
            card.borderClass,
            card.pulse && 'animate-pulse-alert'
          )}
        >
          <CardContent className="p-4 relative">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-[10px] font-medium text-muted-foreground/70 tracking-widest uppercase">
                  {card.title}
                </p>
                <p className={cn('text-2xl lg:text-3xl font-bold font-formal tracking-tight', card.color)}>
                  {card.value}
                </p>
                <p className="text-[10px] text-muted-foreground/50">{card.description}</p>
              </div>
              <div className={cn('p-2 rounded-lg', `bg-current/5`)} style={{ background: card.glowColor }}>
                <card.icon className={cn('h-4 w-4', card.color)} />
              </div>
            </div>
            
            {/* Bottom accent line */}
            <div className="absolute bottom-0 left-0 right-0 h-[1px]" style={{ background: `linear-gradient(90deg, transparent, ${card.glowColor}, transparent)` }} />
            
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
