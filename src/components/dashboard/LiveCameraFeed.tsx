import { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Shield, Wifi, Video, VideoOff, RotateCcw, Smartphone, AlertTriangle, Brain } from 'lucide-react';
import * as mpPose from '@mediapipe/pose';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { usePoseDetection, type PoseDetectionResult, type PoseLandmark } from '@/hooks/usePoseDetection';
import { useAdvancedAIDetection, type AdvancedDetectionResult } from '@/hooks/useAdvancedAIDetection';
import { AIStatusPanel } from '@/components/dashboard/AIStatusPanel';
import type { AlertType } from '@/hooks/useMockAI';

interface LiveCameraFeedProps {
  currentStatus: AlertType;
  roomNumber?: string;
  onFallDetected?: () => void;
  onStatusChange?: (status: AlertType) => void;
  onAIResult?: (result: AdvancedDetectionResult) => void;
  remotePose?: PoseDetectionResult;
  mobileConnected?: boolean;
}

type CameraMode = 'off' | 'local' | 'mobile';

const POSE_CONNECTIONS = (mpPose as any).POSE_CONNECTIONS as Array<[number, number]>;

function drawPoseFrame(
  ctx: CanvasRenderingContext2D,
  landmarks: PoseLandmark[] | null,
  isFallDetected: boolean,
  emptyLabel: string,
  aiResult?: AdvancedDetectionResult | null
) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;

  ctx.clearRect(0, 0, width, height);
  
  // Use a neutral dark bg for the canvas regardless of theme (medical standard)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, width, height);

  // Subtle grid
  ctx.strokeStyle = 'rgba(100,160,220,0.04)';
  ctx.lineWidth = 0.5;
  for (let x = 0; x < width; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
  }
  for (let y = 0; y < height; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }

  if (!landmarks?.length) {
    ctx.fillStyle = 'rgba(148,163,184,0.6)';
    ctx.font = '13px Orbitron, Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(emptyLabel, width / 2, height / 2);
    return;
  }

  const pixelLandmarks = landmarks.map(lm => ({
    x: lm.x * width,
    y: lm.y * height,
    visibility: lm.visibility ?? 0,
  }));

  const isEmergency = aiResult?.isEmergency || isFallDetected;
  const baseColor = isEmergency ? [239, 68, 68] : [59, 130, 246];
  const glowColor = isEmergency ? 'rgba(239,68,68,' : 'rgba(59,130,246,';

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  POSE_CONNECTIONS.forEach(([startIdx, endIdx]) => {
    const start = pixelLandmarks[startIdx];
    const end = pixelLandmarks[endIdx];
    if (!start || !end || start.visibility < 0.4 || end.visibility < 0.4) return;

    ctx.strokeStyle = `${glowColor}0.15)`;
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.lineTo(end.x, end.y); ctx.stroke();

    ctx.strokeStyle = `${glowColor}0.85)`;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.lineTo(end.x, end.y); ctx.stroke();
  });

  pixelLandmarks.forEach((point, idx) => {
    if (point.visibility < 0.4) return;
    const isMajor = [0, 11, 12, 23, 24, 13, 14, 25, 26].includes(idx);
    const radius = isMajor ? 5 : 3;

    ctx.beginPath();
    ctx.arc(point.x, point.y, radius + 3, 0, 2 * Math.PI);
    ctx.fillStyle = `${glowColor}0.15)`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = `rgb(${baseColor.join(',')})`;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // HUD overlay
  ctx.fillStyle = 'rgba(148,163,184,0.5)';
  ctx.font = '9px Orbitron, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`LANDMARKS: ${landmarks.length}`, 8, 16);
  
  if (aiResult) {
    ctx.fillText(`HR: ${aiResult.estimatedHeartRate}bpm  SpO2: ${aiResult.estimatedSpO2}%`, 8, 28);
    ctx.fillText(`RESP: ${aiResult.estimatedRespiratoryRate}/min`, 8, 40);
    if (aiResult.problems.length > 0) {
      ctx.fillStyle = 'rgba(239,68,68,0.9)';
      ctx.font = '10px Orbitron, monospace';
      ctx.fillText(`⚠ ${aiResult.problems.map(p => p.toUpperCase().replace('_', ' ')).join(' • ')}`, 8, 56);
    }
  }
}

export function LiveCameraFeed({
  currentStatus,
  roomNumber = 'ICU-101',
  onFallDetected,
  onStatusChange,
  onAIResult,
  remotePose,
  mobileConnected = false,
}: LiveCameraFeedProps) {
  const [cameraMode, setCameraMode] = useState<CameraMode>('off');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [aiResult, setAiResult] = useState<AdvancedDetectionResult | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const { analyze } = useAdvancedAIDetection();

  const handlePoseUpdate = useCallback((pose: PoseDetectionResult) => {
    const result = analyze(pose);
    setAiResult(result);
    onAIResult?.(result);
    if (result.isEmergency && result.problems.includes('fall')) {
      onFallDetected?.();
      onStatusChange?.('fall');
    }
  }, [analyze, onFallDetected, onStatusChange, onAIResult]);

  const {
    isLoading, isRunning, error, currentPose, startCamera, stopCamera,
  } = usePoseDetection({
    onFallDetected: () => {},
    onPoseUpdate: handlePoseUpdate,
    fallThreshold: 50,
  });

  const activePose = mobileConnected ? (remotePose ?? {
    landmarks: null, isFallDetected: false, isPersonDetected: false,
    confidence: 0, movementScore: 0, torsoAngle: 0,
  }) : currentPose;

  useEffect(() => {
    if (mobileConnected && remotePose) {
      const result = analyze(remotePose);
      setAiResult(result);
      onAIResult?.(result);
    }
  }, [mobileConnected, remotePose, analyze, onAIResult]);

  const isLive = mobileConnected || isRunning;
  const isEmergency = aiResult?.isEmergency || activePose.isFallDetected || currentStatus === 'fall';

  const handleStartCamera = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    try {
      await startCamera(videoRef.current, canvasRef.current);
      if (videoRef.current.srcObject) streamRef.current = videoRef.current.srcObject as MediaStream;
      setCameraMode('local');
    } catch (err) { console.error('Failed to start camera:', err); }
  }, [startCamera]);

  const handleStopCamera = useCallback(() => {
    stopCamera();
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraMode('off');
  }, [stopCamera]);

  const handleSwitchCamera = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    handleStopCamera();
    const next = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    setTimeout(async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: next, width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
        if (videoRef.current && canvasRef.current) {
          videoRef.current.srcObject = stream; streamRef.current = stream;
          await startCamera(videoRef.current, canvasRef.current); setCameraMode('local');
        }
      } catch (err) { console.error('Failed to switch camera:', err); }
    }, 120);
  }, [facingMode, handleStopCamera, startCamera]);

  useEffect(() => {
    if (!mobileConnected || !canvasRef.current) return;
    if (isRunning) handleStopCamera();
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    drawPoseFrame(ctx, activePose.landmarks, activePose.isFallDetected, 'Awaiting mobile skeleton...', aiResult);
    setCameraMode('mobile');
  }, [mobileConnected, activePose, isRunning, handleStopCamera, aiResult]);

  useEffect(() => {
    if (!mobileConnected && cameraMode === 'mobile') setCameraMode(isRunning ? 'local' : 'off');
  }, [mobileConnected, cameraMode, isRunning]);

  useEffect(() => { return () => { handleStopCamera(); }; }, [handleStopCamera]);

  return (
    <div className="space-y-3">
      <Card className={cn(
        'overflow-hidden border shadow-sm transition-all duration-300',
        isEmergency ? 'border-destructive/40 shadow-destructive/10 animate-pulse-alert' : 'border-border'
      )}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="flex items-center gap-2 text-sm font-formal">
              <Camera className="h-4 w-4 text-primary" />
              <span className="gradient-text">Skeleton Monitor</span>
              <span className="text-muted-foreground text-xs font-mono">— {roomNumber}</span>
            </CardTitle>
            <div className="flex items-center gap-1.5 flex-wrap">
              <Badge variant="outline" className="flex items-center gap-1 text-[9px]">
                <Shield className="h-2.5 w-2.5" /> Privacy
              </Badge>
              <Badge variant="outline" className="text-[9px] flex items-center gap-1">
                <Brain className="h-2.5 w-2.5" /> Multi-AI
              </Badge>
              <Badge variant="outline" className="text-[9px] flex items-center gap-1">
                <Smartphone className="h-2.5 w-2.5" />
                {mobileConnected ? 'Mobile' : 'Local'}
              </Badge>
              <Badge variant={isLive ? 'default' : 'secondary'} className={cn('flex items-center gap-1 text-[9px]', isLive && 'bg-success text-success-foreground')}>
                <Wifi className="h-2.5 w-2.5" />
                {isLive ? 'Live' : 'Off'}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className={cn('relative aspect-video flex items-center justify-center overflow-hidden rounded-b-xl', isEmergency && 'bg-destructive/5')}>
            <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover opacity-0 pointer-events-none" autoPlay={false} playsInline muted />
            <canvas ref={canvasRef} width={640} height={480} className={cn('absolute inset-0 w-full h-full object-cover', !isLive && 'hidden')} />

            {cameraMode === 'off' && !mobileConnected && (
              <div className="relative z-10 flex flex-col items-center gap-4 p-8 text-center bg-muted/30">
                <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 animate-float">
                  <Camera className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-base font-formal font-semibold gradient-text">Start AI Monitoring</h3>
                <p className="text-xs text-muted-foreground max-w-sm">
                  Multi-AI analysis: Fall Detection, Seizure Detection, Respiratory Analysis, rPPG Vitals
                </p>
                <Button onClick={handleStartCamera} className="gap-2" disabled={isLoading}>
                  <Video className="h-4 w-4" />
                  {isLoading ? 'Loading AI Model...' : 'Start Camera'}
                </Button>
                {error && <p className="text-xs text-destructive">{error}</p>}
              </div>
            )}

            {mobileConnected && !activePose.isPersonDetected && (
              <div className="absolute top-2 left-2 z-20 rounded-lg bg-card/90 backdrop-blur px-2 py-1 text-[10px] text-muted-foreground border border-border">
                📡 Mobile linked • scanning for person
              </div>
            )}

            {isLive && (
              <>
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 z-10 flex-wrap">
                  <AIStatusPanel result={aiResult} compact />
                  {!mobileConnected && (
                    <div className="flex items-center gap-1.5">
                      <Button variant="secondary" size="sm" onClick={handleSwitchCamera} className="gap-1 text-[10px] h-6 px-2">
                        <RotateCcw className="h-3 w-3" /> Flip
                      </Button>
                      <Button variant="destructive" size="sm" onClick={handleStopCamera} className="gap-1 text-[10px] h-6 px-2">
                        <VideoOff className="h-3 w-3" /> Stop
                      </Button>
                    </div>
                  )}
                </div>

                {isEmergency && (
                  <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                    <div className="bg-destructive text-destructive-foreground px-6 py-3 rounded-xl shadow-lg animate-pulse-alert">
                      <div className="flex items-center gap-3">
                        <AlertTriangle className="h-7 w-7" />
                        <div>
                          <p className="text-lg font-bold font-formal tracking-wide">
                            {aiResult?.primaryProblem === 'seizure' ? 'SEIZURE DETECTED' :
                             aiResult?.primaryProblem === 'labored_breathing' ? 'RESPIRATORY ALERT' :
                             'FALL DETECTED'}
                          </p>
                          <p className="text-xs opacity-80">Immediate response required — notifying contacts</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {isLive && aiResult && (
        <AIStatusPanel result={aiResult} />
      )}
    </div>
  );
}
