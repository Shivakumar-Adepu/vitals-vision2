import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { PoseDetectionResult, PoseLandmark } from '@/hooks/usePoseDetection';

interface PoseBroadcastPayload {
  sessionId: string;
  timestamp: number;
  confidence: number;
  movementScore: number;
  torsoAngle: number;
  isFallDetected: boolean;
  isPersonDetected: boolean;
  landmarks: PoseLandmark[] | null;
}

const STALE_TIMEOUT_MS = 5000;

function toPoseResult(payload: PoseBroadcastPayload): PoseDetectionResult {
  return {
    landmarks: payload.landmarks,
    isFallDetected: payload.isFallDetected,
    isPersonDetected: payload.isPersonDetected,
    confidence: payload.confidence,
    movementScore: payload.movementScore,
    torsoAngle: payload.torsoAngle,
  };
}

export function useSkeletonHost(sessionId: string) {
  const [remotePose, setRemotePose] = useState<PoseDetectionResult | null>(null);
  const [isMobileConnected, setIsMobileConnected] = useState(false);
  const [lastSeenAt, setLastSeenAt] = useState<Date | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    const channel = supabase.channel(`skeleton-stream-${sessionId}`);

    channel
      .on('broadcast', { event: 'pose-update' }, (event) => {
        const payload = (event as { payload?: PoseBroadcastPayload }).payload;
        if (!payload || payload.sessionId !== sessionId) return;

        setRemotePose(toPoseResult(payload));
        setIsMobileConnected(true);
        setLastSeenAt(new Date(payload.timestamp));
      })
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR') {
          setIsMobileConnected(false);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!lastSeenAt) return;
      if (Date.now() - lastSeenAt.getTime() > STALE_TIMEOUT_MS) {
        setIsMobileConnected(false);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [lastSeenAt]);

  return {
    remotePose,
    isMobileConnected,
    lastSeenAt,
  };
}

export function useSkeletonPublisher(sessionId: string | null) {
  const channelRef = useRef<Awaited<ReturnType<typeof supabase.channel>> | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!sessionId) return;

    const channel = supabase.channel(`skeleton-stream-${sessionId}`);
    channelRef.current = channel;

    channel.subscribe((status) => {
      setIsConnected(status === 'SUBSCRIBED');
    });

    return () => {
      channelRef.current = null;
      setIsConnected(false);
      supabase.removeChannel(channel);
    };
  }, [sessionId]);

  const publishPose = useCallback(
    async (pose: PoseDetectionResult) => {
      if (!sessionId || !channelRef.current) return;

      const payload: PoseBroadcastPayload = {
        sessionId,
        timestamp: Date.now(),
        confidence: pose.confidence,
        movementScore: pose.movementScore,
        torsoAngle: pose.torsoAngle,
        isFallDetected: pose.isFallDetected,
        isPersonDetected: pose.isPersonDetected,
        landmarks: pose.landmarks,
      };

      await channelRef.current.send({
        type: 'broadcast',
        event: 'pose-update',
        payload,
      });
    },
    [sessionId]
  );

  return { publishPose, isConnected };
}
