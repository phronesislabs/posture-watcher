import { Card, CardContent } from "@/components/ui/card";
import { Clock, Bell, TrendingUp, Target } from "lucide-react";
import type { SessionStats } from "@shared/schema";

interface StatisticsCardsProps {
  stats: SessionStats | null;
  isMonitoring: boolean;
}

function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
}

export function StatisticsCards({ stats, isMonitoring }: StatisticsCardsProps) {
  const statItems = [
    {
      label: "Session Time",
      value: stats ? formatDuration(stats.duration) : "--",
      icon: Clock,
      color: "text-chart-2",
    },
    {
      label: "Alerts",
      value: stats?.alertsTriggered ?? "--",
      icon: Bell,
      color: "text-chart-4",
    },
    {
      label: "Good Posture",
      value: stats ? `${Math.round(stats.goodPosturePercent)}%` : "--",
      icon: TrendingUp,
      color: "text-primary",
    },
    {
      label: "Avg Score",
      value: stats ? Math.round(stats.averageScore) : "--",
      icon: Target,
      color: "text-chart-3",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4">
      {statItems.map((item) => (
        <Card key={item.label} className="bg-card">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <item.icon className={`w-5 h-5 ${item.color}`} />
              <span
                className={`text-2xl font-bold ${isMonitoring ? "" : "text-muted-foreground"}`}
                data-testid={`text-stat-${item.label.toLowerCase().replace(" ", "-")}`}
              >
                {item.value}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">{item.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
