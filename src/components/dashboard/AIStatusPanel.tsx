import { Brain, HeartPulse, Wind, Zap, AlertTriangle, Activity, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { AdvancedDetectionResult, DetectedProblem } from '@/hooks/useAdvancedAIDetection';

const problemConfig: Record<DetectedProblem, { icon: typeof Brain; label: string; color: string }> = {
  fall: { icon: AlertTriangle, label: 'Fall Detected', color: 'text-destructive' },
  seizure: { icon: Zap, label: 'Seizure Detected', color: 'text-warning' },
  labored_breathing: { icon: Wind, label: 'Labored Breathing', color: 'text-orange-400' },
  out_of_bed: { icon: Eye, label: 'Out of Bed', color: 'text-yellow-400' },
  delirium: { icon: Brain, label: 'Behavioral Alert', color: 'text-purple-400' },
  sleep_disorder: { icon: Activity, label: 'Sleep Disturbance', color: 'text-blue-400' },
  abnormal_heart_rate: { icon: HeartPulse, label: 'Abnormal HR', color: 'text-red-400' },
  low_spo2: { icon: Wind, label: 'Low SpO2', color: 'text-orange-400' },
  none: { icon: Activity, label: 'Normal', color: 'text-success' },
};

interface AIStatusPanelProps {
  result: AdvancedDetectionResult | null;
  compact?: boolean;
}

export function AIStatusPanel({ result, compact = false }: AIStatusPanelProps) {
  if (!result) return null;

  const vitals = [
    { label: 'Heart Rate', value: `${result.estimatedHeartRate}`, unit: 'bpm', icon: HeartPulse, danger: result.estimatedHeartRate > 110 || result.estimatedHeartRate < 50 },
    { label: 'SpO2', value: `${result.estimatedSpO2}`, unit: '%', icon: Wind, danger: result.estimatedSpO2 < 94 },
    { label: 'Resp Rate', value: `${result.estimatedRespiratoryRate}`, unit: '/min', icon: Activity, danger: result.estimatedRespiratoryRate < 10 || result.estimatedRespiratoryRate > 25 },
  ];

  const aiScores = [
    { label: 'Fall', score: result.fallScore, color: 'bg-destructive' },
    { label: 'Seizure', score: result.seizureScore, color: 'bg-warning' },
    { label: 'Breathing', score: result.breathingScore, color: 'bg-orange-400' },
    { label: 'Delirium', score: result.deliriumScore, color: 'bg-purple-400' },
  ];

  if (compact) {
    return (
      <div className="flex items-center gap-2 flex-wrap">
        {result.problems.length > 0 ? (
          result.problems.map(p => {
            const cfg = problemConfig[p];
            return (
              <Badge key={p} variant="destructive" className="text-[9px] gap-1 animate-pulse-alert">
                <cfg.icon className="h-2.5 w-2.5" />
                {cfg.label}
              </Badge>
            );
          })
        ) : (
          <Badge variant="secondary" className="text-[9px] gap-1 bg-success/10 text-success border-success/20">
            <Activity className="h-2.5 w-2.5" /> Normal
          </Badge>
        )}
        {vitals.map(v => (
          <span key={v.label} className={cn('text-[9px] font-mono', v.danger ? 'text-destructive font-bold' : 'text-muted-foreground/60')}>
            {v.value}{v.unit}
          </span>
        ))}
      </div>
    );
  }

  return (
    <Card className="glass-card border-0 neon-border overflow-hidden">
      <CardContent className="p-3 space-y-3">
        {/* Problem Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <Brain className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-formal font-semibold gradient-text">AI Analysis</span>
          {result.isEmergency && (
            <Badge variant="destructive" className="text-[9px] animate-pulse-alert neon-danger ml-auto">
              🚨 EMERGENCY
            </Badge>
          )}
        </div>

        {/* Vitals Row */}
        <div className="grid grid-cols-3 gap-2">
          {vitals.map(v => (
            <div key={v.label} className={cn(
              'rounded-lg p-2 text-center border',
              v.danger ? 'border-destructive/30 bg-destructive/5' : 'border-border/20 bg-muted/10'
            )}>
              <v.icon className={cn('h-3 w-3 mx-auto mb-1', v.danger ? 'text-destructive' : 'text-primary/60')} />
              <p className={cn('text-sm font-bold font-mono', v.danger ? 'text-destructive' : 'text-foreground')}>
                {v.value}<span className="text-[8px] text-muted-foreground ml-0.5">{v.unit}</span>
              </p>
              <p className="text-[8px] text-muted-foreground/50">{v.label}</p>
            </div>
          ))}
        </div>

        {/* AI Scores */}
        <div className="space-y-1.5">
          {aiScores.map(s => (
            <div key={s.label} className="flex items-center gap-2">
              <span className="text-[9px] text-muted-foreground/60 w-14">{s.label}</span>
              <div className="flex-1 h-1.5 rounded-full bg-muted/30 overflow-hidden">
                <div
                  className={cn('h-full rounded-full transition-all duration-300', s.color)}
                  style={{ width: `${Math.min(s.score * 100, 100)}%` }}
                />
              </div>
              <span className={cn('text-[9px] font-mono w-8 text-right', s.score > 0.6 ? 'text-destructive font-bold' : 'text-muted-foreground/50')}>
                {(s.score * 100).toFixed(0)}%
              </span>
            </div>
          ))}
        </div>

        {/* Active Problems */}
        {result.problems.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-border/20">
            {result.problems.map(p => {
              const cfg = problemConfig[p];
              return (
                <Badge key={p} variant="outline" className={cn('text-[9px] gap-1', cfg.color)}>
                  <cfg.icon className="h-2.5 w-2.5" />
                  {cfg.label}
                </Badge>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
