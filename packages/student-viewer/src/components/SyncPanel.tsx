import { useSyncStore } from '../stores/syncStore'

export function SyncPanel() {
  const { cameraSync, setCameraSync, connectionState } = useSyncStore()

  const isConnected = connectionState === 'connected'

  return (
    <div className="sync-toggle" data-active={cameraSync && isConnected}>
      <span className="sync-toggle-label">
        {cameraSync ? '跟随教师视角' : '自由视角'}
      </span>
      <label className="sync-toggle-switch">
        <input
          type="checkbox"
          checked={cameraSync && isConnected}
          onChange={(e) => setCameraSync(e.target.checked)}
          disabled={!isConnected}
        />
        <span className="sync-toggle-slider" />
      </label>
    </div>
  )
}
