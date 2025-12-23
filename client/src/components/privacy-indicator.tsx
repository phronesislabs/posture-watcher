import { Badge } from "@/components/ui/badge";
import { Lock, Wifi, WifiOff, Shield, ShieldCheck } from "lucide-react";

interface PrivacyIndicatorProps {
  isOfflineCapable: boolean;
  isProcessingLocally: boolean;
}

export function PrivacyIndicator({ isOfflineCapable, isProcessingLocally }: PrivacyIndicatorProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20" data-testid="badge-local-processing">
        <Lock className="w-3 h-3 mr-1.5" />
        100% Local
      </Badge>
      
      {isProcessingLocally && (
        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20" data-testid="badge-privacy-mode">
          <ShieldCheck className="w-3 h-3 mr-1.5" />
          Private Mode
        </Badge>
      )}

      <Badge 
        variant="outline" 
        className={isOfflineCapable 
          ? "bg-muted text-muted-foreground" 
          : "bg-chart-2/10 text-chart-2 border-chart-2/20"
        }
        data-testid="badge-network-status"
      >
        {isOfflineCapable ? (
          <>
            <WifiOff className="w-3 h-3 mr-1.5" />
            Offline Ready
          </>
        ) : (
          <>
            <Wifi className="w-3 h-3 mr-1.5" />
            Online
          </>
        )}
      </Badge>
    </div>
  );
}
