import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Cpu, HardDrive, Monitor, Smartphone, Tablet, Laptop, Server } from "lucide-react";
import type { DeviceProfile } from "@shared/schema";

interface DeviceInfoProps {
  deviceProfile: DeviceProfile | null;
}

const deviceIcons = {
  desktop: Monitor,
  laptop: Laptop,
  tablet: Tablet,
  mobile: Smartphone,
  raspberry_pi: Server,
  unknown: Monitor,
};

export function DeviceInfo({ deviceProfile }: DeviceInfoProps) {
  if (!deviceProfile) return null;

  const DeviceIcon = deviceIcons[deviceProfile.deviceType];

  return (
    <Card className="bg-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <DeviceIcon className="w-4 h-4" />
          Device Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Type</span>
          <Badge variant="secondary" className="capitalize">
            {deviceProfile.deviceType.replace("_", " ")}
          </Badge>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5" />
            CPU Cores
          </span>
          <span className="font-mono">{deviceProfile.cpuCores}</span>
        </div>

        {deviceProfile.memoryGB && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5" />
              Memory
            </span>
            <span className="font-mono">{deviceProfile.memoryGB.toFixed(1)} GB</span>
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">WebGL</span>
          <Badge variant={deviceProfile.hasWebGL2 ? "default" : deviceProfile.hasWebGL ? "secondary" : "destructive"}>
            {deviceProfile.hasWebGL2 ? "WebGL 2" : deviceProfile.hasWebGL ? "WebGL 1" : "None"}
          </Badge>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Model</span>
          <Badge variant="outline" className="capitalize">
            {deviceProfile.modelVariant}
          </Badge>
        </div>

        <div className="pt-2 border-t border-border">
          <p className="text-xs text-muted-foreground">
            Recommended: {deviceProfile.recommendedResolution.width}x{deviceProfile.recommendedResolution.height} @ {deviceProfile.recommendedFps} FPS
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
