import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import styles from './TeachingFlow.module.css';

interface TeachingFlowProps {
  script: any[];
  currentStep: number;
  onExecuteStep: (step: any) => void;
  onReset: () => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  narrationEnabled: boolean;
  onToggleNarration: () => void;
}

export function TeachingFlow({
  script,
  currentStep,
  onExecuteStep,
  onReset,
  isPlaying,
  onTogglePlay,
  narrationEnabled,
  onToggleNarration,
}: TeachingFlowProps) {
  if (script.length === 0) {
    return (
      <div className={styles.emptyState}>
        暂无教学流程脚本
      </div>
    );
  }

  return (
    <div className={styles.flowPanel}>
      <div className={styles.header}>
        <h2 className={styles.sectionTitle}>教学流程</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            className={styles.resetButton}
            onClick={onToggleNarration}
            title={narrationEnabled ? '关闭旁白' : '开启旁白'}
          >
            {narrationEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            className={styles.resetButton}
            onClick={onTogglePlay}
            title={isPlaying ? '暂停' : '播放'}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button className={styles.resetButton} onClick={onReset}>
            重置
          </button>
        </div>
      </div>
      
      <div className={styles.stepList}>
        {script.map((step, index) => (
          <div
            key={index}
            className={`${styles.stepItem} ${index === currentStep ? styles.active : ''} ${index < currentStep ? styles.completed : ''}`}
          >
            <div className={styles.stepHeader}>
              <div className={styles.stepIndicator}>
                <span className={`${styles.stepNumber} ${index === currentStep ? styles.active : ''} ${index < currentStep ? styles.completed : ''}`}>
                  {index < currentStep ? '✓' : index + 1}
                </span>
                <span className={styles.stepTitle}>{step.title || `步骤 ${index + 1}`}</span>
              </div>
              {index === currentStep && (
                <button
                  className={styles.executeButton}
                  onClick={() => onExecuteStep(step)}
                >
                  执行
                </button>
              )}
            </div>
            {step.description && (
              <p className={styles.stepDescription}>{step.description}</p>
            )}
            {step.params && (
              <div className={styles.stepParams}>
                参数: {JSON.stringify(step.params)}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}