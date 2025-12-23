import { useRef, useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Camera, CameraOff, Maximize2, RotateCcw, Wifi, WifiOff } from "lucide-react";
import type { Camera as CameraType, PostureResult, UserState } from "@shared/schema";

interface CameraFeedProps {
  camera: CameraType | null;
  postureResult: PostureResult | null;
  userState: UserState;
  onCameraStart: () => void;
  onCameraStop: () => void;
  isPrimary?: boolean;
  showOverlay?: boolean;
  videoRef?: React.RefObject<HTMLVideoElement>;
  canvasRef?: React.RefObject<HTMLCanvasElement>;
}

export function CameraFeed({
  camera,
  postureResult,
  userState,
  onCameraStart,
  onCameraStop,
  isPrimary = true,
  showOverlay = true,
  videoRef: externalVideoRef,
  canvasRef: externalCanvasRef,
}: CameraFeedProps) {
  const internalVideoRef = useRef<HTMLVideoElement>(null);
  const internalCanvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = externalVideoRef || internalVideoRef;
  const canvasRef = externalCanvasRef || internalCanvasRef;
  const [isOnline] = useState(true);

  const getStatusColor = () => {
    if (!camera?.isActive) return "bg-muted";
    if (userState === "absent") return "bg-muted";
    if (userState === "stretching" || userState === "reaching") return "bg-chart-2";
    if (!postureResult) return "bg-muted";
    if (postureResult.status === "good") return "bg-primary";
    if (postureResult.status === "warning") return "bg-chart-4";
    return "bg-destructive";
  };

  const getStatusText = () => {
    if (!camera?.isActive) return "Camera Off";
    if (userState === "absent") return "Away";
    if (userState === "stretching") return "Stretching";
    if (userState === "reaching") return "Reaching";
    if (userState === "calibrating") return "Calibrating";
    if (!postureResult) return "Initializing...";
    return postureResult.status.charAt(0).toUpperCase() + postureResult.status.slice(1);
  };

  return (
    <Card className="relative overflow-hidden bg-card">
      <div className="relative aspect-video bg-muted">
        {/* Always render video element for iOS Safari compatibility */}
        <video
          ref={videoRef as React.RefObject<HTMLVideoElement>}
          autoPlay
          playsInline
          muted
          webkit-playsinline="true"
          className={`absolute inset-0 w-full h-full object-cover ${camera?.isActive ? "block" : "hidden"}`}
          data-testid="video-camera-feed"
        />
        {camera?.isActive && showOverlay && (
          <canvas
            ref={canvasRef as React.RefObject<HTMLCanvasElement>}
            className="absolute inset-0 w-full h-full pointer-events-none"
            data-testid="canvas-posture-overlay"
          />
        )}
        {!camera?.isActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6">
            <div className="w-16 h-16 rounded-full bg-muted-foreground/10 flex items-center justify-center">
              <CameraOff className="w-8 h-8 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">Camera Not Connected</p>
              <p className="text-xs text-muted-foreground mt-1">
                Click below to enable camera access
              </p>
            </div>
            <Button onClick={onCameraStart} data-testid="button-enable-camera">
              <Camera className="w-4 h-4 mr-2" />
              Enable Camera
            </Button>
          </div>
        )}

        {camera?.isActive && showOverlay && (
          <>
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <Badge
                variant="secondary"
                className={`${getStatusColor()} text-white border-0`}
                data-testid="badge-posture-status"
              >
                {getStatusText()}
              </Badge>
              {isPrimary && (
                <Badge variant="outline" className="bg-background/80 backdrop-blur-sm">
                  Primary
                </Badge>
              )}
            </div>

            <div className="absolute top-3 right-3 flex items-center gap-2">
              <Badge variant="outline" className="bg-background/80 backdrop-blur-sm font-mono text-xs">
                {camera.fps} FPS
              </Badge>
              <div className={`w-2 h-2 rounded-full ${isOnline ? "bg-primary" : "bg-destructive"}`} />
            </div>

            <div className="absolute bottom-3 left-3 flex items-center gap-2">
              <Badge variant="outline" className="bg-background/80 backdrop-blur-sm font-mono text-xs">
                {camera.resolution.width}x{camera.resolution.height}
              </Badge>
              {postureResult && (
                <Badge variant="outline" className="bg-background/80 backdrop-blur-sm font-mono text-xs">
                  {Math.round(postureResult.confidence * 100)}% conf
                </Badge>
              )}
            </div>

            <div className="absolute bottom-3 right-3 flex items-center gap-1">
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 bg-background/80 backdrop-blur-sm"
                onClick={onCameraStop}
                data-testid="button-stop-camera"
              >
                <CameraOff className="w-4 h-4" />
              </Button>
            </div>
          </>
        )}
      </div>
    </Card>
  );
}

interface CameraGridProps {
  cameras: (CameraType | null)[];
  postureResults: (PostureResult | null)[];
  userState: UserState;
  onCameraStart: (index: number) => void;
  onCameraStop: (index: number) => void;
  videoRefs: React.RefObject<HTMLVideoElement>[];
  canvasRefs: React.RefObject<HTMLCanvasElement>[];
}

export function CameraGrid({
  cameras,
  postureResults,
  userState,
  onCameraStart,
  onCameraStop,
  videoRefs,
  canvasRefs,
}: CameraGridProps) {
  const activeCameras = cameras.filter(c => c?.isActive).length;

  return (
    <div className={`grid gap-4 ${activeCameras > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
      {cameras.map((camera, index) => (
        <CameraFeed
          key={index}
          camera={camera}
          postureResult={postureResults[index]}
          userState={userState}
          onCameraStart={() => onCameraStart(index)}
          onCameraStop={() => onCameraStop(index)}
          isPrimary={index === 0}
          videoRef={videoRefs[index]}
          canvasRef={canvasRefs[index]}
        />
      ))}
    </div>
  );
}
