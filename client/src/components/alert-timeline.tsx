import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bell, BellOff, AlertTriangle, CheckCircle } from "lucide-react";
import type { AlertEvent } from "@shared/schema";

interface AlertTimelineProps {
  alerts: AlertEvent[];
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], { 
    hour: "2-digit", 
    minute: "2-digit",
    second: "2-digit"
  });
}

function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes}m ${seconds % 60}s`;
}

export function AlertTimeline({ alerts }: AlertTimelineProps) {
  const sortedAlerts = [...alerts].sort((a, b) => b.timestamp - a.timestamp);

  const getAlertIcon = (type: AlertEvent["type"]) => {
    switch (type) {
      case "slouch":
        return AlertTriangle;
      case "warning":
        return Bell;
      case "dismissed":
        return CheckCircle;
    }
  };

  const getAlertColor = (type: AlertEvent["type"]) => {
    switch (type) {
      case "slouch":
        return "text-destructive";
      case "warning":
        return "text-chart-4";
      case "dismissed":
        return "text-muted-foreground";
    }
  };

  return (
    <Card className="bg-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Bell className="w-4 h-4" />
          Alert History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {alerts.length === 0 ? (
          <div className="text-center py-8">
            <BellOff className="w-8 h-8 mx-auto text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground mt-2">No alerts yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Alerts will appear here when posture issues are detected
            </p>
          </div>
        ) : (
          <ScrollArea className="h-48">
            <div className="space-y-3">
              {sortedAlerts.slice(0, 20).map((alert) => {
                const Icon = getAlertIcon(alert.type);
                return (
                  <div
                    key={alert.id}
                    className="flex items-start gap-3 pb-3 border-b border-border last:border-0"
                    data-testid={`alert-item-${alert.id}`}
                  >
                    <Icon className={`w-4 h-4 mt-0.5 ${getAlertColor(alert.type)}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium capitalize">
                          {alert.type === "slouch" ? "Poor Posture" : alert.type}
                        </span>
                        <span className="text-xs text-muted-foreground font-mono">
                          {formatTime(alert.timestamp)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {formatDuration(alert.duration)}
                        </Badge>
                        {alert.type !== "dismissed" && (
                          <Badge variant="outline" className="text-xs">
                            Vol: {alert.maxVolume}%
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
