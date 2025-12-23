import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { PrivacyIndicator } from "@/components/privacy-indicator";
import { Activity, Settings, Clock } from "lucide-react";

interface HeaderProps {
  isMonitoring: boolean;
  sessionDuration: number;
  onSettingsClick?: () => void;
}

function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  const pad = (n: number) => n.toString().padStart(2, "0");

  if (hours > 0) {
    return `${hours}:${pad(minutes % 60)}:${pad(seconds % 60)}`;
  }
  return `${pad(minutes)}:${pad(seconds % 60)}`;
}

export function Header({ isMonitoring, sessionDuration, onSettingsClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Activity className="w-5 h-5 text-primary" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-semibold">Posture Coach</h1>
              <p className="text-xs text-muted-foreground">Stay straight, work better</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isMonitoring && (
              <Badge
                variant="outline"
                className="bg-primary/10 text-primary border-primary/20 font-mono"
                data-testid="badge-session-timer"
              >
                <Clock className="w-3.5 h-3.5 mr-1.5" />
                {formatDuration(sessionDuration)}
              </Badge>
            )}

            <div className="hidden md:block">
              <PrivacyIndicator isOfflineCapable={true} isProcessingLocally={true} />
            </div>

            <div className="flex items-center gap-1">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
