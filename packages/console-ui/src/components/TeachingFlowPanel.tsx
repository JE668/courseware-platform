import React from 'react';
import { useConsoleStore } from '../store/consoleStore';

interface TeachingFlowPanelProps {
  courseware: any;
}

export function TeachingFlowPanel({ courseware }: TeachingFlowPanelProps) {
  const { roomId, saveRoomParams, saveCamera, saveAnnotation } = useConsoleStore();
  const script = courseware.teachingScript || [];
  const [currentStep, setCurrentStep] = React.useState(0);

  const handleStepAction = async (step: any) => {
    if (step.type === 'setParams' && step.params) {
      await saveRoomParams(roomId!, step.params);
    }
    if (step.type === 'setCamera' && step.camera) {
      await saveCamera(roomId!, step.camera);
    }
    if (step.type === 'addAnnotation' && step.annotation) {
      await saveAnnotation(roomId!, step.annotation);
    }
    setCurrentStep((s) => Math.min(s + 1, script.length - 1));
  };

  const handleReset = async () => {
    await saveRoomParams(
      roomId!,
      courseware.params?.reduce((acc: any, p: any) => ({ ...acc, [p.key]: p.default }), {}) || {}
    );
    setCurrentStep(0);
  };

  if (script.length === 0) {
    return (
      <div style={{ padding: 24, textAlign: 'center', color: 'var(--color-text-muted)' }}>
        暂无教学流程脚本
      </div>
    );
  }

  return (
    <div style={{ padding: 16, overflowY: 'auto', flex: 1 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <h2
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: 'var(--color-text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          教学流程
        </h2>
        <button
          onClick={handleReset}
          style={{
            fontSize: 11,
            padding: '4px 10px',
            background: 'var(--color-surface-hover)',
            border: '1px solid var(--color-border)',
            borderRadius: 4,
            color: 'var(--color-text-muted)',
          }}
        >
          重置
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {script.map((step: any, index: number) => {
          const borderLeftColor =
            index <= currentStep ? 'var(--color-primary)' : 'var(--color-border)';
          return (
            <div
              key={index}
              style={{
                padding: 12,
                background:
                  index === currentStep ? 'rgba(34, 211, 238, 0.1)' : 'var(--color-surface-hover)',
                border:
                  index === currentStep
                    ? '1px solid var(--color-primary)'
                    : '1px solid var(--color-border)',
                borderRadius: 8,
                borderLeft: `4px solid ${borderLeftColor}`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background:
                        index < currentStep
                          ? 'var(--color-success)'
                          : index === currentStep
                            ? 'var(--color-primary)'
                            : 'var(--color-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 11,
                      fontWeight: 600,
                      color: index < currentStep ? 'var(--color-bg)' : 'var(--color-text)',
                    }}
                  >
                    {index < currentStep ? '✓' : index + 1}
                  </span>
                  <span style={{ fontWeight: 500 }}>{step.title || `步骤 ${index + 1}`}</span>
                </div>
                {index === currentStep && (
                  <button
                    onClick={() => handleStepAction(step)}
                    style={{
                      padding: '6px 12px',
                      fontSize: 12,
                      fontWeight: 500,
                      background: 'var(--color-primary)',
                      color: 'var(--color-bg)',
                      borderRadius: 6,
                    }}
                  >
                    执行
                  </button>
                )}
              </div>
              {step.description && (
                <p style={{ fontSize: 12, color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                  {step.description}
                </p>
              )}
              {step.params && (
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 11,
                    color: 'var(--color-primary)',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  参数: {JSON.stringify(step.params)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
