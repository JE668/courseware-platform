import { useConsoleStore } from '../store/consoleStore';
import styles from './ParamPanel.module.css';

interface ParamPanelProps {
  courseware: any;
}

export function ParamPanel({ courseware }: ParamPanelProps) {
  const { params, saveRoomParams, roomId, viewMode, setParams, broadcastParams } =
    useConsoleStore();
  const isEditable = viewMode === 'teaching';
  const paramSchema = courseware.params || [];

  if (!paramSchema.length) {
    return <div className={styles.emptyState}>该课件暂无可调参数</div>;
  }

  const handleChange = (key: string, value: number) => {
    const newParams = { ...params, [key]: value };
    setParams(newParams);

    // Real-time sync via WebSocket
    if (roomId) {
      broadcastParams(newParams);
    }

    // Also persist via HTTP for durability
    if (roomId) {
      saveRoomParams(roomId, newParams);
    }
  };

  return (
    <div className={styles.panel}>
      <h2 className={styles.title}>参数面板</h2>
      {isEditable && <div className={styles.editableBadge}>编辑模式</div>}
      <div className={styles.paramList}>
        {paramSchema.map((p: any) => (
          <div key={p.key} className={styles.paramItem}>
            <div className={styles.paramHeader}>
              <span className={styles.paramLabel}>{p.label}</span>
              <span className={styles.paramValue}>
                {params[p.key] !== undefined ? params[p.key] : p.default} {p.unit}
              </span>
            </div>
            <input
              type="range"
              min={p.min}
              max={p.max}
              step={p.step}
              value={params[p.key] !== undefined ? params[p.key] : p.default}
              onChange={(e) => handleChange(p.key, Number(e.target.value))}
              disabled={!isEditable}
              className={styles.slider}
            />
            <div className={styles.paramRange}>
              <span>
                {p.min} {p.unit}
              </span>
              <span>
                {p.max} {p.unit}
              </span>
            </div>
            {p.textbookRef && (
              <a
                href="#"
                className={styles.textbookRef}
                onClick={(e) => {
                  e.preventDefault();
                  alert(`教材参考: ${p.textbookRef.quote}`);
                }}
              >
                📖 教材溯源
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
