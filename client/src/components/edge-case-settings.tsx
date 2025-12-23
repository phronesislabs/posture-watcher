import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { 
  Collapsible, 
  CollapsibleContent, 
  CollapsibleTrigger 
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { 
  ChevronDown,
  Move,
  DoorOpen,
  Hand,
  Camera,
  Settings2
} from "lucide-react";
import { useState } from "react";
import type { EdgeCaseSettings as EdgeCaseSettingsType, AppSettings } from "@shared/schema";

interface EdgeCaseSettingsProps {
  settings: AppSettings;
  onSettingsChange: (settings: Partial<AppSettings>) => void;
}

export function EdgeCaseSettings({ settings, onSettingsChange }: EdgeCaseSettingsProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleEdgeCaseChange = (updates: Partial<EdgeCaseSettingsType>) => {
    onSettingsChange({
      edgeCaseSettings: { ...settings.edgeCaseSettings, ...updates },
    });
  };

  return (
    <Card className="bg-card">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-4 cursor-pointer hover-elevate active-elevate-2 rounded-t-lg">
            <CardTitle className="text-sm flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Settings2 className="w-4 h-4" />
                Smart Detection
              </span>
              <ChevronDown 
                className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} 
              />
            </CardTitle>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm flex items-center gap-2">
                  <Move className="w-4 h-4 text-chart-2" />
                  Stretch Detection
                </Label>
                <Switch
                  checked={settings.edgeCaseSettings.stretchDetection}
                  onCheckedChange={(checked) =>
                    handleEdgeCaseChange({ stretchDetection: checked })
                  }
                  data-testid="switch-stretch-detection"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Ignore alerts when you're stretching or changing positions
              </p>

              {settings.edgeCaseSettings.stretchDetection && (
                <div className="pl-6 space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs">Stretch Duration</Label>
                    <span className="text-xs text-muted-foreground font-mono">
                      {settings.edgeCaseSettings.stretchDuration}s
                    </span>
                  </div>
                  <Slider
                    value={[settings.edgeCaseSettings.stretchDuration]}
                    onValueChange={(value) =>
                      handleEdgeCaseChange({ stretchDuration: value[0] })
                    }
                    min={1}
                    max={30}
                    step={1}
                    className="cursor-pointer"
                    data-testid="slider-stretch-duration"
                  />
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm flex items-center gap-2">
                  <DoorOpen className="w-4 h-4 text-chart-4" />
                  Room Exit Detection
                </Label>
                <Switch
                  checked={settings.edgeCaseSettings.roomExitDetection}
                  onCheckedChange={(checked) =>
                    handleEdgeCaseChange({ roomExitDetection: checked })
                  }
                  data-testid="switch-room-exit"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Pause monitoring when you leave the frame
              </p>

              {settings.edgeCaseSettings.roomExitDetection && (
                <div className="pl-6 space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs">Absence Threshold</Label>
                    <span className="text-xs text-muted-foreground font-mono">
                      {settings.edgeCaseSettings.absenceThreshold}s
                    </span>
                  </div>
                  <Slider
                    value={[settings.edgeCaseSettings.absenceThreshold]}
                    onValueChange={(value) =>
                      handleEdgeCaseChange({ absenceThreshold: value[0] })
                    }
                    min={1}
                    max={60}
                    step={1}
                    className="cursor-pointer"
                    data-testid="slider-absence-threshold"
                  />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm flex items-center gap-2">
                  <Hand className="w-4 h-4 text-chart-3" />
                  Reaching Detection
                </Label>
                <Switch
                  checked={settings.edgeCaseSettings.reachingDetection}
                  onCheckedChange={(checked) =>
                    handleEdgeCaseChange({ reachingDetection: checked })
                  }
                  data-testid="switch-reaching-detection"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Ignore alerts when reaching for items on your desk
              </p>
            </div>

            <div className="space-y-2 pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <Label className="text-sm flex items-center gap-2">
                  <Camera className="w-4 h-4" />
                  Multi-Camera Mode
                </Label>
                <Switch
                  checked={settings.multiCameraMode}
                  onCheckedChange={(checked) =>
                    onSettingsChange({ multiCameraMode: checked })
                  }
                  data-testid="switch-multi-camera"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Use multiple cameras for better accuracy
              </p>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
