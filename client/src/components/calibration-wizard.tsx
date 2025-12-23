import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Target, User, ArrowRight } from "lucide-react";

interface CalibrationWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  progress: number;
}

const steps = [
  {
    title: "Position Yourself",
    description: "Sit in your natural working position facing the camera. Make sure your head, shoulders, and upper body are visible.",
    icon: User,
  },
  {
    title: "Assume Good Posture",
    description: "Sit up straight with your shoulders back and relaxed. Keep your head level and aligned with your spine.",
    icon: Target,
  },
  {
    title: "Hold Position",
    description: "Stay still for a few seconds while we capture your ideal posture. This becomes your baseline.",
    icon: Target,
  },
];

export function CalibrationWizard({
  isOpen,
  onClose,
  onComplete,
  progress,
}: CalibrationWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const isCalibrating = progress > 0 && progress < 100;
  const isComplete = progress >= 100;

  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (progress > 0 && progress < 100) {
      setCurrentStep(2);
    } else if (progress >= 100) {
      setCurrentStep(3);
    }
  }, [progress]);

  const handleNext = () => {
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 2 && !isCalibrating) {
      onComplete();
    }
  };

  const StepIcon = steps[Math.min(currentStep, 2)]?.icon || Target;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Posture Calibration
          </DialogTitle>
          <DialogDescription>
            {isComplete
              ? "Calibration complete!"
              : `Step ${currentStep + 1} of 3`}
          </DialogDescription>
        </DialogHeader>

        <div className="py-6">
          {isComplete ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">All Set!</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Your posture baseline has been captured. Start monitoring to get real-time feedback.
                </p>
              </div>
              <Button onClick={onClose} className="w-full" data-testid="button-calibration-done">
                Start Monitoring
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <StepIcon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{steps[currentStep]?.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {steps[currentStep]?.description}
                  </p>
                </div>
              </div>

              {isCalibrating && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Capturing posture...</span>
                    <span className="font-mono">{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              )}

              <div className="flex items-center gap-2 pt-4">
                <div className="flex gap-1.5">
                  {[0, 1, 2].map((step) => (
                    <div
                      key={step}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        step <= currentStep ? "bg-primary" : "bg-muted"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex-1" />
                {!isCalibrating && (
                  <Button onClick={handleNext} data-testid="button-calibration-next">
                    {currentStep === 2 ? "Start Capture" : "Next"}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
