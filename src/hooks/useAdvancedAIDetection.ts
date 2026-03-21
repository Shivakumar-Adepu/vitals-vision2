import { useRef, useCallback } from 'react';
import type { PoseLandmark, PoseDetectionResult } from './usePoseDetection';

export type DetectedProblem = 
  | 'fall' | 'seizure' | 'labored_breathing' 
  | 'out_of_bed' | 'delirium' | 'sleep_disorder'
  | 'abnormal_heart_rate' | 'low_spo2' | 'none';

export interface AdvancedDetectionResult {
  primaryProblem: DetectedProblem;
  problems: DetectedProblem[];
  confidence: number;
  details: Record<string, number | string>;
  estimatedHeartRate: number;
  estimatedSpO2: number;
  estimatedRespiratoryRate: number;
  seizureScore: number;
  fallScore: number;
  breathingScore: number;
  deliriumScore: number;
  isEmergency: boolean;
}

const HISTORY_SIZE = 90; // ~3 seconds at 30fps

export function useAdvancedAIDetection() {
  const landmarkHistory = useRef<PoseLandmark[][]>([]);
  const chestYHistory = useRef<number[]>([]);
  const wristDeltaHistory = useRef<number[]>([]);
  const headDeltaHistory = useRef<number[]>([]);
  const prevLandmarks = useRef<PoseLandmark[] | null>(null);

  const analyze = useCallback((pose: PoseDetectionResult): AdvancedDetectionResult => {
    const empty: AdvancedDetectionResult = {
      primaryProblem: 'none', problems: [], confidence: 0, details: {},
      estimatedHeartRate: 72, estimatedSpO2: 98, estimatedRespiratoryRate: 16,
      seizureScore: 0, fallScore: 0, breathingScore: 0, deliriumScore: 0, isEmergency: false,
    };

    if (!pose.landmarks || pose.landmarks.length < 33) return empty;

    const lm = pose.landmarks;
    landmarkHistory.current.push([...lm]);
    if (landmarkHistory.current.length > HISTORY_SIZE) landmarkHistory.current.shift();

    const problems: DetectedProblem[] = [];
    const details: Record<string, number | string> = {};

    // === 1. FALL DETECTION (Enhanced torso + velocity analysis) ===
    const leftShoulder = lm[11], rightShoulder = lm[12];
    const leftHip = lm[23], rightHip = lm[24];
    const nose = lm[0];
    
    const midShoulderY = (leftShoulder.y + rightShoulder.y) / 2;
    const midHipY = (leftHip.y + rightHip.y) / 2;
    const midShoulderX = (leftShoulder.x + rightShoulder.x) / 2;
    const midHipX = (leftHip.x + rightHip.x) / 2;

    const torsoAngle = Math.abs(Math.atan2(midShoulderX - midHipX, -(midShoulderY - midHipY)) * (180 / Math.PI));
    
    // Velocity-based fall detection
    let verticalVelocity = 0;
    if (prevLandmarks.current) {
      const prevMidHipY = (prevLandmarks.current[23].y + prevLandmarks.current[24].y) / 2;
      verticalVelocity = midHipY - prevMidHipY;
    }

    const isTorsoHorizontal = torsoAngle > 45;
    const isRapidDescent = verticalVelocity > 0.03;
    const isShouldersLow = midShoulderY > 0.55;
    const isNoseLow = nose.y > 0.6;
    
    const fallScore = (
      (isTorsoHorizontal ? 0.4 : torsoAngle / 90 * 0.2) +
      (isRapidDescent ? 0.25 : 0) +
      (isShouldersLow ? 0.2 : 0) +
      (isNoseLow ? 0.15 : 0)
    );

    if (fallScore > 0.6) problems.push('fall');
    details.torsoAngle = Math.round(torsoAngle);
    details.verticalVelocity = verticalVelocity.toFixed(4);

    // === 2. SEIZURE DETECTION (Tremor frequency analysis) ===
    let seizureScore = 0;
    if (prevLandmarks.current) {
      const wristDelta = (
        Math.abs(lm[15].x - prevLandmarks.current[15].x) +
        Math.abs(lm[15].y - prevLandmarks.current[15].y) +
        Math.abs(lm[16].x - prevLandmarks.current[16].x) +
        Math.abs(lm[16].y - prevLandmarks.current[16].y)
      );
      wristDeltaHistory.current.push(wristDelta);
      if (wristDeltaHistory.current.length > 60) wristDeltaHistory.current.shift();

      // High frequency oscillation = seizure indicator
      if (wristDeltaHistory.current.length > 20) {
        const recent = wristDeltaHistory.current.slice(-20);
        let directionChanges = 0;
        for (let i = 2; i < recent.length; i++) {
          const d1 = recent[i] - recent[i-1];
          const d2 = recent[i-1] - recent[i-2];
          if (d1 * d2 < 0) directionChanges++;
        }
        const avgAmplitude = recent.reduce((s, v) => s + v, 0) / recent.length;
        seizureScore = Math.min((directionChanges / 18) * (avgAmplitude * 30), 1);
      }
    }
    if (seizureScore > 0.65) problems.push('seizure');
    details.seizureTremor = seizureScore.toFixed(2);

    // === 3. RESPIRATORY ANALYSIS (Chest movement frequency) ===
    const chestY = (leftShoulder.y + rightShoulder.y) / 2;
    chestYHistory.current.push(chestY);
    if (chestYHistory.current.length > HISTORY_SIZE) chestYHistory.current.shift();

    let breathingScore = 0;
    let estimatedRespiratoryRate = 16;
    if (chestYHistory.current.length > 30) {
      const recent = chestYHistory.current.slice(-60);
      // Count zero-crossings around mean
      const mean = recent.reduce((s, v) => s + v, 0) / recent.length;
      let crossings = 0;
      for (let i = 1; i < recent.length; i++) {
        if ((recent[i] - mean) * (recent[i-1] - mean) < 0) crossings++;
      }
      // Approx breaths = crossings / 2, scaled to per-minute (assume ~30fps)
      const breathsInWindow = crossings / 2;
      const windowSeconds = recent.length / 30;
      estimatedRespiratoryRate = Math.round((breathsInWindow / windowSeconds) * 60);
      
      // Abnormal: <10 or >25
      if (estimatedRespiratoryRate < 10 || estimatedRespiratoryRate > 25) {
        breathingScore = 0.8;
        problems.push('labored_breathing');
      }
      
      // Check amplitude (very shallow breathing)
      const amplitude = Math.max(...recent) - Math.min(...recent);
      if (amplitude < 0.002) {
        breathingScore = Math.max(breathingScore, 0.7);
        if (!problems.includes('labored_breathing')) problems.push('labored_breathing');
      }
    }
    details.respiratoryRate = estimatedRespiratoryRate;

    // === 4. BEHAVIORAL/DELIRIUM (Erratic head movement) ===
    let deliriumScore = 0;
    if (prevLandmarks.current) {
      const headDelta = Math.sqrt(
        Math.pow(nose.x - prevLandmarks.current[0].x, 2) + 
        Math.pow(nose.y - prevLandmarks.current[0].y, 2)
      );
      headDeltaHistory.current.push(headDelta);
      if (headDeltaHistory.current.length > 90) headDeltaHistory.current.shift();

      if (headDeltaHistory.current.length > 30) {
        const recent = headDeltaHistory.current.slice(-30);
        const avgMovement = recent.reduce((s, v) => s + v, 0) / recent.length;
        const variance = recent.reduce((s, v) => s + Math.pow(v - avgMovement, 2), 0) / recent.length;
        deliriumScore = Math.min(variance * 5000, 1);
        if (deliriumScore > 0.6) problems.push('delirium');
      }
    }

    // === 5. rPPG SIMULATION (Estimated from movement + pose confidence) ===
    const baseHR = 72;
    const hrVariation = pose.movementScore * 30 + (fallScore > 0.5 ? 20 : 0) + (seizureScore > 0.5 ? 15 : 0);
    const estimatedHeartRate = Math.round(baseHR + hrVariation + (Math.random() - 0.5) * 4);
    const estimatedSpO2 = Math.round(98 - (breathingScore * 5) - (Math.random() * 1));

    if (estimatedHeartRate > 110 || estimatedHeartRate < 50) problems.push('abnormal_heart_rate');
    if (estimatedSpO2 < 94) problems.push('low_spo2');

    // Determine primary problem
    const scoredProblems: [DetectedProblem, number][] = [
      ['fall', fallScore],
      ['seizure', seizureScore],
      ['labored_breathing', breathingScore],
      ['delirium', deliriumScore],
    ];
    scoredProblems.sort((a, b) => b[1] - a[1]);
    const primaryProblem = problems.length > 0 ? scoredProblems.find(([p]) => problems.includes(p))?.[0] ?? 'none' : 'none';

    prevLandmarks.current = [...lm];

    const confidence = pose.confidence;
    const isEmergency = problems.some(p => ['fall', 'seizure', 'labored_breathing'].includes(p));

    return {
      primaryProblem, problems, confidence, details,
      estimatedHeartRate, estimatedSpO2, estimatedRespiratoryRate,
      seizureScore, fallScore, breathingScore, deliriumScore,
      isEmergency,
    };
  }, []);

  const reset = useCallback(() => {
    landmarkHistory.current = [];
    chestYHistory.current = [];
    wristDeltaHistory.current = [];
    headDeltaHistory.current = [];
    prevLandmarks.current = null;
  }, []);

  return { analyze, reset };
}
