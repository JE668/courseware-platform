import { Wifi, WifiOff } from 'lucide-react';
import styles from './SyncToggle.module.css';

interface SyncToggleProps {
  isConnected: boolean;
  onToggle: () => void;
}

export function SyncToggle({ isConnected, onToggle }: SyncToggleProps) {
  return (
    <div className={styles.toggleWrapper} onClick={onToggle} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && onToggle()}>
      <span className={styles.toggleLabel}>
        {isConnected ? '同步开启' : '同步关闭'}
      </span>
      <label className={styles.toggleSwitch}>
        <input type="checkbox" checked={isConnected} onChange={onToggle} />
        <span className={styles.slider} />
      </label>
      <span style={{ fontSize: 16, color: isConnected ? 'var(--color-success)' : 'var(--color-error)' }}>
        {isConnected ? <Wifi size={16} /> : <WifiOff size={16} />}
      </span>
    </div>
  );
}