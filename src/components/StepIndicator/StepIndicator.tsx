import { Check } from "lucide-react";
import styles from "./StepIndicator.module.css";
import type { Step, StepId } from "../../types";

interface StepIndicatorProps {
  steps: Step[];
  currentStep: StepId;
}

const StepIndicator = ({ steps, currentStep }: StepIndicatorProps) => {
  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        {steps.map((step, index) => {
          const stepId = step.id as StepId;
          const isActive = stepId === currentStep;
          const isCompleted = stepId < currentStep;

          return (
            <div key={step.id} className={styles.step_group}>
              <div
                className={[
                  styles.step,
                  isActive ? styles.step_active : "",
                  isCompleted ? styles.step_completed : "",
                ].join(" ")}
              >
                <div className={styles.step_bubble}>
                  {isCompleted ? <Check size={16} /> : step.id}
                </div>
                <span className={styles.step_label}>{step.label}</span>
                <span className={styles.step_short}>{step.shortLabel}</span>
              </div>

              {index < steps.length - 1 && (
                <div
                  className={[
                    styles.connector,
                    isCompleted ? styles.connector_done : "",
                  ].join(" ")}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StepIndicator;
