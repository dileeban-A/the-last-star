import { lazy, Suspense } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { DevelopmentStatus } from '@/components/ui/DevelopmentStatus'

const StarScene = lazy(() => import('@/scenes/StarScene'))

export function DevelopmentPage() {
  const reduceMotion = useReducedMotion()

  return (
    <main className="home-shell">
      <motion.div
        className="foundation"
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.65, ease: 'easeOut' }}
      >
        <div className="hero">
          <div className="hero-copy">
            <h1>THE LAST <span>STAR</span></h1>
            <p className="tagline">Bring Christmas Back to Life.</p>
            <p className="description">A cinematic Christmas adventure.</p>
          </div>
          <div className="star-preview">
            <Suspense fallback={<p className="scene-fallback">Loading 3D preview…</p>}>
              <StarScene animate={!reduceMotion} />
            </Suspense>
          </div>
        </div>
        <DevelopmentStatus />
      </motion.div>
    </main>
  )
}
