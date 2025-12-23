import { useState, useEffect, useRef, useCallback } from "react";
import { Header } from "@/components/header";
import { CameraFeed } from "@/components/camera-feed";
import { PostureScore } from "@/components/posture-score";
import { ControlPanel } from "@/components/control-panel";
import { StatisticsCards } from "@/components/statistics-cards";
import { EdgeCaseSettings } from "@/components/edge-case-settings";
import { AlertTimeline } from "@/components/alert-timeline";
import { DeviceInfo } from "@/components/device-info";
import { PostureChart } from "@/components/posture-chart";
import { CalibrationWizard } from "@/components/calibration-wizard";
import { PrivacyIndicator } from "@/components/privacy-indicator";
import { ModelLoading } from "@/components/model-loading";
import { useToast } from "@/hooks/use-toast";
import { detectDeviceProfile } from "@/lib/device-detection";
import { alertSystem } from "@/lib/alert-system";
import { saveSettings, loadSettings, saveCalibration, loadCalibration, saveSession } from "@/lib/storage";
import {
  initializePoseDetection,
  detectPose,
  drawPoseOverlay,
  captureCalibrationData,
  destroyPoseDetection,
  isDetectorReady,
} from "@/lib/pose-detection";
import type {
  Camera,
  PostureResult,
  UserState,
  SessionStats,
  AppSettings,
  CalibrationData,
  DeviceProfile,
  AlertEvent,
} from "@shared/schema";
import { defaultCalibrationData } from "@shared/schema";

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export default function Dashboard() {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const alertTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const calibrationSamplesRef = useRef<any[]>([]);

  const [camera, setCamera] = useState<Camera | null>(null);
  const [postureResult, setPostureResult] = useState<PostureResult | null>(null);
  const [userState, setUserState] = useState<UserState>("monitoring");
  const [sessionStats, setSessionStats] = useState<SessionStats | null>(null);
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [calibration, setCalibration] = useState<CalibrationData>(() => loadCalibration());
  const [deviceProfile, setDeviceProfile] = useState<DeviceProfile | null>(null);
  const [alerts, setAlerts] = useState<AlertEvent[]>([]);

  const [isMonitoring, setIsMonitoring] = useState(false);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [calibrationProgress, setCalibrationProgress] = useState(0);
  const [showCalibrationWizard, setShowCalibrationWizard] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [isPoseDetectorReady, setIsPoseDetectorReady] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);

  useEffect(() => {
    const profile = detectDeviceProfile();
    setDeviceProfile(profile);
  }, []);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveCalibration(calibration);
  }, [calibration]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isMonitoring && sessionStartTime) {
      interval = setInterval(() => {
        const duration = Date.now() - sessionStartTime;
        setSessionDuration(duration);

        setSessionStats((prev) => {
          if (!prev) return null;
          return { ...prev, duration };
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isMonitoring, sessionStartTime]);

  // Ensure video stream is connected when video element is available
  useEffect(() => {
    if (camera?.isActive && videoRef.current && streamRef.current && !videoRef.current.srcObject) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(console.warn);
    }
  }, [camera?.isActive]);

  useEffect(() => {
    return () => {
      destroyPoseDetection();
      alertSystem.dispose();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const initializePoseDetector = useCallback(async () => {
    if (isPoseDetectorReady || isInitializing) return;

    setIsInitializing(true);
    toast({
      title: "Loading AI Model",
      description: "Initializing posture detection... This may take a moment.",
    });

    const success = await initializePoseDetection(deviceProfile);
    setIsPoseDetectorReady(success);
    setIsInitializing(false);

    if (success) {
      toast({
        title: "AI Model Ready",
        description: "Posture detection is now active and running locally.",
      });
    } else {
      toast({
        title: "Initialization Error",
        description: "Could not load the AI model. Please refresh and try again.",
        variant: "destructive",
      });
    }
  }, [deviceProfile, isPoseDetectorReady, isInitializing, toast]);

  const startCamera = useCallback(async () => {
    try {
      const constraints: MediaStreamConstraints = {
        video: {
          width: { ideal: deviceProfile?.recommendedResolution.width || 640 },
          height: { ideal: deviceProfile?.recommendedResolution.height || 480 },
          frameRate: { ideal: deviceProfile?.recommendedFps || 15 },
          facingMode: "user",
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      const videoTrack = stream.getVideoTracks()[0];
      const trackSettings = videoTrack.getSettings();

      // Set camera state first so video element is rendered/visible
      setCamera({
        id: videoTrack.id,
        label: videoTrack.label || "Camera",
        isActive: true,
        isPrimary: true,
        resolution: {
          width: trackSettings.width || 640,
          height: trackSettings.height || 480,
        },
        fps: trackSettings.frameRate || 15,
        confidence: 0,
      });

      // Use requestAnimationFrame to ensure DOM has updated
      requestAnimationFrame(async () => {
        if (videoRef.current && streamRef.current) {
          videoRef.current.srcObject = streamRef.current;
          
          // iOS Safari specific: need to handle play() carefully
          try {
            await videoRef.current.play();
          } catch (playError) {
            console.warn("Video autoplay failed, user may need to interact:", playError);
          }

          // Wait for video metadata to load for proper dimensions
          videoRef.current.onloadedmetadata = () => {
            if (canvasRef.current && videoRef.current) {
              canvasRef.current.width = videoRef.current.videoWidth || trackSettings.width || 640;
              canvasRef.current.height = videoRef.current.videoHeight || trackSettings.height || 480;
            }
          };
        }
      });

      toast({
        title: "Camera Connected",
        description: "Your webcam is now active and ready for posture monitoring.",
      });

      if (!isPoseDetectorReady) {
        await initializePoseDetector();
      }
    } catch (error) {
      console.error("Failed to start camera:", error);
      toast({
        title: "Camera Error",
        description: "Could not access your camera. Please check permissions and try again.",
        variant: "destructive",
      });
    }
  }, [deviceProfile, toast, isPoseDetectorReady, initializePoseDetector]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCamera(null);
    setIsMonitoring(false);
    alertSystem.stopAlert();
  }, []);

  const testAlert = useCallback(() => {
    alertSystem.playTestTone(settings.alertSettings);
  }, [settings.alertSettings]);

  const runPostureAnalysis = useCallback(async () => {
    if (!camera?.isActive || !isMonitoring || !videoRef.current || !isPoseDetectorReady) {
      return;
    }

    const result = await detectPose(videoRef.current, calibration, settings.sensitivity);

    if (!result) return;

    if (canvasRef.current) {
      drawPoseOverlay(canvasRef.current, result.keypoints, result.postureResult.status);
    }

    if (!result.isPresent && settings.edgeCaseSettings.roomExitDetection) {
      setUserState("absent");
      alertSystem.stopAlert();
      if (alertTimeoutRef.current) {
        clearTimeout(alertTimeoutRef.current);
        alertTimeoutRef.current = null;
      }
      return;
    }

    if (result.isStretching && settings.edgeCaseSettings.stretchDetection) {
      setUserState("stretching");
      alertSystem.stopAlert();
      if (alertTimeoutRef.current) {
        clearTimeout(alertTimeoutRef.current);
        alertTimeoutRef.current = null;
      }
      return;
    }

    if (result.isReaching && settings.edgeCaseSettings.reachingDetection) {
      setUserState("reaching");
      alertSystem.stopAlert();
      if (alertTimeoutRef.current) {
        clearTimeout(alertTimeoutRef.current);
        alertTimeoutRef.current = null;
      }
      return;
    }

    setUserState("monitoring");
    setPostureResult(result.postureResult);

    setCamera((prev) =>
      prev ? { ...prev, confidence: result.postureResult.confidence } : null
    );

    setSessionStats((prev) => {
      if (!prev) return null;

      const newHistory = [
        ...prev.postureHistory,
        {
          timestamp: result.postureResult.timestamp,
          score: result.postureResult.score,
          status: result.postureResult.status,
        },
      ].slice(-300);

      const goodCount = newHistory.filter((h) => h.status === "good").length;
      const avgScore = newHistory.reduce((sum, h) => sum + h.score, 0) / newHistory.length;

      return {
        ...prev,
        goodPosturePercent: (goodCount / newHistory.length) * 100,
        averageScore: avgScore,
        postureHistory: newHistory,
      };
    });

    if (result.postureResult.status === "bad" && settings.alertSettings.enabled) {
      if (!alertSystem.isAlerting()) {
        if (alertTimeoutRef.current) clearTimeout(alertTimeoutRef.current);

        alertTimeoutRef.current = setTimeout(() => {
          if (isMonitoring) {
            alertSystem.startAlert(settings.alertSettings);

            setAlerts((prev) =>
              [
                {
                  id: generateId(),
                  timestamp: Date.now(),
                  type: "slouch" as const,
                  duration: 0,
                  maxVolume: settings.alertSettings.baseVolume,
                },
                ...prev,
              ].slice(0, 50)
            );

            setSessionStats((prev) =>
              prev
                ? {
                    ...prev,
                    alertsTriggered: prev.alertsTriggered + 1,
                  }
                : null
            );
          }
        }, settings.alertSettings.alertDelay * 1000);
      }
    } else if (result.postureResult.status !== "bad") {
      if (alertSystem.isAlerting()) {
        alertSystem.stopAlert();

        setAlerts((prev) => {
          if (prev.length > 0 && prev[0].type === "slouch") {
            return [
              {
                ...prev[0],
                type: "dismissed" as const,
                duration: Date.now() - prev[0].timestamp,
              },
              ...prev.slice(1),
            ];
          }
          return prev;
        });
      }

      if (alertTimeoutRef.current) {
        clearTimeout(alertTimeoutRef.current);
        alertTimeoutRef.current = null;
      }
    }
  }, [
    camera?.isActive,
    isMonitoring,
    calibration,
    settings.sensitivity,
    settings.edgeCaseSettings,
    settings.alertSettings,
    isPoseDetectorReady,
  ]);

  useEffect(() => {
    if (!isMonitoring || !camera?.isActive || !isPoseDetectorReady) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      return;
    }

    const fps = deviceProfile?.recommendedFps || 15;
    const interval = 1000 / fps;
    let lastTime = 0;

    const analyze = async (time: number) => {
      if (time - lastTime >= interval) {
        await runPostureAnalysis();
        lastTime = time;
      }
      animationFrameRef.current = requestAnimationFrame(analyze);
    };

    animationFrameRef.current = requestAnimationFrame(analyze);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isMonitoring, camera?.isActive, deviceProfile?.recommendedFps, runPostureAnalysis, isPoseDetectorReady]);

  const startMonitoring = useCallback(async () => {
    if (!camera?.isActive) {
      await startCamera();
    }

    await alertSystem.resume();

    if (!calibration.isCalibrated) {
      setShowCalibrationWizard(true);
      return;
    }

    const now = Date.now();
    setSessionStartTime(now);
    setSessionDuration(0);
    setSessionStats({
      sessionId: generateId(),
      startTime: now,
      duration: 0,
      alertsTriggered: 0,
      goodPosturePercent: 100,
      averageScore: 100,
      postureHistory: [],
    });
    setAlerts([]);
    setIsMonitoring(true);

    toast({
      title: "Monitoring Started",
      description: "Your posture is now being tracked. Sit up straight!",
    });
  }, [camera?.isActive, calibration.isCalibrated, startCamera, toast]);

  const stopMonitoring = useCallback(() => {
    setIsMonitoring(false);
    alertSystem.stopAlert();

    if (alertTimeoutRef.current) {
      clearTimeout(alertTimeoutRef.current);
      alertTimeoutRef.current = null;
    }

    if (sessionStats) {
      saveSession(sessionStats);
    }

    toast({
      title: "Monitoring Stopped",
      description: sessionStats
        ? `Session complete. Average score: ${Math.round(sessionStats.averageScore)}`
        : "Session ended.",
    });
  }, [sessionStats, toast]);

  const startCalibration = useCallback(async () => {
    if (!camera?.isActive) {
      await startCamera();
    }
    setShowCalibrationWizard(true);
  }, [camera?.isActive, startCamera]);

  const completeCalibration = useCallback(async () => {
    if (!videoRef.current || !isPoseDetectorReady) {
      toast({
        title: "Not Ready",
        description: "Please wait for the camera and AI to initialize.",
        variant: "destructive",
      });
      return;
    }

    setIsCalibrating(true);
    setCalibrationProgress(0);
    calibrationSamplesRef.current = [];

    const captureInterval = setInterval(async () => {
      if (!videoRef.current) return;

      const result = await detectPose(videoRef.current, defaultCalibrationData, 5);

      if (result && result.isPresent) {
        const calibData = captureCalibrationData(result.keypoints);
        if (calibData) {
          calibrationSamplesRef.current.push(calibData);
        }
      }

      const progress = Math.min(100, calibrationSamplesRef.current.length * 10);
      setCalibrationProgress(progress);

      if (calibrationSamplesRef.current.length >= 10) {
        clearInterval(captureInterval);

        const samples = calibrationSamplesRef.current;
        const avgHeadTilt =
          samples.reduce((sum, s) => sum + (s.neutralHeadTilt || 0), 0) / samples.length;
        const avgShoulderSlope =
          samples.reduce((sum, s) => sum + (s.neutralShoulderSlope || 0), 0) / samples.length;
        const avgSpineAngle =
          samples.reduce((sum, s) => sum + (s.neutralSpineAngle || 0), 0) / samples.length;

        setCalibration({
          isCalibrated: true,
          neutralHeadTilt: avgHeadTilt,
          neutralShoulderSlope: avgShoulderSlope,
          neutralSpineAngle: avgSpineAngle,
          calibratedAt: Date.now(),
        });

        setIsCalibrating(false);
        alertSystem.playBeep(880, 200, 40);

        toast({
          title: "Calibration Complete",
          description: "Your neutral posture has been saved. Ready to monitor!",
        });
      }
    }, 200);
  }, [isPoseDetectorReady, toast]);

  const handleSettingsChange = useCallback((updates: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header isMonitoring={isMonitoring} sessionDuration={sessionDuration} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <CameraFeed
              camera={camera}
              postureResult={postureResult}
              userState={userState}
              onCameraStart={startCamera}
              onCameraStop={stopCamera}
              videoRef={videoRef as React.RefObject<HTMLVideoElement>}
              canvasRef={canvasRef as React.RefObject<HTMLCanvasElement>}
            />

            <div className="md:hidden">
              <PrivacyIndicator isOfflineCapable={true} isProcessingLocally={true} />
            </div>

            {isInitializing && <ModelLoading isLoading={isInitializing} />}

            <StatisticsCards stats={sessionStats} isMonitoring={isMonitoring} />

            <PostureChart stats={sessionStats} />
          </div>

          <div className="space-y-6">
            <PostureScore
              postureResult={postureResult}
              userState={userState}
              isMonitoring={isMonitoring}
            />

            <ControlPanel
              isMonitoring={isMonitoring}
              isCalibrating={isCalibrating}
              settings={settings}
              calibration={calibration}
              onStartMonitoring={startMonitoring}
              onStopMonitoring={stopMonitoring}
              onStartCalibration={startCalibration}
              onSettingsChange={handleSettingsChange}
              onTestAlert={testAlert}
            />

            <EdgeCaseSettings settings={settings} onSettingsChange={handleSettingsChange} />

            <AlertTimeline alerts={alerts} />

            <DeviceInfo deviceProfile={deviceProfile} />
          </div>
        </div>
      </main>

      <CalibrationWizard
        isOpen={showCalibrationWizard}
        onClose={() => {
          setShowCalibrationWizard(false);
          if (calibration.isCalibrated && camera?.isActive) {
            startMonitoring();
          }
        }}
        onComplete={completeCalibration}
        progress={calibrationProgress}
      />
    </div>
  );
}
