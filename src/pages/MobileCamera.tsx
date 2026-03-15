import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Camera, Link2, Smartphone, Video, VideoOff, Wifi, WifiOff } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { usePoseDetection, type PoseDetectionResult } from '@/hooks/usePoseDetection';
import { useSkeletonPublisher } from '@/hooks/useRealtimeSkeletonStream';

const PUSH_INTERVAL_MS = 120;

export default function MobileCamera() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session');

  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastPushRef = useRef(0);

  const { publishPose, isConnected } = useSkeletonPublisher(sessionId);

  const handlePoseUpdate = useCallback(
    async (pose: PoseDetectionResult) => {
      const now = Date.now();
      if (now - lastPushRef.current < PUSH_INTERVAL_MS) return;
      lastPushRef.current = now;
      await publishPose(pose);
    },
    [publishPose]
  );

  const {
    isLoading,
    isRunning,
    currentPose,
    startCamera,
    stopCamera,
  } = usePoseDetection({
    onPoseUpdate: handlePoseUpdate,
    fallThreshold: 50,
  });

  const handleStart = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setError(null);
    try {
      await startCamera(videoRef.current, canvasRef.current);
      if (videoRef.current.srcObject) {
        streamRef.current = videoRef.current.srcObject as MediaStream;
      }
      setIsStreaming(true);
    } catch (err: any) {
      setError(err?.message || 'Camera permission denied');
    }
  }, [startCamera]);

  const handleStop = useCallback(() => {
    stopCamera();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
  }, [stopCamera]);

  useEffect(() => {
    return () => {
      handleStop();
    };
  }, [handleStop]);

  if (!sessionId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-base font-formal flex items-center gap-2">
              <Link2 className="h-4 w-4 text-primary" /> Invalid Mobile Link
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Please scan the QR code from the dashboard to join a valid real-time session.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mx-auto w-full max-w-xl space-y-4">
        <Card className="border-border/60 bg-card/95 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-formal flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-primary" /> Mobile Skeleton Stream
              </span>
              <Badge variant={isConnected ? 'default' : 'secondary'} className={cn('text-[10px]', isConnected && 'bg-success')}>
                {isConnected ? <Wifi className="h-3 w-3 mr-1" /> : <WifiOff className="h-3 w-3 mr-1" />}
                {isConnected ? 'Linked to Dashboard' : 'Waiting Dashboard'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-lg border border-border/70 bg-muted/40 px-3 py-2">
              <p className="text-[11px] text-muted-foreground">Session ID</p>
              <p className="text-sm font-semibold tracking-wide">{sessionId}</p>
            </div>

            <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-camera-bg">
              <video
                ref={videoRef}
                className="absolute inset-0 h-full w-full object-cover opacity-0 pointer-events-none"
                playsInline
                muted
              />
              <canvas
                ref={canvasRef}
                width={480}
                height={640}
                className={cn('absolute inset-0 h-full w-full object-cover', !isRunning && 'hidden')}
              />

              {!isStreaming && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                  <Camera className="h-12 w-12 text-muted-foreground/40" />
                  <p className="text-sm text-muted-foreground">Start mobile camera to publish 33-point live skeleton.</p>
                  {error && <p className="text-xs text-destructive">{error}</p>}
                  <Button onClick={handleStart} className="gap-2" disabled={isLoading}>
                    <Video className="h-4 w-4" />
                    {isLoading ? 'Loading AI...' : 'Start Mobile Camera'}
                  </Button>
                </div>
              )}

              {isStreaming && (
                <div className="absolute inset-x-2 bottom-2 flex items-center justify-between rounded-lg bg-background/70 p-2 backdrop-blur-sm">
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-medium">
                      {currentPose.isPersonDetected ? 'Person detected' : 'Scanning'}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      Confidence {(currentPose.confidence * 100).toFixed(0)}% • Movement {(currentPose.movementScore * 100).toFixed(0)}%
                    </p>
                  </div>
                  <Button variant="destructive" size="sm" onClick={handleStop} className="gap-1 text-xs">
                    <VideoOff className="h-3 w-3" /> Stop
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
