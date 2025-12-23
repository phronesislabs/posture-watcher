import { Card, CardContent } from "@/components/ui/card";
import type { PostureResult, UserState } from "@shared/schema";

interface PostureScoreProps {
  postureResult: PostureResult | null;
  userState: UserState;
  isMonitoring: boolean;
}

export function PostureScore({ postureResult, userState, isMonitoring }: PostureScoreProps) {
  const score = postureResult?.score ?? 0;
  const status = postureResult?.status ?? "good";

  const getScoreColor = () => {
    if (!isMonitoring || userState === "absent") return "text-muted-foreground";
    if (status === "good") return "text-primary";
    if (status === "warning") return "text-chart-4";
    return "text-destructive";
  };

  const getProgressColor = () => {
    if (!isMonitoring || userState === "absent") return "bg-muted";
    if (status === "good") return "bg-primary";
    if (status === "warning") return "bg-chart-4";
    return "bg-destructive";
  };

  const getStatusMessage = () => {
    if (!isMonitoring) return "Start monitoring to see your posture score";
    if (userState === "absent") return "You've stepped away";
    if (userState === "stretching") return "Great job stretching!";
    if (userState === "reaching") return "Reaching detected";
    if (userState === "calibrating") return "Hold your best posture...";
    if (status === "good") return "Excellent posture!";
    if (status === "warning") return "Consider adjusting your position";
    return "Time to sit up straight!";
  };

  const circumference = 2 * Math.PI * 54;
  const progress = ((100 - score) / 100) * circumference;

  return (
    <Card className="bg-card">
      <CardContent className="p-6">
        <div className="flex flex-col items-center">
          <div className="relative w-32 h-32">
            <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-muted"
              />
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={progress}
                className={`${getProgressColor()} transition-all duration-300`}
                style={{ stroke: "currentColor" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-4xl font-bold ${getScoreColor()} transition-colors duration-300`} data-testid="text-posture-score">
                {isMonitoring && userState !== "absent" ? Math.round(score) : "--"}
              </span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider">Score</span>
            </div>
          </div>

          <p className="mt-4 text-sm text-center text-muted-foreground" data-testid="text-posture-message">
            {getStatusMessage()}
          </p>

          {isMonitoring && postureResult && userState === "monitoring" && (
            <div className="mt-4 grid grid-cols-3 gap-4 w-full text-center">
              <div>
                <p className="text-lg font-semibold">{postureResult.headTilt.toFixed(1)}°</p>
                <p className="text-xs text-muted-foreground">Head Tilt</p>
              </div>
              <div>
                <p className="text-lg font-semibold">{postureResult.shoulderSlope.toFixed(1)}°</p>
                <p className="text-xs text-muted-foreground">Shoulders</p>
              </div>
              <div>
                <p className="text-lg font-semibold">{postureResult.spineAngle.toFixed(1)}°</p>
                <p className="text-xs text-muted-foreground">Spine</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
