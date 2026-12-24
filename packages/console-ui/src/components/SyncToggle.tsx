import { Loader2, Wifi, WifiOff } from 'lucide-react';
import { useConsoleStore } from '../store/consoleStore';
import styles from './SyncToggle.module.css';

export function SyncToggle() {
  const {
    connectionState,
    cameraSync,
    connectSocket,
    disconnectSocket,
    joinSyncRoom,
    leaveSyncRoom,
    roomId,
    currentRoom,
    setCameraSync,
  } = useConsoleStore();

  const isConnected = connectionState === 'connected';
  const isConnecting = connectionState === 'connecting' || connectionState === 'reconnecting';

  const handleToggle = () => {
    if (isConnected) {
      if (roomId) {
        leaveSyncRoom();
      }
      disconnectSocket();
    } else {
      connectSocket();
      if (roomId || currentRoom) {
        setTimeout(() => joinSyncRoom(roomId || currentRoom!.id), 500);
      }
    }
  };

  const handleCameraSyncToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    setCameraSync(e.target.checked);
  };

  return (
    <div
      className={styles.toggleWrapper}
      onClick={handleToggle}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleToggle()}
    >
      <span className={styles.toggleLabel}>
        {isConnecting ? '连接中...' : isConnected ? '同步开启' : '同步关闭'}
      </span>
      <label className={styles.toggleSwitch}>
        <input
          type="checkbox"
          checked={isConnected}
          onChange={handleToggle}
          disabled={isConnecting}
        />
        <span className={styles.slider} />
      </label>
      <span
        style={{
          fontSize: 16,
          color: isConnected
            ? 'var(--color-success)'
            : isConnecting
              ? 'var(--color-warning)'
              : 'var(--color-error)',
        }}
      >
        {isConnecting ? (
          <Loader2 size={16} className={styles.spinning} />
        ) : isConnected ? (
          <Wifi size={16} />
        ) : (
          <WifiOff size={16} />
        )}
      </span>

      {isConnected && (
        <label className={styles.cameraSyncLabel} title="相机同步">
          <input type="checkbox" checked={cameraSync} onChange={handleCameraSyncToggle} />
          <span>相机同步</span>
        </label>
      )}
    </div>
  );
}
