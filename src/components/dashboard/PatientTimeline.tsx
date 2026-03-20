import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Activity, AlertTriangle, TrendingUp, User, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface TimelineEvent {
  id: string;
  session_id: string;
  room_number: string | null;
  event_type: string;
  confidence: number;
  movement_score: number;
  torso_angle: number;
  is_fall_detected: boolean;
  is_person_detected: boolean;
  created_at: string;
}

interface PatientTimelineProps {
  sessionId?: string;
  roomNumber?: string;
  compact?: boolean;
}

export function PatientTimeline({ sessionId, roomNumber, compact = false }: PatientTimelineProps) {
  const { user } = useAuth();
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(!compact);

  useEffect(() => {
    if (!user) return;

    const fetchEvents = async () => {
      let query = supabase
        .from('patient_timeline')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (sessionId) {
        query = query.eq('session_id', sessionId);
      }

      const { data } = await query;
      if (data) setEvents(data as TimelineEvent[]);
      setLoading(false);
    };

    fetchEvents();

    // Poll every 10s for new events
    const interval = setInterval(fetchEvents, 10000);
    return () => clearInterval(interval);
  }, [user, sessionId]);

  const fallEvents = events.filter(e => e.is_fall_detected);
  const avgMovement = events.length > 0
    ? (events.reduce((s, e) => s + Number(e.movement_score), 0) / events.length * 100).toFixed(0)
    : '0';
  const avgPosture = events.length > 0
    ? (events.reduce((s, e) => s + Number(e.torso_angle), 0) / events.length).toFixed(0)
    : '0';

  const getEventIcon = (event: TimelineEvent) => {
    if (event.is_fall_detected) return <AlertTriangle className="h-3.5 w-3.5 text-destructive" />;
    if (Number(event.movement_score) > 0.5) return <Activity className="h-3.5 w-3.5 text-warning" />;
    return <User className="h-3.5 w-3.5 text-primary" />;
  };

  const getEventLabel = (event: TimelineEvent) => {
    if (event.is_fall_detected) return 'Fall Detected';
    if (Number(event.movement_score) > 0.5) return 'High Movement';
    if (Number(event.torso_angle) > 30) return 'Posture Change';
    return 'Normal Tracking';
  };

  const getEventColor = (event: TimelineEvent) => {
    if (event.is_fall_detected) return 'border-destructive/30 bg-destructive/5';
    if (Number(event.movement_score) > 0.5) return 'border-warning/30 bg-warning/5';
    return 'border-border/20 bg-muted/10';
  };

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  };

  return (
    <Card className="glass-card neon-border border-0 overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-formal flex items-center justify-between">
          <span className="flex items-center gap-2">
            <div className="p-1 rounded-lg bg-secondary/10">
              <Clock className="h-3.5 w-3.5 text-secondary" />
            </div>
            <span className="gradient-text">Patient Timeline</span>
            {roomNumber && (
              <Badge variant="outline" className="text-[8px] font-mono neon-border">{roomNumber}</Badge>
            )}
          </span>
          {compact && (
            <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => setExpanded(!expanded)}>
              {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </Button>
          )}
        </CardTitle>
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-3 pt-0">
          {/* Summary stats */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg bg-muted/20 border border-border/20 p-2 text-center">
              <p className="text-[8px] text-muted-foreground/60 uppercase tracking-wider">Alerts</p>
              <p className={cn('text-lg font-bold font-formal', fallEvents.length > 0 ? 'text-destructive' : 'text-success')}>
                {fallEvents.length}
              </p>
            </div>
            <div className="rounded-lg bg-muted/20 border border-border/20 p-2 text-center">
              <p className="text-[8px] text-muted-foreground/60 uppercase tracking-wider">Avg Move</p>
              <p className="text-lg font-bold font-formal text-primary">{avgMovement}%</p>
            </div>
            <div className="rounded-lg bg-muted/20 border border-border/20 p-2 text-center">
              <p className="text-[8px] text-muted-foreground/60 uppercase tracking-wider">Posture</p>
              <p className="text-lg font-bold font-formal text-secondary">{avgPosture}°</p>
            </div>
          </div>

          {/* Timeline */}
          <ScrollArea className="h-[240px]">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              </div>
            ) : events.length === 0 ? (
              <div className="text-center py-8">
                <TrendingUp className="h-8 w-8 mx-auto mb-2 text-muted-foreground/20" />
                <p className="text-[10px] text-muted-foreground/50">No timeline data yet</p>
                <p className="text-[9px] text-muted-foreground/30 mt-1">Events appear when monitoring is active</p>
              </div>
            ) : (
              <div className="relative space-y-1.5 pl-4">
                {/* Timeline line */}
                <div className="absolute left-[7px] top-2 bottom-2 w-px bg-gradient-to-b from-primary/30 via-border/20 to-transparent" />

                {events.slice(0, 30).map((event, i) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02, duration: 0.3 }}
                    className={cn(
                      'relative flex items-center gap-2 p-1.5 rounded-md border transition-all',
                      getEventColor(event)
                    )}
                  >
                    {/* Timeline dot */}
                    <div className="absolute -left-[13px] w-2 h-2 rounded-full bg-card border-2 border-primary/40" />

                    {getEventIcon(event)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-medium truncate">{getEventLabel(event)}</span>
                        {event.is_fall_detected && (
                          <Badge variant="destructive" className="text-[7px] px-1 py-0 h-3">ALERT</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[8px] text-muted-foreground/50 font-mono">
                          {(Number(event.confidence) * 100).toFixed(0)}% conf
                        </span>
                        <span className="text-[8px] text-muted-foreground/50 font-mono">
                          {(Number(event.movement_score) * 100).toFixed(0)}% mvt
                        </span>
                        <span className="text-[8px] text-muted-foreground/50 font-mono">
                          {Number(event.torso_angle).toFixed(0)}°
                        </span>
                      </div>
                    </div>
                    <span className="text-[8px] text-muted-foreground/40 font-mono shrink-0">
                      {formatTime(event.created_at)}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      )}
    </Card>
  );
}
