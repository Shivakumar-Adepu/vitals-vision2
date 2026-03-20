import { useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import type { PoseDetectionResult } from '@/hooks/usePoseDetection';

const LOG_INTERVAL_MS = 5000; // Log every 5 seconds

export function usePatientTimeline(sessionId: string, roomNumber?: string) {
  const { user } = useAuth();
  const lastLogRef = useRef(0);
  const lastFallRef = useRef(false);

  const logEvent = useCallback(
    async (pose: PoseDetectionResult) => {
      if (!user || !sessionId) return;

      const now = Date.now();
      const isFallTransition = pose.isFallDetected && !lastFallRef.current;
      lastFallRef.current = pose.isFallDetected;

      // Log immediately on fall, otherwise throttle
      if (!isFallTransition && now - lastLogRef.current < LOG_INTERVAL_MS) return;
      lastLogRef.current = now;

      const eventType = pose.isFallDetected
        ? 'fall'
        : pose.movementScore > 0.5
          ? 'high_movement'
          : pose.torsoAngle > 30
            ? 'posture_change'
            : 'movement';

      await supabase.from('patient_timeline').insert({
        user_id: user.id,
        session_id: sessionId,
        room_number: roomNumber || null,
        event_type: eventType,
        confidence: pose.confidence,
        movement_score: pose.movementScore,
        torso_angle: pose.torsoAngle,
        is_fall_detected: pose.isFallDetected,
        is_person_detected: pose.isPersonDetected,
      });
    },
    [user, sessionId, roomNumber]
  );

  return { logEvent };
}
