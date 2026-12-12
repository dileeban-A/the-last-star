import { useCallback, useEffect, useRef, useState } from 'react'
import { Howl } from 'howler'

const tracks = {
  music: { file: 'we-wish-you-a-merry-christmas', format: 'wav', level: 0.46 },
  fragment: { file: 'fragment', level: 0.8 },
  mission: { file: 'mission', level: 0.72 },
  restoration: { file: 'restoration', level: 0.76 },
  fireworks: { file: 'fireworks', level: 0.68 },
  santa: { file: 'santa-greeting', format: 'wav', level: 0.96 },
  footstep: { file: 'snow-step', level: 0.4 },
} as const

type Track = keyof typeof tracks
type Cue = Exclude<Track, 'music'>

const volumeKey = 'last-star-volume'

function initialVolume(): number {
  try {
    const saved = window.localStorage.getItem(volumeKey)
    const value = saved === null ? 0.65 : Number(saved)
    return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0.65
  } catch {
    return 0.65
  }
}

export function useVillageAudio() {
  const sounds = useRef<Partial<Record<Track, Howl>>>({})
  const enabledRef = useRef(false)
  const [enabled, setEnabled] = useState(false)
  const [volume, setVolumeState] = useState(initialVolume)
  const [error, setError] = useState('')

  const play = useCallback((cue: Cue) => {
    if (enabledRef.current && !document.hidden) sounds.current[cue]?.play()
  }, [])

  const stop = useCallback((cue: Cue) => {
    sounds.current[cue]?.stop()
  }, [])

  useEffect(() => {
    function onVisibility() {
      if (!enabledRef.current) return

      if (document.hidden) {
        sounds.current.music?.pause()
        for (const [track, sound] of Object.entries(sounds.current)) {
          if (track !== 'music') sound.stop()
        }
      } else {
        sounds.current.music?.play()
      }
    }

    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      enabledRef.current = false
      for (const sound of Object.values(sounds.current)) sound.unload()
      sounds.current = {}
    }
  }, [])

  function changeVolume(value: number) {
    setVolumeState(value)
    for (const track of Object.keys(tracks) as Track[]) sounds.current[track]?.volume(value * tracks[track].level)

    try {
      window.localStorage.setItem(volumeKey, String(value))
    } catch {
      // Audio can run when browser storage is unavailable.
    }
  }

  function toggle() {
    if (enabledRef.current) {
      enabledRef.current = false
      setEnabled(false)
      sounds.current.music?.pause()
      for (const [track, sound] of Object.entries(sounds.current)) {
        if (track !== 'music') sound.stop()
      }
      return
    }

    setError('')
    enabledRef.current = true
    setEnabled(true)
    for (const track of Object.keys(tracks) as Track[]) {
      const settings = tracks[track]
      const { file, level } = settings
      const format = 'format' in settings ? settings.format : 'mp3'
      sounds.current[track] ??= new Howl({
        src: [`${import.meta.env.BASE_URL}audio/${file}.${format}`],
        format: [format],
        volume: volume * level,
        loop: track === 'music',
        onloaderror: track === 'music' ? () => {
          setError('Music could not load. Sound effects are still available.')
          sounds.current.music?.unload()
          delete sounds.current.music
        } : undefined,
        onplayerror: track === 'music' ? () => setError('Music could not play. Toggle sound to retry.') : undefined,
      })
    }
    sounds.current.music?.play()
  }

  return { enabled, volume, error, play, stop, toggle, changeVolume }
}
