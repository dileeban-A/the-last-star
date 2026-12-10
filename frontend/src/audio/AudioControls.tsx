import { Volume2, VolumeX } from 'lucide-react'
import type { useVillageAudio } from '@/audio/useVillageAudio'

export function AudioControls({ enabled, volume, error, toggle, changeVolume }: ReturnType<typeof useVillageAudio>) {
  const Icon = enabled ? Volume2 : VolumeX

  return (
    <div className="audio-controls">
      <button className="retry-button" type="button" onClick={toggle} aria-pressed={enabled}>
        <Icon size={16} aria-hidden="true" />
        {enabled ? 'Sound on' : 'Enable sound'}
      </button>
      <label className="audio-volume">Volume
        <input aria-label="Volume" type="range" min={0} max={100} value={Math.round(volume * 100)}
          onChange={(event) => changeVolume(Number(event.target.value) / 100)} />
      </label>
      {error && <p className="landing-error" role="status">{error}</p>}
    </div>
  )
}
