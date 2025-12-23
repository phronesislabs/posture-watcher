import { z } from "zod";

// Camera state and configuration
export const cameraSchema = z.object({
  id: z.string(),
  label: z.string(),
  isActive: z.boolean(),
  isPrimary: z.boolean(),
  resolution: z.object({
    width: z.number(),
    height: z.number(),
  }),
  fps: z.number(),
  confidence: z.number().min(0).max(1),
});

export type Camera = z.infer<typeof cameraSchema>;

// Posture analysis result
export const postureResultSchema = z.object({
  score: z.number().min(0).max(100),
  status: z.enum(["good", "warning", "bad"]),
  headTilt: z.number(),
  shoulderSlope: z.number(),
  spineAngle: z.number(),
  confidence: z.number().min(0).max(1),
  timestamp: z.number(),
});

export type PostureResult = z.infer<typeof postureResultSchema>;

// User state detection
export const userStateSchema = z.enum([
  "monitoring",
  "stretching",
  "reaching",
  "absent",
  "calibrating",
]);

export type UserState = z.infer<typeof userStateSchema>;

// Session statistics
export const sessionStatsSchema = z.object({
  sessionId: z.string(),
  startTime: z.number(),
  duration: z.number(),
  alertsTriggered: z.number(),
  goodPosturePercent: z.number(),
  averageScore: z.number(),
  postureHistory: z.array(z.object({
    timestamp: z.number(),
    score: z.number(),
    status: z.enum(["good", "warning", "bad"]),
  })),
});

export type SessionStats = z.infer<typeof sessionStatsSchema>;

// Alert configuration
export const alertSettingsSchema = z.object({
  enabled: z.boolean(),
  baseVolume: z.number().min(0).max(100),
  maxVolume: z.number().min(0).max(100),
  escalationRate: z.number().min(1).max(10),
  alertDelay: z.number().min(1).max(30),
  frequency: z.number().min(200).max(2000),
});

export type AlertSettings = z.infer<typeof alertSettingsSchema>;

// Edge case detection settings
export const edgeCaseSettingsSchema = z.object({
  stretchDetection: z.boolean(),
  roomExitDetection: z.boolean(),
  reachingDetection: z.boolean(),
  stretchDuration: z.number().min(1).max(30),
  absenceThreshold: z.number().min(1).max(60),
});

export type EdgeCaseSettings = z.infer<typeof edgeCaseSettingsSchema>;

// Calibration data
export const calibrationDataSchema = z.object({
  isCalibrated: z.boolean(),
  neutralHeadTilt: z.number(),
  neutralShoulderSlope: z.number(),
  neutralSpineAngle: z.number(),
  calibratedAt: z.number().nullable(),
});

export type CalibrationData = z.infer<typeof calibrationDataSchema>;

// Device capability profile
export const deviceProfileSchema = z.object({
  deviceType: z.enum(["desktop", "laptop", "tablet", "mobile", "raspberry_pi", "unknown"]),
  cpuCores: z.number(),
  memoryGB: z.number().nullable(),
  hasWebGL: z.boolean(),
  hasWebGL2: z.boolean(),
  recommendedFps: z.number(),
  recommendedResolution: z.object({
    width: z.number(),
    height: z.number(),
  }),
  modelVariant: z.enum(["lite", "full"]),
});

export type DeviceProfile = z.infer<typeof deviceProfileSchema>;

// Overall app settings
export const appSettingsSchema = z.object({
  sensitivity: z.number().min(1).max(10),
  alertSettings: alertSettingsSchema,
  edgeCaseSettings: edgeCaseSettingsSchema,
  darkMode: z.boolean(),
  showDebugOverlay: z.boolean(),
  multiCameraMode: z.boolean(),
});

export type AppSettings = z.infer<typeof appSettingsSchema>;

// Alert event for timeline
export const alertEventSchema = z.object({
  id: z.string(),
  timestamp: z.number(),
  type: z.enum(["slouch", "warning", "dismissed"]),
  duration: z.number(),
  maxVolume: z.number(),
});

export type AlertEvent = z.infer<typeof alertEventSchema>;

// Default values
export const defaultAlertSettings: AlertSettings = {
  enabled: true,
  baseVolume: 30,
  maxVolume: 80,
  escalationRate: 5,
  alertDelay: 3,
  frequency: 440,
};

export const defaultEdgeCaseSettings: EdgeCaseSettings = {
  stretchDetection: true,
  roomExitDetection: true,
  reachingDetection: true,
  stretchDuration: 5,
  absenceThreshold: 10,
};

export const defaultAppSettings: AppSettings = {
  sensitivity: 5,
  alertSettings: defaultAlertSettings,
  edgeCaseSettings: defaultEdgeCaseSettings,
  darkMode: false,
  showDebugOverlay: false,
  multiCameraMode: false,
};

export const defaultCalibrationData: CalibrationData = {
  isCalibrated: false,
  neutralHeadTilt: 0,
  neutralShoulderSlope: 0,
  neutralSpineAngle: 0,
  calibratedAt: null,
};
