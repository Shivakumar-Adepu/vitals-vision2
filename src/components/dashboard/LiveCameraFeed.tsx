import { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Shield, Wifi, Video, VideoOff, RotateCcw, Smartphone, AlertTriangle } from 'lucide-react';
import * as mpPose from '@mediapipe/pose';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { usePoseDetection, type PoseDetectionResult, type PoseLandmark } from '@/hooks/usePoseDetection';
import type { AlertType } from '@/hooks/useMockAI';

interface LiveCameraFeedProps {
  currentStatus: AlertType;
  roomNumber?: string;
  onFallDetected?: () => void;
  onStatusChange?: (status: AlertType) => void;
  remotePose?: PoseDetectionResult;
  mobileConnected?: boolean;
}

type CameraMode = 'off' | 'local' | 'mobile';

const POSE_CONNECTIONS = (mpPose as any).POSE_CONNECTIONS as Array<[number, number]>;

function drawPoseFrame(
  ctx: CanvasRenderingContext2D,
  landmarks: PoseLandmark[] | null,
  isFallDetected: boolean,
  emptyLabel: string
) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = 'hsl(220 13% 18% / 0.92)';
  ctx.fillRect(0, 0, width, height);

  if (!landmarks?.length) {
    ctx.fillStyle = 'hsl(215 16% 47%)';
    ctx.font = '16px Times New Roman, serif';
    ctx.textAlign = 'center';
    ctx.fillText(emptyLabel, width / 2, height / 2);
    return;
  }

  const pixelLandmarks = landmarks.map((landmark) => ({
    x: landmark.x * width,
    y: landmark.y * height,
    visibility: landmark.visibility ?? 0,
  }));

  const skeletonColor = isFallDetected ? 'hsl(var(--destructive))' : 'hsl(var(--success))';
  const jointColor = isFallDetected ? 'hsl(var(--destructive))' : 'hsl(var(--success))';

  ctx.strokeStyle = skeletonColor;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';

  POSE_CONNECTIONS.forEach(([startIdx, endIdx]) => {
    const start = pixelLandmarks[startIdx];
    const end = pixelLandmarks[endIdx];
    if (!start || !end) return;
    if (start.visibility < 0.45 || end.visibility < 0.45) return;

    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  });

  pixelLandmarks.forEach((point, idx) => {
    if (point.visibility < 0.45) return;
    const radius = [0, 11, 12, 23, 24, 13, 14, 25, 26].includes(idx) ? 7 : 4;

    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = jointColor;
    ctx.fill();
    ctx.strokeStyle = 'hsl(var(--background))';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });
}

export function LiveCameraFeed({
  currentStatus,
  roomNumber = 'ICU-101',
  onFallDetected,
  onStatusChange,
  remotePose,
  mobileConnected = false,
}: LiveCameraFeedProps) {
  const [cameraMode, setCameraMode] = useState<CameraMode>('off');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const {
    isLoading,
    isRunning,
    error,
    currentPose,
    startCamera,
    stopCamera,
  } = usePoseDetection({
    onFallDetected: () => {
      onFallDetected?.();
      onStatusChange?.('fall');
    },
    fallThreshold: 50,
  });

  const activePose = mobileConnected ? (remotePose ?? {
    landmarks: null,
    isFallDetected: false,
    isPersonDetected: false,
    confidence: 0,
    movementScore: 0,
    torsoAngle: 0,
  }) : currentPose;

  const isLive = mobileConnected || isRunning;
  const isFallDetected = activePose.isFallDetected || currentStatus === 'fall';

  const handleStartCamera = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    try {
      await startCamera(videoRef.current, canvasRef.current);
      if (videoRef.current.srcObject) {
        streamRef.current = videoRef.current.srcObject as MediaStream;
      }
      setCameraMode('local');
    } catch (err) {
      console.error('Failed to start camera:', err);
    }
  }, [startCamera]);

  const handleStopCamera = useCallback(() => {
    stopCamera();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraMode('off');
  }, [stopCamera]);

  const handleSwitchCamera = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    handleStopCamera();
    const nextFacingMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacingMode);

    setTimeout(async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: nextFacingMode, width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });

        if (videoRef.current && canvasRef.current) {
          videoRef.current.srcObject = stream;
          streamRef.current = stream;
          await startCamera(videoRef.current, canvasRef.current);
          setCameraMode('local');
        }
      } catch (err) {
        console.error('Failed to switch camera:', err);
      }
    }, 120);
  }, [facingMode, handleStopCamera, startCamera]);

  useEffect(() => {
    if (!mobileConnected || !canvasRef.current) return;

    if (isRunning) {
      handleStopCamera();
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    drawPoseFrame(ctx, activePose.landmarks, activePose.isFallDetected, 'Waiting for mobile skeleton stream...');
    setCameraMode('mobile');
  }, [mobileConnected, activePose, isRunning, handleStopCamera]);

  useEffect(() => {
    if (!mobileConnected && cameraMode === 'mobile') {
      setCameraMode(isRunning ? 'local' : 'off');
    }
  }, [mobileConnected, cameraMode, isRunning]);

  useEffect(() => {
    return () => {
      handleStopCamera();
    };
  }, [handleStopCamera]);

  return (
    <Card className={cn('overflow-hidden transition-all duration-300 bg-card/95 border-border/70', isFallDetected && 'ring-2 ring-destructive animate-pulse-alert')}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="flex items-center gap-2 font-formal">
            <Camera className="h-5 w-5 text-primary" />
            Live Skeleton Monitoring - {roomNumber}
          </CardTitle>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="flex items-center gap-1 text-[10px]">
              <Shield className="h-3 w-3" />
              Privacy Mode
            </Badge>
            <Badge variant="outline" className="text-[10px] flex items-center gap-1">
              <Smartphone className="h-3 w-3" />
              {mobileConnected ? 'QR Mobile Source' : 'Local Source'}
            </Badge>
            <Badge variant={isLive ? 'default' : 'secondary'} className={cn('flex items-center gap-1 text-[10px]', isLive && 'bg-success')}>
              <Wifi className="h-3 w-3" />
              {isLive ? 'Live' : 'Offline'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className={cn('relative aspect-video bg-camera-bg flex items-center justify-center overflow-hidden', isFallDetected && 'bg-destructive/20')}>
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover opacity-0 pointer-events-none"
            autoPlay={false}
            playsInline
            muted
          />

          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            className={cn('absolute inset-0 w-full h-full object-cover', !isLive && 'hidden')}
          />

          {cameraMode === 'off' && !mobileConnected && (
            <div className="relative z-10 flex flex-col items-center gap-4 p-8 text-center">
              <h3 className="text-lg font-formal font-semibold text-muted-foreground">Start Real-Time Skeleton Monitoring</h3>
              <p className="text-sm text-muted-foreground/80 max-w-md">
                Use local camera or connect mobile via QR to stream movement, posture angle, and confidence in real time.
              </p>
              <Button onClick={handleStartCamera} size="lg" className="flex items-center gap-2" disabled={isLoading}>
                <Video className="h-5 w-5" />
                {isLoading ? 'Loading AI...' : 'Start Camera'}
              </Button>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
          )}

          {mobileConnected && !activePose.isPersonDetected && (
            <div className="absolute top-3 left-3 z-20 rounded-md bg-background/70 px-2 py-1 text-[11px] text-muted-foreground backdrop-blur-sm">
              Mobile connected • waiting for visible person
            </div>
          )}

          {isLive && (
            <>
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 z-10 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium',
                      isFallDetected
                        ? 'bg-destructive text-destructive-foreground'
                        : activePose.isPersonDetected
                          ? 'bg-success/80 text-success-foreground'
                          : 'bg-muted text-muted-foreground'
                    )}
                  >
                    <span className={cn('w-2 h-2 rounded-full', isFallDetected ? 'bg-destructive-foreground animate-ping' : 'bg-current')} />
                    {isFallDetected ? 'FALL DETECTED' : activePose.isPersonDetected ? 'Person Detected' : 'Scanning...'}
                  </span>
                  <Badge variant="secondary" className="text-[10px]">
                    Confidence {(activePose.confidence * 100).toFixed(0)}%
                  </Badge>
                  <Badge variant="secondary" className="text-[10px]">
                    Movement {(activePose.movementScore * 100).toFixed(0)}%
                  </Badge>
                  <Badge variant="secondary" className="text-[10px]">
                    Torso {activePose.torsoAngle.toFixed(0)}°
                  </Badge>
                </div>
                {!mobileConnected && (
                  <div className="flex items-center gap-2">
                    <Button variant="secondary" size="sm" onClick={handleSwitchCamera} className="gap-1 text-xs">
                      <RotateCcw className="h-3.5 w-3.5" /> Flip
                    </Button>
                    <Button variant="destructive" size="sm" onClick={handleStopCamera} className="gap-1 text-xs">
                      <VideoOff className="h-3.5 w-3.5" /> Stop
                    </Button>
                  </div>
                )}
              </div>

              {isFallDetected && (
                <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                  <div className="bg-destructive/90 text-destructive-foreground px-8 py-4 rounded-xl animate-pulse-alert">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="h-8 w-8" />
                      <div>
                        <p className="text-xl font-bold font-formal">FALL DETECTED!</p>
                        <p className="text-sm opacity-90">Immediate response required</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          <div className="absolute inset-0 opacity-5 pointer-events-none">
            <div
              className="w-full h-full"
              style={{
                backgroundImage:
                  'linear-gradient(hsl(142 76% 55% / 0.3) 1px, transparent 1px), linear-gradient(90deg, hsl(142 76% 55% / 0.3) 1px, transparent 1px)',
                backgroundSize: '40px 40px',
              }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
