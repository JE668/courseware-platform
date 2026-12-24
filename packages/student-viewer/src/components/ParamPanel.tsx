import { useCoursewareStore } from '../stores/coursewareStore';

export function ParamPanel() {
  const { currentUnit, paramValues, updateParam, resetParams, getParamSchema } =
    useCoursewareStore();
  const params = getParamSchema();

  if (!currentUnit || params.length === 0) {
    return (
      <div className="panel">
        <h3 className="panel-title">参数控制</h3>
        <p style={{ color: '#64748b', fontSize: '0.875rem' }}>暂无可调参数</p>
      </div>
    );
  }

  return (
    <div className="panel">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.75rem',
        }}
      >
        <h3 className="panel-title" style={{ margin: 0 }}>
          参数控制
        </h3>
        <button
          className="btn-reset"
          onClick={resetParams}
          style={{
            padding: '0.25rem 0.5rem',
            fontSize: '0.7rem',
            background: 'transparent',
            border: '1px solid #334155',
            color: '#94a3b8',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          重置
        </button>
      </div>

      {params.map((param) => (
        <div key={param.key} className="param-item">
          <div className="param-label">
            <span className="param-name">{param.label}</span>
            <span className="param-value">
              {paramValues[param.key] !== undefined ? paramValues[param.key] : param.default}
              {param.unit && (
                <span style={{ marginLeft: '0.25rem', color: '#64748b' }}>{param.unit}</span>
              )}
            </span>
          </div>
          <input
            type="range"
            className="param-slider"
            min={param.min}
            max={param.max}
            step={param.step}
            value={paramValues[param.key] !== undefined ? paramValues[param.key] : param.default}
            onChange={(e) => updateParam(param.key, parseFloat(e.target.value))}
            aria-label={param.label}
          />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.7rem',
              color: '#64748b',
              marginTop: '0.25rem',
            }}
          >
            <span>
              最小: {param.min}
              {param.unit}
            </span>
            <span>
              最大: {param.max}
              {param.unit}
            </span>
          </div>
          {param.textbookRef && (
            <div
              style={{
                marginTop: '0.375rem',
                padding: '0.375rem',
                background: 'rgba(59, 130, 246, 0.1)',
                borderRadius: '4px',
                fontSize: '0.7rem',
                color: '#93c5fd',
              }}
            >
              📖 {param.textbookRef.chapter} - {param.textbookRef.section} (P
              {param.textbookRef.page})
              {param.textbookRef.figure && <span> {param.textbookRef.figure}</span>}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
