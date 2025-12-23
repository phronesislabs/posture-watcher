import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LineChart, TrendingUp } from "lucide-react";
import type { SessionStats } from "@shared/schema";

interface PostureChartProps {
  stats: SessionStats | null;
}

export function PostureChart({ stats }: PostureChartProps) {
  const history = stats?.postureHistory ?? [];
  const recentHistory = history.slice(-60);

  const maxScore = 100;
  const minScore = 0;
  const chartHeight = 100;
  const chartWidth = 300;

  const getPathD = () => {
    if (recentHistory.length < 2) return "";
    
    const points = recentHistory.map((point, index) => {
      const x = (index / (recentHistory.length - 1)) * chartWidth;
      const y = chartHeight - ((point.score - minScore) / (maxScore - minScore)) * chartHeight;
      return { x, y };
    });

    const pathData = points.reduce((acc, point, index) => {
      if (index === 0) return `M ${point.x} ${point.y}`;
      return `${acc} L ${point.x} ${point.y}`;
    }, "");

    return pathData;
  };

  const getAverageScore = () => {
    if (recentHistory.length === 0) return 0;
    return recentHistory.reduce((sum, p) => sum + p.score, 0) / recentHistory.length;
  };

  const getTrend = () => {
    if (recentHistory.length < 10) return "neutral";
    const firstHalf = recentHistory.slice(0, Math.floor(recentHistory.length / 2));
    const secondHalf = recentHistory.slice(Math.floor(recentHistory.length / 2));
    const firstAvg = firstHalf.reduce((sum, p) => sum + p.score, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, p) => sum + p.score, 0) / secondHalf.length;
    if (secondAvg > firstAvg + 5) return "improving";
    if (secondAvg < firstAvg - 5) return "declining";
    return "stable";
  };

  const trend = getTrend();

  return (
    <Card className="bg-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <LineChart className="w-4 h-4" />
            Posture Over Time
          </span>
          {recentHistory.length > 0 && (
            <Badge
              variant="outline"
              className={
                trend === "improving"
                  ? "text-primary"
                  : trend === "declining"
                  ? "text-destructive"
                  : ""
              }
            >
              <TrendingUp
                className={`w-3 h-3 mr-1 ${
                  trend === "declining" ? "rotate-180" : ""
                } ${trend === "stable" ? "rotate-90" : ""}`}
              />
              {trend === "improving"
                ? "Improving"
                : trend === "declining"
                ? "Declining"
                : "Stable"}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {recentHistory.length < 2 ? (
          <div className="text-center py-8">
            <LineChart className="w-8 h-8 mx-auto text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground mt-2">
              Start monitoring to see your posture history
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="relative h-28 w-full">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full h-full"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
                  </linearGradient>
                </defs>

                <line
                  x1="0"
                  y1={chartHeight * 0.3}
                  x2={chartWidth}
                  y2={chartHeight * 0.3}
                  stroke="hsl(var(--primary))"
                  strokeOpacity="0.2"
                  strokeDasharray="4"
                />
                <line
                  x1="0"
                  y1={chartHeight * 0.7}
                  x2={chartWidth}
                  y2={chartHeight * 0.7}
                  stroke="hsl(var(--destructive))"
                  strokeOpacity="0.2"
                  strokeDasharray="4"
                />

                <path
                  d={`${getPathD()} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z`}
                  fill="url(#scoreGradient)"
                />

                <path
                  d={getPathD()}
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="absolute right-0 top-[30%] -translate-y-1/2 text-xs text-primary font-medium">
                Good
              </div>
              <div className="absolute right-0 top-[70%] -translate-y-1/2 text-xs text-destructive font-medium">
                Poor
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Last {recentHistory.length} readings</span>
              <span>Avg: {Math.round(getAverageScore())}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
