import { useEffect, useRef, useState, useCallback } from 'react';
import * as mpPose from '@mediapipe/pose';
import type { Results } from '@mediapipe/pose';

const POSE_CONNECTIONS = (mpPose as any).POSE_CONNECTIONS as Array<[number, number]>;

type PoseInstance = {
  setOptions: (options: Record<string, unknown>) => void;
  onResults: (callback: (results: Results) => void) => void;
  initialize: () => Promise<void>;
  send: (input: { image: HTMLVideoElement }) => Promise<void>;
  close: () => void;
};

export interface PoseLandmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface PoseDetectionResult {
  landmarks: PoseLandmark[] | null;
  isFallDetected: boolean;
  isPersonDetected: boolean;
  confidence: number;
  movementScore: number;
  torsoAngle: number;
}

interface UsePoseDetectionOptions {
  onFallDetected?: () => void;
  onPoseUpdate?: (result: PoseDetectionResult) => void;
  fallThreshold?: number; // Hip-to-shoulder angle threshold for fall detection
}

export function usePoseDetection(options: UsePoseDetectionOptions = {}) {
  const { onFallDetected, onPoseUpdate, fallThreshold = 45 } = options;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const poseRef = useRef<PoseInstance | null>(null);
  const rafRef = useRef<number | null>(null);
  const previousLandmarksRef = useRef<PoseLandmark[] | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPose, setCurrentPose] = useState<PoseDetectionResult>({
    landmarks: null,
    isFallDetected: false,
    isPersonDetected: false,
    confidence: 0,
    movementScore: 0,
    torsoAngle: 0,
  });

  const fallDetectedRef = useRef(false);
  const lastFallTimeRef = useRef(0);

  const calculateTorsoAngle = useCallback((landmarks: PoseLandmark[]): number => {
    if (!landmarks || landmarks.length < 33) return 0;

    const leftShoulder = landmarks[11];
    const rightShoulder = landmarks[12];
    const leftHip = landmarks[23];
    const rightHip = landmarks[24];

    const visibilityThreshold = 0.5;
    if (
      (leftShoulder.visibility || 0) < visibilityThreshold ||
      (rightShoulder.visibility || 0) < visibilityThreshold ||
      (leftHip.visibility || 0) < visibilityThreshold ||
      (rightHip.visibility || 0) < visibilityThreshold
    ) {
      return 0;
    }

    const midShoulder = {
      x: (leftShoulder.x + rightShoulder.x) / 2,
      y: (leftShoulder.y + rightShoulder.y) / 2,
    };
    const midHip = {
      x: (leftHip.x + rightHip.x) / 2,
      y: (leftHip.y + rightHip.y) / 2,
    };

    const dx = midShoulder.x - midHip.x;
    const dy = midShoulder.y - midHip.y;
    return Math.abs(Math.atan2(dx, -dy) * (180 / Math.PI));
  }, []);

  const calculateMovementScore = useCallback((landmarks: PoseLandmark[]): number => {
    const previous = previousLandmarksRef.current;
    previousLandmarksRef.current = landmarks;

    if (!previous || previous.length !== landmarks.length) {
      return 0;
    }

    const totalDelta = landmarks.reduce((sum, landmark, index) => {
      const prev = previous[index];
      const dx = landmark.x - prev.x;
      const dy = landmark.y - prev.y;
      return sum + Math.sqrt(dx * dx + dy * dy);
    }, 0);

    return Math.min(totalDelta / landmarks.length * 10, 1);
  }, []);

  // Calculate if person has fallen based on body orientation
  const detectFall = useCallback((landmarks: PoseLandmark[]): boolean => {
    if (!landmarks || landmarks.length < 33) return false;

    const nose = landmarks[0];
    const torsoAngle = calculateTorsoAngle(landmarks);
    const midShoulderY = (landmarks[11].y + landmarks[12].y) / 2;

    const isTorsoHorizontal = torsoAngle > fallThreshold;
    const isShouldersLow = midShoulderY > 0.55;
    const isNoseLow = nose.y > 0.6;

    return isTorsoHorizontal && (isShouldersLow || isNoseLow);
  }, [calculateTorsoAngle, fallThreshold]);

  // Draw skeleton on canvas
  const drawSkeleton = useCallback((
    ctx: CanvasRenderingContext2D,
    landmarks: PoseLandmark[],
    isFall: boolean
  ) => {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw semi-transparent background
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.fillRect(0, 0, width, height);

    // Convert landmarks to pixel coordinates
    const pixelLandmarks = landmarks.map(lm => ({
      x: lm.x * width,
      y: lm.y * height,
      z: lm.z,
      visibility: lm.visibility,
    }));

    // Define colors based on fall status
    const skeletonColor = isFall ? '#ef4444' : '#22c55e';
    const jointColor = isFall ? '#dc2626' : '#16a34a';

    // Draw connections
    ctx.strokeStyle = skeletonColor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.shadowColor = skeletonColor;
    ctx.shadowBlur = 10;

    POSE_CONNECTIONS.forEach(([startIdx, endIdx]) => {
      const start = pixelLandmarks[startIdx];
      const end = pixelLandmarks[endIdx];
      
      if (
        (start.visibility || 0) > 0.5 &&
        (end.visibility || 0) > 0.5
      ) {
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      }
    });

    // Draw joints
    ctx.shadowBlur = 15;
    pixelLandmarks.forEach((lm, idx) => {
      if ((lm.visibility || 0) > 0.5) {
        ctx.beginPath();
        // Larger circles for major joints
        const radius = [0, 11, 12, 23, 24, 13, 14, 25, 26].includes(idx) ? 8 : 5;
        ctx.arc(lm.x, lm.y, radius, 0, 2 * Math.PI);
        ctx.fillStyle = jointColor;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });

    ctx.shadowBlur = 0;
  }, []);

  // Process pose results
  const onResults = useCallback((results: Results) => {
    if (!canvasRef.current) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const isPersonDetected = !!results.poseLandmarks?.length;
    let isFallDetected = false;
    let confidence = 0;
    let movementScore = 0;
    let torsoAngle = 0;

    if (isPersonDetected && results.poseLandmarks) {
      const landmarks = results.poseLandmarks as PoseLandmark[];

      confidence = landmarks.reduce((sum, lm) => sum + (lm.visibility || 0), 0) / landmarks.length;
      movementScore = calculateMovementScore(landmarks);
      torsoAngle = calculateTorsoAngle(landmarks);
      isFallDetected = detectFall(landmarks);

      drawSkeleton(ctx, landmarks, isFallDetected);

      const now = Date.now();
      if (isFallDetected && !fallDetectedRef.current && now - lastFallTimeRef.current > 5000) {
        fallDetectedRef.current = true;
        lastFallTimeRef.current = now;
        onFallDetected?.();

        setTimeout(() => {
          fallDetectedRef.current = false;
        }, 3000);
      } else if (!isFallDetected) {
        fallDetectedRef.current = false;
      }

      const result: PoseDetectionResult = {
        landmarks,
        isFallDetected,
        isPersonDetected: true,
        confidence,
        movementScore,
        torsoAngle,
      };

      setCurrentPose(result);
      onPoseUpdate?.(result);
    } else {
      previousLandmarksRef.current = null;
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '16px Times New Roman, serif';
      ctx.textAlign = 'center';
      ctx.fillText('No person detected', ctx.canvas.width / 2, ctx.canvas.height / 2);

      const result: PoseDetectionResult = {
        landmarks: null,
        isFallDetected: false,
        isPersonDetected: false,
        confidence: 0,
        movementScore: 0,
        torsoAngle: 0,
      };

      setCurrentPose(result);
      onPoseUpdate?.(result);
    }
  }, [calculateMovementScore, calculateTorsoAngle, detectFall, drawSkeleton, onFallDetected, onPoseUpdate]);

  // Detect if running on mobile
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

  // Initialize MediaPipe Pose
  const initializePose = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const PoseCtor =
        (mpPose as any).Pose ??
        (mpPose as any).default?.Pose ??
        (mpPose as any).default;

      if (typeof PoseCtor !== 'function') {
        throw new Error('MediaPipe Pose failed to load. Please refresh and try again.');
      }

      const pose = new PoseCtor({
        locateFile: (file: string) => `/mediapipe/pose/${file}`,
      }) as PoseInstance;

      pose.setOptions({
        modelComplexity: isMobile ? 0 : 1,
        smoothLandmarks: true,
        enableSegmentation: false,
        smoothSegmentation: false,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      pose.onResults(onResults);

      await Promise.race([
        pose.initialize(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Model loading timed out. Please refresh and try again.')), 30000)
        ),
      ]);

      poseRef.current = pose;
      setIsLoading(false);
    } catch (err) {
      console.error('Failed to initialize MediaPipe Pose:', err);
      setError(err instanceof Error ? err.message : 'Failed to initialize pose detection');
      setIsLoading(false);
    }
  }, [onResults, isMobile]);

  // Start camera - gets user media and processes frames via requestAnimationFrame
  const startCamera = useCallback(async (videoElement: HTMLVideoElement, canvasElement: HTMLCanvasElement) => {
    videoRef.current = videoElement;
    canvasRef.current = canvasElement;

    if (!poseRef.current) {
      await initializePose();
    }

    if (!poseRef.current) {
      setError('Pose detection not initialized');
      return;
    }

    try {
      // Get camera stream if not already set
      if (!videoElement.srcObject) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment',
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
          audio: false,
        });
        videoElement.srcObject = stream;
        videoElement.muted = true;
        videoElement.playsInline = true;
      }

      // Explicitly play after user gesture
      await videoElement.play().catch(e => console.warn('Video play failed:', e));

      // Wait for video to be ready
      await new Promise<void>((resolve) => {
        if (videoElement.readyState >= 2) {
          resolve();
        } else {
          videoElement.onloadeddata = () => resolve();
        }
      });

      // Process frames with requestAnimationFrame instead of MediaPipe Camera
      let processing = false;
      const processFrame = async () => {
        if (poseRef.current && videoElement.readyState >= 2 && !processing) {
          processing = true;
          try {
            await poseRef.current.send({ image: videoElement });
          } catch (e) {
            console.warn('Frame processing error:', e);
          }
          processing = false;
        }
        rafRef.current = requestAnimationFrame(processFrame);
      };

      setIsRunning(true);
      rafRef.current = requestAnimationFrame(processFrame);
    } catch (err) {
      console.error('Failed to start camera:', err);
      setError('Failed to access camera. Please allow camera permissions.');
    }
  }, [initializePose]);

  // Start with external video source (for IP camera)
  const startWithVideoSource = useCallback(async (
    videoElement: HTMLVideoElement,
    canvasElement: HTMLCanvasElement
  ) => {
    videoRef.current = videoElement;
    canvasRef.current = canvasElement;

    if (!poseRef.current) {
      await initializePose();
    }

    if (!poseRef.current) {
      setError('Pose detection not initialized');
      return;
    }

    // Process frames manually
    const processFrame = async () => {
      if (poseRef.current && videoElement.readyState >= 2 && isRunning) {
        await poseRef.current.send({ image: videoElement });
      }
      if (isRunning) {
        requestAnimationFrame(processFrame);
      }
    };

    setIsRunning(true);
    processFrame();
  }, [initializePose, isRunning]);

  // Stop camera
  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (cameraRef.current) {
      cameraRef.current.stop();
      cameraRef.current = null;
    }
    setIsRunning(false);
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      stopCamera();
      if (poseRef.current) {
        poseRef.current.close();
      }
    };
  }, [stopCamera]);

  return {
    isLoading,
    isRunning,
    error,
    currentPose,
    startCamera,
    startWithVideoSource,
    stopCamera,
    initializePose,
  };
}
