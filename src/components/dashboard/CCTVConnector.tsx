import { useState, useRef, useCallback } from 'react';
import { Camera, Link2, Play, Square, Wifi, AlertCircle, Monitor } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { usePoseDetection } from '@/hooks/usePoseDetection';

interface CCTVConnectorProps {
  onFallDetected?: () => void;
  roomNumber?: string;
}

export function CCTVConnector({ onFallDetected, roomNumber = 'CCTV-01' }: CCTVConnectorProps) {
  const [rtspUrl, setRtspUrl] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const {
    isLoading,
    isRunning,
    currentPose,
    startWithVideoSource,
    stopCamera,
  } = usePoseDetection({
    onFallDetected,
    fallThreshold: 50,
  });

  const handleConnect = useCallback(async () => {
    if (!rtspUrl.trim()) {
      setError('Enter an IP camera URL (HTTP/MJPEG stream)');
      return;
    }

    if (!videoRef.current || !canvasRef.current) return;

    setError(null);

    try {
      // For browser-compatible streams (MJPEG over HTTP, HLS, or WebRTC)
      // RTSP requires a media server proxy (like mediamtx, go2rtc)
      const video = videoRef.current;

      // Check if URL is an HLS stream
      if (rtspUrl.includes('.m3u8')) {
        // HLS - use native video element or hls.js
        video.src = rtspUrl;
      } else {
        // HTTP MJPEG or direct video stream
        video.src = rtspUrl;
      }

      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.playsInline = true;

      await new Promise<void>((resolve, reject) => {
        video.onloadeddata = () => resolve();
        video.onerror = () => reject(new Error('Failed to load stream. Ensure the URL is accessible and serves a browser-compatible format (MJPEG/HLS/WebRTC).'));
        setTimeout(() => reject(new Error('Connection timeout. Check the camera URL and network.')), 15000);
      });

      await video.play();
      await startWithVideoSource(video, canvasRef.current);
      setIsConnected(true);
    } catch (err: any) {
      setError(err?.message || 'Failed to connect to camera');
      setIsConnected(false);
    }
  }, [rtspUrl, startWithVideoSource]);

  const handleDisconnect = useCallback(() => {
    stopCamera();
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.src = '';
    }
    setIsConnected(false);
  }, [stopCamera]);

  return (
    <Card className="glass-card neon-border border-0 overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-formal flex items-center justify-between">
          <span className="flex items-center gap-2">
            <div className="p-1 rounded-lg bg-accent/10">
              <Monitor className="h-3.5 w-3.5 text-accent" />
            </div>
            <span className="gradient-text">CCTV / IP Camera</span>
          </span>
          <Badge
            variant={isConnected ? 'default' : 'secondary'}
            className={cn('text-[9px] gap-1', isConnected && 'bg-success neon-border')}
          >
            <Wifi className="h-2.5 w-2.5" />
            {isConnected ? 'Connected' : 'Offline'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <Input
            placeholder="http://192.168.1.100:8080/video or .m3u8 URL"
            value={rtspUrl}
            onChange={(e) => setRtspUrl(e.target.value)}
            className="h-8 text-xs bg-muted/30 border-border/30 font-mono"
            disabled={isConnected}
          />
          <div className="flex gap-2">
            {!isConnected ? (
              <Button
                onClick={handleConnect}
                size="sm"
                className="flex-1 text-xs h-7 gap-1.5 neon-border bg-primary/10 text-primary hover:bg-primary/20"
                disabled={isLoading}
              >
                <Play className="h-3 w-3" />
                {isLoading ? 'Loading AI...' : 'Connect & Monitor'}
              </Button>
            ) : (
              <Button
                onClick={handleDisconnect}
                size="sm"
                variant="destructive"
                className="flex-1 text-xs h-7 gap-1.5"
              >
                <Square className="h-3 w-3" />
                Disconnect
              </Button>
            )}
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 p-2 rounded-lg bg-destructive/10 border border-destructive/20">
            <AlertCircle className="h-3.5 w-3.5 text-destructive shrink-0 mt-0.5" />
            <p className="text-[10px] text-destructive/80">{error}</p>
          </div>
        )}

        {/* Hidden video + visible canvas */}
        <div className="relative aspect-video rounded-lg overflow-hidden bg-muted/20 border border-border/20">
          <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover opacity-0 pointer-events-none" />
          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            className={cn('absolute inset-0 w-full h-full object-cover', !isRunning && 'hidden')}
          />

          {!isConnected && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center p-4">
              <Camera className="h-8 w-8 text-muted-foreground/20" />
              <p className="text-[10px] text-muted-foreground/40">
                Enter IP camera URL to start skeleton monitoring
              </p>
              <div className="text-[8px] text-muted-foreground/30 space-y-0.5">
                <p>Supported: MJPEG over HTTP, HLS (.m3u8)</p>
                <p>For RTSP cameras, use a proxy like go2rtc or mediamtx</p>
              </div>
            </div>
          )}

          {isConnected && isRunning && (
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between rounded-lg bg-card/80 backdrop-blur-sm p-1.5 border border-border/20">
              <div className="flex items-center gap-2">
                <span className={cn(
                  'inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-medium',
                  currentPose.isFallDetected
                    ? 'bg-destructive/20 text-destructive'
                    : currentPose.isPersonDetected
                      ? 'bg-success/20 text-success'
                      : 'bg-muted/50 text-muted-foreground'
                )}>
                  <span className={cn('w-1.5 h-1.5 rounded-full', currentPose.isFallDetected ? 'bg-destructive animate-ping' : 'bg-current')} />
                  {currentPose.isFallDetected ? 'FALL' : currentPose.isPersonDetected ? 'Tracking' : 'Scanning'}
                </span>
                <Badge variant="secondary" className="text-[8px] font-mono bg-muted/40">
                  {(currentPose.confidence * 100).toFixed(0)}%
                </Badge>
              </div>
              <Badge variant="outline" className="text-[8px] font-mono neon-border">{roomNumber}</Badge>
            </div>
          )}
        </div>

        <div className="rounded-lg bg-muted/10 border border-border/10 p-2">
          <p className="text-[9px] text-muted-foreground/50 leading-relaxed">
            <span className="text-primary font-medium">Hospital Setup:</span> Connect IP cameras (Hikvision, Dahua, Axis) via HTTP MJPEG stream or use a media proxy (go2rtc, mediamtx) to convert RTSP → HLS/WebRTC for browser compatibility.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
