import { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Shield, Wifi, Video, VideoOff, RotateCcw, Smartphone, Monitor, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { usePoseDetection } from '@/hooks/usePoseDetection';
import type { AlertType } from '@/hooks/useMockAI';

interface LiveCameraFeedProps {
  currentStatus: AlertType;
  roomNumber?: string;
  onFallDetected?: () => void;
  onStatusChange?: (status: AlertType) => void;
}

type CameraMode = 'off' | 'local' | 'mobile';

export function LiveCameraFeed({ 
  currentStatus, 
  roomNumber = 'ICU-101',
  onFallDetected,
  onStatusChange 
}: LiveCameraFeedProps) {
  const [cameraMode, setCameraMode] = useState<CameraMode>('off');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [showVideo, setShowVideo] = useState(true);
  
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

  // Start local camera
  const handleStartCamera = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    try {
      await startCamera(videoRef.current, canvasRef.current);
      setCameraMode('local');
    } catch (err) {
      console.error('Failed to start camera:', err);
    }
  }, [startCamera]);

  // Stop camera
  const handleStopCamera = useCallback(() => {
    stopCamera();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraMode('off');
  }, [stopCamera]);

  // Switch camera facing
  const handleSwitchCamera = useCallback(async () => {
    handleStopCamera();
    const newFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(newFacing);
    
    // Restart with new facing mode
    setTimeout(() => {
      if (videoRef.current && canvasRef.current) {
        navigator.mediaDevices.getUserMedia({
          video: { facingMode: newFacing, width: 640, height: 480 },
          audio: false,
        }).then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            streamRef.current = stream;
            startCamera(videoRef.current, canvasRef.current!);
            setCameraMode('local');
          }
        });
      }
    }, 100);
  }, [facingMode, handleStopCamera, startCamera]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      handleStopCamera();
    };
  }, [handleStopCamera]);

  const isFallDetected = currentPose.isFallDetected || currentStatus === 'fall';

  return (
    <Card className={cn(
      'overflow-hidden transition-all duration-300',
      isFallDetected && 'ring-2 ring-destructive animate-pulse-alert'
    )}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="flex items-center gap-2 font-formal">
            <Camera className="h-5 w-5 text-primary" />
            Live Camera Feed - {roomNumber}
          </CardTitle>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="flex items-center gap-1">
              <Shield className="h-3 w-3" />
              Privacy Mode
            </Badge>
            <Badge 
              variant={isRunning ? 'default' : 'secondary'} 
              className={cn(
                'flex items-center gap-1',
                isRunning && 'bg-success'
              )}
            >
              <Wifi className="h-3 w-3" />
              {isRunning ? 'Live' : 'Offline'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className={cn(
          'relative aspect-video bg-camera-bg flex items-center justify-center overflow-hidden',
          isFallDetected && 'bg-destructive/20'
        )}>
          {/* Hidden video element for camera input */}
          <video
            ref={videoRef}
            className={cn(
              'absolute inset-0 w-full h-full object-cover',
              showVideo ? 'opacity-30' : 'opacity-0'
            )}
            autoPlay={false}
            playsInline
            muted
          />
          
          {/* Canvas for skeleton overlay */}
          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            className={cn(
              'absolute inset-0 w-full h-full object-cover',
              !isRunning && 'hidden'
            )}
          />

          {/* Camera controls overlay */}
          {cameraMode === 'off' && (
            <div className="relative z-10 flex flex-col items-center gap-4 p-8">
              <div className="text-center mb-4">
                <h3 className="text-lg font-formal font-semibold text-muted-foreground mb-2">
                  Start Camera Monitoring
                </h3>
                <p className="text-sm text-muted-foreground/70 max-w-md">
                  Enable your camera to see real-time AI pose detection with privacy-preserving skeleton overlay
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  onClick={handleStartCamera}
                  size="lg"
                  className="flex items-center gap-2"
                  disabled={isLoading}
                >
                  <Video className="h-5 w-5" />
                  {isLoading ? 'Loading AI...' : 'Start Camera'}
                </Button>
              </div>

              {error && (
                <p className="text-sm text-destructive mt-2">{error}</p>
              )}
            </div>
          )}

          {/* Loading state */}
          {isLoading && cameraMode !== 'off' && (
            <div className="absolute inset-0 flex items-center justify-center bg-camera-bg/80 z-20">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">Loading MediaPipe AI...</p>
              </div>
            </div>
          )}

          {/* Status overlay */}
          {isRunning && (
            <>
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between z-10">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    'inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium',
                    isFallDetected 
                      ? 'bg-destructive text-destructive-foreground' 
                      : currentPose.isPersonDetected
                        ? 'bg-success/80 text-success-foreground'
                        : 'bg-muted text-muted-foreground'
                  )}>
                    <span className={cn(
                      'w-2 h-2 rounded-full',
                      isFallDetected 
                        ? 'bg-destructive-foreground animate-ping' 
                        : 'bg-current'
                    )} />
                    {isFallDetected 
                      ? 'FALL DETECTED' 
                      : currentPose.isPersonDetected 
                        ? 'Person Detected' 
                        : 'Scanning...'}
                  </span>
                  {currentPose.isPersonDetected && (
                    <Badge variant="secondary" className="text-xs">
                      Confidence: {(currentPose.confidence * 100).toFixed(0)}%
                    </Badge>
                  )}
                </div>
                <div className="text-xs text-muted-foreground/70 bg-background/30 px-2 py-1 rounded">
                  {new Date().toLocaleTimeString()}
                </div>
              </div>

              {/* Camera controls */}
              <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleStopCamera}
                  className="flex items-center gap-1"
                >
                  <VideoOff className="h-4 w-4" />
                  Stop
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleSwitchCamera}
                  className="flex items-center gap-1"
                >
                  <RotateCcw className="h-4 w-4" />
                  Flip
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowVideo(!showVideo)}
                  className="flex items-center gap-1"
                >
                  {showVideo ? <Monitor className="h-4 w-4" /> : <Smartphone className="h-4 w-4" />}
                  {showVideo ? 'Hide Video' : 'Show Video'}
                </Button>
              </div>

              {/* AI Processing indicator */}
              <div className="absolute top-4 right-4 z-10">
                <div className="flex items-center gap-2 bg-background/30 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                  <div className="w-2 h-2 rounded-full bg-success animate-status-pulse" />
                  <span className="text-xs text-muted-foreground">MediaPipe AI Active</span>
                </div>
              </div>

              {/* Fall Alert Overlay */}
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

          {/* Grid overlay for visual effect */}
          <div className="absolute inset-0 opacity-5 pointer-events-none">
            <div className="w-full h-full" style={{
              backgroundImage: 'linear-gradient(hsl(142 76% 55% / 0.3) 1px, transparent 1px), linear-gradient(90deg, hsl(142 76% 55% / 0.3) 1px, transparent 1px)',
              backgroundSize: '40px 40px'
            }} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
