import * as poseDetection from "@tensorflow-models/pose-detection";
import * as tf from "@tensorflow/tfjs";
import type { PostureResult, CalibrationData, DeviceProfile } from "@shared/schema";

let detector: poseDetection.PoseDetector | null = null;
let isInitializing = false;

interface Keypoint {
  x: number;
  y: number;
  score?: number;
  name?: string;
}

export interface PoseAnalysisResult {
  postureResult: PostureResult;
  keypoints: Keypoint[];
  isPresent: boolean;
  isStretching: boolean;
  isReaching: boolean;
}

export async function initializePoseDetection(
  deviceProfile: DeviceProfile | null
): Promise<boolean> {
  if (detector) return true;
  if (isInitializing) return false;

  isInitializing = true;

  try {
    await tf.ready();

    const modelType = deviceProfile?.modelVariant === "full"
      ? poseDetection.movenet.modelType.SINGLEPOSE_THUNDER
      : poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING;

    detector = await poseDetection.createDetector(
      poseDetection.SupportedModels.MoveNet,
      {
        modelType,
        enableSmoothing: true,
      }
    );

    isInitializing = false;
    return true;
  } catch (error) {
    console.error("Failed to initialize pose detection:", error);
    isInitializing = false;
    return false;
  }
}

export function isDetectorReady(): boolean {
  return detector !== null;
}

export async function detectPose(
  video: HTMLVideoElement,
  calibration: CalibrationData,
  sensitivity: number
): Promise<PoseAnalysisResult | null> {
  if (!detector || !video.videoWidth || !video.videoHeight) {
    return null;
  }

  try {
    const poses = await detector.estimatePoses(video);

    if (poses.length === 0 || !poses[0].keypoints) {
      return {
        postureResult: {
          score: 0,
          status: "good",
          headTilt: 0,
          shoulderSlope: 0,
          spineAngle: 0,
          confidence: 0,
          timestamp: Date.now(),
        },
        keypoints: [],
        isPresent: false,
        isStretching: false,
        isReaching: false,
      };
    }

    const keypoints = poses[0].keypoints;
    const analysis = analyzePosture(keypoints, calibration, sensitivity);

    return analysis;
  } catch (error) {
    console.error("Pose detection error:", error);
    return null;
  }
}

function getKeypoint(keypoints: Keypoint[], name: string): Keypoint | undefined {
  return keypoints.find((kp) => kp.name === name);
}

function calculateAngle(
  point1: { x: number; y: number },
  point2: { x: number; y: number },
  point3: { x: number; y: number }
): number {
  const vector1 = { x: point1.x - point2.x, y: point1.y - point2.y };
  const vector2 = { x: point3.x - point2.x, y: point3.y - point2.y };

  const dot = vector1.x * vector2.x + vector1.y * vector2.y;
  const mag1 = Math.sqrt(vector1.x * vector1.x + vector1.y * vector1.y);
  const mag2 = Math.sqrt(vector2.x * vector2.x + vector2.y * vector2.y);

  if (mag1 === 0 || mag2 === 0) return 0;

  const cosAngle = Math.max(-1, Math.min(1, dot / (mag1 * mag2)));
  return Math.acos(cosAngle) * (180 / Math.PI);
}

function analyzePosture(
  keypoints: Keypoint[],
  calibration: CalibrationData,
  sensitivity: number
): PoseAnalysisResult {
  const nose = getKeypoint(keypoints, "nose");
  const leftEye = getKeypoint(keypoints, "left_eye");
  const rightEye = getKeypoint(keypoints, "right_eye");
  const leftEar = getKeypoint(keypoints, "left_ear");
  const rightEar = getKeypoint(keypoints, "right_ear");
  const leftShoulder = getKeypoint(keypoints, "left_shoulder");
  const rightShoulder = getKeypoint(keypoints, "right_shoulder");
  const leftElbow = getKeypoint(keypoints, "left_elbow");
  const rightElbow = getKeypoint(keypoints, "right_elbow");
  const leftWrist = getKeypoint(keypoints, "left_wrist");
  const rightWrist = getKeypoint(keypoints, "right_wrist");
  const leftHip = getKeypoint(keypoints, "left_hip");
  const rightHip = getKeypoint(keypoints, "right_hip");

  const minConfidence = 0.3;
  const upperBodyKeypoints = [nose, leftShoulder, rightShoulder, leftHip, rightHip];
  const presentKeypoints = upperBodyKeypoints.filter(
    (kp) => kp && (kp.score ?? 0) > minConfidence
  );

  const isPresent = presentKeypoints.length >= 3;

  if (!isPresent) {
    return {
      postureResult: {
        score: 0,
        status: "good",
        headTilt: 0,
        shoulderSlope: 0,
        spineAngle: 0,
        confidence: 0,
        timestamp: Date.now(),
      },
      keypoints,
      isPresent: false,
      isStretching: false,
      isReaching: false,
    };
  }

  let headTilt = 0;
  if (leftEar && rightEar && (leftEar.score ?? 0) > minConfidence && (rightEar.score ?? 0) > minConfidence) {
    headTilt = Math.atan2(rightEar.y - leftEar.y, rightEar.x - leftEar.x) * (180 / Math.PI);
  } else if (leftEye && rightEye && (leftEye.score ?? 0) > minConfidence && (rightEye.score ?? 0) > minConfidence) {
    headTilt = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x) * (180 / Math.PI);
  }

  let shoulderSlope = 0;
  if (leftShoulder && rightShoulder && 
      (leftShoulder.score ?? 0) > minConfidence && 
      (rightShoulder.score ?? 0) > minConfidence) {
    shoulderSlope = Math.atan2(
      rightShoulder.y - leftShoulder.y,
      rightShoulder.x - leftShoulder.x
    ) * (180 / Math.PI);
  }

  let spineAngle = 0;
  if (nose && leftShoulder && rightShoulder && leftHip && rightHip) {
    const shoulderMid = {
      x: (leftShoulder.x + rightShoulder.x) / 2,
      y: (leftShoulder.y + rightShoulder.y) / 2,
    };
    const hipMid = {
      x: (leftHip.x + rightHip.x) / 2,
      y: (leftHip.y + rightHip.y) / 2,
    };

    const verticalRef = { x: shoulderMid.x, y: shoulderMid.y - 100 };
    spineAngle = 180 - calculateAngle(nose, shoulderMid, hipMid);

    const noseToShoulderAngle = Math.atan2(
      nose.y - shoulderMid.y,
      nose.x - shoulderMid.x
    ) * (180 / Math.PI);
    
    if (noseToShoulderAngle > -60) {
      spineAngle = Math.abs(spineAngle) * Math.sign(noseToShoulderAngle + 90);
    }
  }

  let isStretching = false;
  let isReaching = false;

  if (leftWrist && rightWrist && leftShoulder && rightShoulder) {
    const leftWristHigh = leftWrist.y < leftShoulder.y - 50;
    const rightWristHigh = rightWrist.y < rightShoulder.y - 50;
    
    if (leftWristHigh && rightWristHigh) {
      isStretching = true;
    }

    const leftWristFar = Math.abs(leftWrist.x - leftShoulder.x) > 150;
    const rightWristFar = Math.abs(rightWrist.x - rightShoulder.x) > 150;
    
    if ((leftWristFar || rightWristFar) && !isStretching) {
      isReaching = true;
    }
  }

  const calibratedHeadTilt = headTilt - (calibration.isCalibrated ? calibration.neutralHeadTilt : 0);
  const calibratedShoulderSlope = shoulderSlope - (calibration.isCalibrated ? calibration.neutralShoulderSlope : 0);
  const calibratedSpineAngle = spineAngle - (calibration.isCalibrated ? calibration.neutralSpineAngle : 0);

  const sensitivityFactor = 1 + (sensitivity - 5) * 0.2;

  const headTiltPenalty = Math.min(30, Math.abs(calibratedHeadTilt) * 2 * sensitivityFactor);
  const shoulderPenalty = Math.min(25, Math.abs(calibratedShoulderSlope) * 3 * sensitivityFactor);
  const spinePenalty = Math.min(45, Math.abs(calibratedSpineAngle) * 1.5 * sensitivityFactor);

  let score = 100 - headTiltPenalty - shoulderPenalty - spinePenalty;
  score = Math.max(0, Math.min(100, score));

  const avgConfidence = presentKeypoints.reduce((sum, kp) => sum + (kp?.score ?? 0), 0) / presentKeypoints.length;

  let status: "good" | "warning" | "bad" = "good";
  if (score < 40) {
    status = "bad";
  } else if (score < 70) {
    status = "warning";
  }

  return {
    postureResult: {
      score,
      status,
      headTilt: calibratedHeadTilt,
      shoulderSlope: calibratedShoulderSlope,
      spineAngle: calibratedSpineAngle,
      confidence: avgConfidence,
      timestamp: Date.now(),
    },
    keypoints,
    isPresent,
    isStretching,
    isReaching,
  };
}

export function drawPoseOverlay(
  canvas: HTMLCanvasElement,
  keypoints: Keypoint[],
  postureStatus: "good" | "warning" | "bad"
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const minConfidence = 0.3;
  const visibleKeypoints = keypoints.filter((kp) => (kp.score ?? 0) > minConfidence);

  const color = postureStatus === "good" 
    ? "rgba(34, 197, 94, 0.8)" 
    : postureStatus === "warning" 
    ? "rgba(245, 158, 11, 0.8)" 
    : "rgba(239, 68, 68, 0.8)";

  const connections: [string, string][] = [
    ["left_ear", "left_eye"],
    ["right_ear", "right_eye"],
    ["left_eye", "nose"],
    ["right_eye", "nose"],
    ["left_shoulder", "right_shoulder"],
    ["left_shoulder", "left_elbow"],
    ["right_shoulder", "right_elbow"],
    ["left_elbow", "left_wrist"],
    ["right_elbow", "right_wrist"],
    ["left_shoulder", "left_hip"],
    ["right_shoulder", "right_hip"],
    ["left_hip", "right_hip"],
  ];

  ctx.strokeStyle = color;
  ctx.lineWidth = 3;

  for (const [start, end] of connections) {
    const startKp = keypoints.find((kp) => kp.name === start);
    const endKp = keypoints.find((kp) => kp.name === end);

    if (
      startKp && endKp &&
      (startKp.score ?? 0) > minConfidence &&
      (endKp.score ?? 0) > minConfidence
    ) {
      ctx.beginPath();
      ctx.moveTo(startKp.x, startKp.y);
      ctx.lineTo(endKp.x, endKp.y);
      ctx.stroke();
    }
  }

  ctx.fillStyle = color;
  for (const kp of visibleKeypoints) {
    ctx.beginPath();
    ctx.arc(kp.x, kp.y, 5, 0, 2 * Math.PI);
    ctx.fill();
  }
}

export function captureCalibrationData(keypoints: Keypoint[]): Partial<CalibrationData> | null {
  const leftEar = getKeypoint(keypoints, "left_ear");
  const rightEar = getKeypoint(keypoints, "right_ear");
  const leftEye = getKeypoint(keypoints, "left_eye");
  const rightEye = getKeypoint(keypoints, "right_eye");
  const leftShoulder = getKeypoint(keypoints, "left_shoulder");
  const rightShoulder = getKeypoint(keypoints, "right_shoulder");
  const leftHip = getKeypoint(keypoints, "left_hip");
  const rightHip = getKeypoint(keypoints, "right_hip");
  const nose = getKeypoint(keypoints, "nose");

  const minConfidence = 0.3;

  let headTilt = 0;
  if (leftEar && rightEar && (leftEar.score ?? 0) > minConfidence && (rightEar.score ?? 0) > minConfidence) {
    headTilt = Math.atan2(rightEar.y - leftEar.y, rightEar.x - leftEar.x) * (180 / Math.PI);
  } else if (leftEye && rightEye && (leftEye.score ?? 0) > minConfidence && (rightEye.score ?? 0) > minConfidence) {
    headTilt = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x) * (180 / Math.PI);
  }

  let shoulderSlope = 0;
  if (leftShoulder && rightShoulder && 
      (leftShoulder.score ?? 0) > minConfidence && 
      (rightShoulder.score ?? 0) > minConfidence) {
    shoulderSlope = Math.atan2(
      rightShoulder.y - leftShoulder.y,
      rightShoulder.x - leftShoulder.x
    ) * (180 / Math.PI);
  }

  let spineAngle = 0;
  if (nose && leftShoulder && rightShoulder && leftHip && rightHip) {
    const shoulderMid = {
      x: (leftShoulder.x + rightShoulder.x) / 2,
      y: (leftShoulder.y + rightShoulder.y) / 2,
    };
    const hipMid = {
      x: (leftHip.x + rightHip.x) / 2,
      y: (leftHip.y + rightHip.y) / 2,
    };

    spineAngle = 180 - calculateAngle(nose, shoulderMid, hipMid);
  }

  return {
    neutralHeadTilt: headTilt,
    neutralShoulderSlope: shoulderSlope,
    neutralSpineAngle: spineAngle,
  };
}

export function destroyPoseDetection(): void {
  if (detector) {
    detector.dispose();
    detector = null;
  }
}
