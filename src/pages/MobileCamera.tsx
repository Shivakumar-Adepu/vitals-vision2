import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Camera, Link2, Smartphone, Video, VideoOff, Wifi, WifiOff, Activity, Shield } from 'lucide-react';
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
    if (videoRef.current) videoRef.current.srcObject = null;
    setIsStreaming(false);
  }, [stopCamera]);

  useEffect(() => {
    return () => { handleStop(); };
  }, [handleStop]);

  if (!sessionId) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--gradient-surface)' }}>
        <Card className="w-full max-w-md glass-card neon-border border-0">
          <CardHeader>
            <CardTitle className="text-sm font-formal flex items-center gap-2">
              <Link2 className="h-4 w-4 text-destructive" />
              <span className="gradient-text-danger">Invalid Session</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground/60">
              Scan the QR code from the dashboard to join a valid real-time monitoring session.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 grid-bg" style={{ background: 'var(--gradient-surface)' }}>
      <div className="mx-auto w-full max-w-xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/10 neon-border flex items-center justify-center">
              <Activity className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-xs font-formal font-bold gradient-text">Mobile Stream</p>
              <p className="text-[8px] text-muted-foreground/40">Vitals-Vision AI</p>
            </div>
          </div>
          <Badge
            variant={isConnected ? 'default' : 'secondary'}
            className={cn('text-[9px] gap-1', isConnected && 'bg-success neon-border')}
          >
            {isConnected ? <Wifi className="h-2.5 w-2.5" /> : <WifiOff className="h-2.5 w-2.5" />}
            {isConnected ? 'Linked' : 'Waiting'}
          </Badge>
        </div>

        <Card className="glass-card neon-border border-0 overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-formal flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Smartphone className="h-3.5 w-3.5 text-primary" />
                <span className="gradient-text">Skeleton Stream</span>
              </span>
              <div className="flex items-center gap-1.5">
                <Badge variant="outline" className="text-[8px] gap-1 neon-border">
                  <Shield className="h-2.5 w-2.5" /> Privacy
                </Badge>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-lg bg-muted/20 border border-border/20 px-3 py-2">
              <p className="text-[9px] text-muted-foreground/40 uppercase tracking-wider">Session</p>
              <p className="text-sm font-bold font-mono tracking-widest text-primary/80">{sessionId}</p>
            </div>

            <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-muted/10 border border-border/20">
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
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
                  <div className="p-4 rounded-2xl bg-primary/5 neon-border animate-float">
                    <Camera className="h-10 w-10 text-primary/40" />
                  </div>
                  <div>
                    <p className="text-sm font-formal font-semibold gradient-text mb-1">Start Mobile Camera</p>
                    <p className="text-[10px] text-muted-foreground/40 max-w-xs">
                      AI maps 33 body landmarks and streams skeleton data to your dashboard in real-time.
                    </p>
                  </div>
                  {error && (
                    <p className="text-[10px] text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-1.5">{error}</p>
                  )}
                  <Button
                    onClick={handleStart}
                    className="gap-2 neon-border bg-primary/10 text-primary hover:bg-primary/20 active:scale-95 transition-transform"
                    disabled={isLoading}
                  >
                    <Video className="h-4 w-4" />
                    {isLoading ? 'Loading AI Model...' : 'Start Camera'}
                  </Button>
                </div>
              )}

              {isStreaming && (
                <div className="absolute inset-x-2 bottom-2 flex items-center justify-between rounded-xl glass-card neon-border p-2.5">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className={cn(
                        'inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-medium',
                        currentPose.isFallDetected
                          ? 'bg-destructive/20 text-destructive'
                          : currentPose.isPersonDetected
                            ? 'bg-success/20 text-success'
                            : 'bg-muted/40 text-muted-foreground'
                      )}>
                        <span className={cn('w-1.5 h-1.5 rounded-full', currentPose.isFallDetected ? 'bg-destructive animate-ping' : 'bg-current')} />
                        {currentPose.isFallDetected ? 'FALL' : currentPose.isPersonDetected ? 'Tracking' : 'Scanning'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] text-muted-foreground/50 font-mono">
                        {(currentPose.confidence * 100).toFixed(0)}% conf
                      </span>
                      <span className="text-[8px] text-muted-foreground/50 font-mono">
                        {(currentPose.movementScore * 100).toFixed(0)}% mvt
                      </span>
                      <span className="text-[8px] text-muted-foreground/50 font-mono">
                        {currentPose.torsoAngle.toFixed(0)}°
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleStop}
                    className="gap-1 text-[10px] h-7 active:scale-95 transition-transform"
                  >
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
