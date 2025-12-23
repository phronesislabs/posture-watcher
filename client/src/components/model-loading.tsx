import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Brain, Loader2 } from "lucide-react";

interface ModelLoadingProps {
  isLoading: boolean;
  progress?: number;
}

export function ModelLoading({ isLoading, progress }: ModelLoadingProps) {
  if (!isLoading) return null;

  return (
    <Card className="bg-card border-primary/20">
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Brain className="w-5 h-5 text-primary animate-pulse" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <p className="text-sm font-medium">Loading AI Model</p>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Initializing pose detection locally...
            </p>
            {progress !== undefined && (
              <Progress value={progress} className="h-1 mt-2" />
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
