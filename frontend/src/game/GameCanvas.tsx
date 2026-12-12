import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { FollowCamera } from '@/game/FollowCamera'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { StarFragments } from '@/game/collectibles/StarFragments'
import { MovementControls } from '@/game/controls/MovementControls'
import { createMovementInput } from '@/game/controls/movementInput'
import { PlayerController } from '@/game/player/PlayerController'
import { VillageBounds } from '@/game/physics/VillageBounds'
import { createPlayerTransform, playerSpawn } from '@/game/player/playerMovement'
import { ChristmasVillage } from '@/game/world/ChristmasVillage'
import { railwayStations, stationBoardingRadius, type RailwayStation } from '@/game/world/railwayLayout'
import { villageSquareRadius, type VillageView } from '@/game/world/villageLayout'
import { SceneBoundary } from '@/scenes/SceneBoundary'
import type { GuestFragment } from '@/services/fragments'

function RendererLifecycle({ onContextLost }: { onContextLost: (lost: boolean) => void }) {
  const canvas = useThree((state) => state.gl.domElement)

  useEffect(() => {
    function handleLoss(event: Event) {
      event.preventDefault()
      onContextLost(true)
    }

    function handleRestore() {
      onContextLost(false)
    }

    canvas.addEventListener('webglcontextlost', handleLoss)
    canvas.addEventListener('webglcontextrestored', handleRestore)
    return () => {
      canvas.removeEventListener('webglcontextlost', handleLoss)
      canvas.removeEventListener('webglcontextrestored', handleRestore)
    }
  }, [canvas, onContextLost])

  return null
}

export default function GameCanvas({ view, onResetView, fragments, huntSeed, onCollect, restoring, restored, pedestalActive, onPedestalProximity, onFootstep, onRailwayLap, santaClosePass }: {
  view: VillageView
  onResetView: () => void
  fragments: GuestFragment[]
  huntSeed: string
  onCollect: (slug: string) => void
  restoring: boolean
  restored: boolean
  pedestalActive: boolean
  onPedestalProximity: (near: boolean) => void
  onFootstep: () => void
  onRailwayLap: () => void
  santaClosePass: boolean
}) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const compact = useMediaQuery('(max-width: 720px), (pointer: coarse) and (max-height: 540px)')
  const [contextLost, setContextLost] = useState(false)
  const [visible, setVisible] = useState(() => !document.hidden)
  const [rendererAttempt, setRendererAttempt] = useState(0)
  const [rendererReady, setRendererReady] = useState(false)
  const [resetTarget, setResetTarget] = useState<{ x: number; y: number; z: number }>(playerSpawn)
  const [spawnRevision, setSpawnRevision] = useState(0)
  const markReady = useCallback(() => setRendererReady(true), [])
  const [input] = useState(createMovementInput)
  const [transform] = useState(createPlayerTransform)
  const [atStation, setAtStation] = useState<RailwayStation | null>('christmas')
  const [riding, setRiding] = useState(false)
  const ride = useRef<{ boardedAt: RailwayStation; visitedOther: boolean } | null>(null)
  const nearStation = useSyncExternalStore(transform.subscribe, () => {
    const { x, z } = transform.getState()
    return (Object.keys(railwayStations) as RailwayStation[]).find((id) => {
      const point = railwayStations[id]
      return Math.hypot(x - point.x, z - point.z) <= stationBoardingRadius
    }) ?? null
  }, () => null)
  const onStopChange = useCallback((station: RailwayStation | null) => {
    setAtStation(station)
    const trip = ride.current
    if (!trip || !station) return
    if (station !== trip.boardedAt) trip.visitedOther = true
    else if (trip.visitedOther) onRailwayLap()
  }, [onRailwayLap])

  const nearPedestal = useSyncExternalStore(transform.subscribe, () => {
    const { x, z } = transform.getState()
    return Math.hypot(x, z) <= villageSquareRadius
  }, () => false)

  useEffect(() => {
    onPedestalProximity(pedestalActive && rendererReady && !contextLost && !riding && nearPedestal)
  }, [contextLost, nearPedestal, onPedestalProximity, pedestalActive, rendererReady, riding])

  useEffect(() => {
    function updateVisibility() {
      setVisible(!document.hidden)
    }

    document.addEventListener('visibilitychange', updateVisibility)
    return () => document.removeEventListener('visibilitychange', updateVisibility)
  }, [])

  function retry() {
    setContextLost(false)
    setRendererReady(false)
    setRendererAttempt((attempt) => attempt + 1)
  }

  function relocate(position: { x: number; y: number; z: number }) {
    setResetTarget(position)
    transform.setState({ ...playerSpawn, ...position })
    setSpawnRevision((revision) => revision + 1)
    input.setState({ sources: {} })
    onResetView()
  }

  function restartPosition() {
    ride.current = null
    setRiding(false)
    relocate(playerSpawn)
  }

  const controlsAvailable = visible && !contextLost && rendererReady && !restoring
  const orbitEnabled = controlsAvailable && !riding && view.id === 'follow'
  const canBoard = atStation !== null && nearStation === atStation
  function toggleRide() {
    if (!controlsAvailable || !atStation || (!riding && !canBoard)) return
    input.setState({ sources: {} })
    if (riding) {
      ride.current = null
      const { x, z } = railwayStations[atStation]
      relocate({ x, y: playerSpawn.y, z })
    } else {
      ride.current = { boardedAt: atStation, visitedOther: false }
    }
    setRiding(!riding)
  }

  const inputEnabled = controlsAvailable && !riding && view.id !== 'railway'
  const animate = visible && !reducedMotion && !contextLost
  const trainRunning = visible && !contextLost && (!reducedMotion || riding || (nearStation !== null && !canBoard))
  const fallback = (
    <div className="game-render-feedback" role="status">
      <p>The 3D scene could not start. WebGL 2 is required.</p>
      <button className="retry-button" type="button" onClick={retry}>Retry 3D scene</button>
    </div>
  )

  return (
    <div className="game-play">
      <div className={orbitEnabled ? 'game-viewport game-viewport-orbit' : 'game-viewport'}>
        <SceneBoundary key={rendererAttempt} fallback={fallback}>
          <Canvas
            role="img"
            aria-label={riding ? "On board the Christmas train" : `3D Christmas village view of ${view.label} with the guest elf`}
            camera={{ fov: 48, near: 0.2, far: view.id === 'square' && !riding ? 320 : 200 }}
            dpr={compact ? 1 : [1, 1.5]}
            frameloop={!visible || contextLost ? 'never' : animate || trainRunning ? 'always' : 'demand'}
            gl={{ alpha: false, antialias: true }}
            fallback={fallback}
          >
            <RendererLifecycle onContextLost={setContextLost} />
            <Physics colliders={false} timeStep={1 / 60} updatePriority={-100} paused={!visible || contextLost || restoring}>
              <VillageBounds />
              <ChristmasVillage animate={animate} restored={restored} cinematic={restoring && animate} overview={view.id === 'square' && !riding}
                trainRunning={trainRunning} riding={riding} transform={transform} onStopChange={onStopChange} />
              {pedestalActive && (
                <mesh position={[0, 0.53, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[1.9, 2.2, 48]} />
                  <meshBasicMaterial color="#ffe098" />
                </mesh>
              )}
              <StarFragments fragments={fragments} seed={huntSeed} animate={animate} onCollect={onCollect} />
              <PlayerController trainMoving={trainRunning && !atStation} riding={riding} spawnRevision={spawnRevision} resetTarget={resetTarget} input={input} transform={transform} animate={animate && !restoring} onReady={markReady}
                onFootstep={inputEnabled ? onFootstep : () => {}} />
              <FollowCamera view={view} riding={riding} transform={transform} reducedMotion={Boolean(reducedMotion)}
                spawnRevision={spawnRevision} orbitEnabled={orbitEnabled} showSanta={restored && !reducedMotion} santaClosePass={santaClosePass} />
            </Physics>
          </Canvas>
        </SceneBoundary>
        {contextLost && (
          <div className="game-render-feedback game-render-overlay" role="status">
            <p>The 3D scene was interrupted.</p>
            <button className="retry-button" type="button" onClick={retry}>Restart 3D scene</button>
          </div>
        )}
      </div>
      <div className="movement-panel">
        <MovementControls input={input} enabled={inputEnabled} />
        <div className="movement-help">
          {riding ? <p>Enjoy the ride.</p> : view.id === 'railway' ? <p>Switch to Follow elf to move.</p> : (
            <p>Hold a direction to move. <span className="keyboard-movement-hint">Use WASD or the arrow keys on a keyboard.</span></p>
          )}
          {orbitEnabled && <p className="keyboard-movement-hint">Click and drag the village to rotate the camera.</p>}
          {orbitEnabled && <p className="touch-camera-hint">Drag the village with one finger to rotate the camera.</p>}
          <button type="button" className="retry-button" disabled={!controlsAvailable || riding} onClick={restartPosition}>
            Reset elf position
          </button>
        </div>
      </div>
      <section className="railway-boarding" aria-labelledby="railway-station-heading">
        <div>
          <h2 id="railway-station-heading">{nearStation ? railwayStations[nearStation].name : 'Christmas railway'}</h2>
          <p role="status">
            {riding ? atStation ? `On board at ${railwayStations[atStation].name}.` : 'On board · Stay on until you return to your starting station for a full round.' :
              !nearStation ? 'Walk to the gold marker at Christmas Station or North Forest Station to board.' :
              canBoard ? 'The train is at the platform.' : 'Wait here for the train to return.'}
          </p>
        </div>
        <button type="button" className="retry-button" disabled={!controlsAvailable || !atStation || (!canBoard && !riding)}
          onClick={toggleRide}>{riding ? 'Get off at station' : 'Board Christmas train'}</button>
      </section>
    </div>
  )
}
