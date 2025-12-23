import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Play, 
  Square, 
  Target, 
  Volume2, 
  VolumeX,
  Settings,
  Bell,
  BellOff,
} from "lucide-react";
import type { AppSettings, CalibrationData } from "@shared/schema";

interface ControlPanelProps {
  isMonitoring: boolean;
  isCalibrating: boolean;
  settings: AppSettings;
  calibration: CalibrationData;
  onStartMonitoring: () => void;
  onStopMonitoring: () => void;
  onStartCalibration: () => void;
  onSettingsChange: (settings: Partial<AppSettings>) => void;
  onTestAlert: () => void;
}

export function ControlPanel({
  isMonitoring,
  isCalibrating,
  settings,
  calibration,
  onStartMonitoring,
  onStopMonitoring,
  onStartCalibration,
  onSettingsChange,
  onTestAlert,
}: ControlPanelProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSensitivityChange = (value: number[]) => {
    onSettingsChange({ sensitivity: value[0] });
  };

  const handleVolumeChange = (value: number[]) => {
    onSettingsChange({
      alertSettings: { ...settings.alertSettings, baseVolume: value[0] },
    });
  };

  const handleAlertsToggle = (enabled: boolean) => {
    onSettingsChange({
      alertSettings: { ...settings.alertSettings, enabled },
    });
  };

  return (
    <Card className="bg-card">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Controls
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex gap-2">
          {!isMonitoring ? (
            <Button 
              onClick={onStartMonitoring} 
              className="flex-1"
              disabled={isCalibrating}
              data-testid="button-start-monitoring"
            >
              <Play className="w-4 h-4 mr-2" />
              Start Monitoring
            </Button>
          ) : (
            <Button 
              onClick={onStopMonitoring} 
              variant="destructive" 
              className="flex-1"
              data-testid="button-stop-monitoring"
            >
              <Square className="w-4 h-4 mr-2" />
              Stop
            </Button>
          )}
          <Button
            variant="outline"
            onClick={onStartCalibration}
            disabled={isCalibrating}
            data-testid="button-calibrate"
          >
            <Target className="w-4 h-4 mr-2" />
            Calibrate
          </Button>
        </div>

        {calibration.isCalibrated && calibration.calibratedAt && (
          <p className="text-xs text-muted-foreground text-center">
            Calibrated {new Date(calibration.calibratedAt).toLocaleTimeString()}
          </p>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm">Sensitivity</Label>
              <span className="text-sm text-muted-foreground font-mono">
                {settings.sensitivity}/10
              </span>
            </div>
            <Slider
              value={[settings.sensitivity]}
              onValueChange={handleSensitivityChange}
              min={1}
              max={10}
              step={1}
              className="cursor-pointer"
              data-testid="slider-sensitivity"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Lenient</span>
              <span>Strict</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                {settings.alertSettings.enabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
                Alert Volume
              </Label>
              <span className="text-sm text-muted-foreground font-mono">
                {settings.alertSettings.baseVolume}%
              </span>
            </div>
            <Slider
              value={[settings.alertSettings.baseVolume]}
              onValueChange={handleVolumeChange}
              min={0}
              max={100}
              step={5}
              disabled={!settings.alertSettings.enabled}
              className="cursor-pointer"
              data-testid="slider-volume"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <Label className="text-sm flex items-center gap-2">
              {settings.alertSettings.enabled ? (
                <Bell className="w-4 h-4" />
              ) : (
                <BellOff className="w-4 h-4" />
              )}
              Sound Alerts
            </Label>
            <Switch
              checked={settings.alertSettings.enabled}
              onCheckedChange={handleAlertsToggle}
              data-testid="switch-alerts"
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={onTestAlert}
            disabled={!settings.alertSettings.enabled}
            data-testid="button-test-alert"
          >
            <Volume2 className="w-4 h-4 mr-2" />
            Test Alert Sound
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
