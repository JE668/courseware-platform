import { Box, Camera, RotateCcw, Trash2 } from 'lucide-react';
import styles from './TeacherTools.module.css';

interface TeacherToolsProps {
  annotations: any[];
  onClearAnnotations: () => void;
  onSaveCamera: () => void;
  onLoadReplay: () => void;
  onExportOffline: () => void;
  replayData: any[];
  showReplay: boolean;
}

export function TeacherTools({
  annotations,
  onClearAnnotations,
  onSaveCamera,
  onLoadReplay,
  onExportOffline,
  replayData,
  showReplay,
}: TeacherToolsProps) {
  return (
    <div className={styles.toolsPanel}>
      <h2 className={styles.sectionTitle}>教师工具</h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <button className={styles.toolButton} onClick={onSaveCamera}>
          <Camera className={styles.toolIcon} size={16} />
          <span>保存当前相机位置</span>
        </button>
        <button className={`${styles.toolButton} ${styles.danger}`} onClick={onClearAnnotations}>
          <Trash2 className={styles.toolIcon} size={16} />
          <span>清除所有标注</span>
        </button>
        <button className={styles.toolButton} onClick={onLoadReplay}>
          <RotateCcw className={styles.toolIcon} size={16} />
          <span>加载回放数据</span>
        </button>
        <button className={styles.toolButton} onClick={onExportOffline}>
          <Box className={styles.toolIcon} size={16} />
          <span>导出离线包</span>
        </button>
      </div>

      {showReplay && replayData.length > 0 && (
        <div className={styles.replaySection}>
          <h3 className={styles.replayTitle}>回放记录 ({replayData.length} 条)</h3>
          <div className={styles.replayList}>
            {replayData.slice(-20).map((item, i) => (
              <div key={i} className={styles.replayItem}>
                {new Date(item.timestamp).toLocaleTimeString()} -{' '}
                {JSON.stringify(item).slice(0, 80)}...
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={styles.annotationsSection}>
        <h3 className={styles.annotationsTitle}>当前标注 ({annotations.length})</h3>
        <div className={styles.annotationsList}>
          {annotations.slice(-10).map((ann, i) => (
            <div key={i} className={styles.annotationItem}>
              {new Date(ann.timestamp).toLocaleTimeString()} - {ann.type || 'annotation'}
            </div>
          ))}
          {annotations.length === 0 && <div className={styles.emptyState}>暂无标注</div>}
        </div>
      </div>
    </div>
  );
}
