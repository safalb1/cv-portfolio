import { Suspense, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sky, Stars } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import Terrain from './Terrain.jsx'
import Grass from './Grass.jsx'
import Threads from './Threads.jsx'
import Moon from './Moon.jsx'
import Birds from './Birds.jsx'
import Smoke from './Smoke.jsx'
import { PRESETS } from '../lib/atmosphere.js'
import { scrollState, pointer } from '../lib/scroll.js'

// Cinematic camera: glides low over the foliage. As you scroll, the field flows
// toward you (handled in the grass shader) while the camera lifts a touch and
// the FOV widens — opening the world into a wider, grander angle.
function CameraRig() {
  const { camera } = useThree()
  useFrame(() => {
    const p = scrollState.progress
    pointer.x += (pointer.tx - pointer.x) * 0.05
    pointer.y += (pointer.ty - pointer.y) * 0.05

    const targetY = 1.1 + p * 1.6 + Math.sin(performance.now() * 0.0004) * 0.06
    const targetX = pointer.x * 1.2
    camera.position.x += (targetX - camera.position.x) * 0.05
    camera.position.y += (targetY - camera.position.y) * 0.05
    camera.position.z = 6

    const targetFov = 58 + p * 20
    camera.fov += (targetFov - camera.fov) * 0.05
    camera.updateProjectionMatrix()

    camera.lookAt(pointer.x * 1.5, 0.6 + p * 0.8, -30)
  })
  return null
}

// Applies time-of-day settings that need imperative access (tone-mapping
// exposure) and keeps scene fog in sync with the active preset.
function AtmosphereSettings({ atmos }) {
  const { gl } = useThree()
  useEffect(() => {
    gl.toneMappingExposure = atmos.exposure
  }, [gl, atmos])
  return (
    <>
      <color attach="background" args={[atmos.bg]} />
      <fogExp2 attach="fog" args={[atmos.fog.color, atmos.fog.density]} />
    </>
  )
}

export default function Experience({ quality = 'high', atmos = PRESETS.day }) {
  const grassCount = quality === 'low' ? 5000 : quality === 'mid' ? 9000 : 14000
  const threadCount = quality === 'low' ? 70 : quality === 'mid' ? 110 : 150

  return (
    <Canvas
      className="webgl"
      dpr={[1, quality === 'low' ? 1.2 : 1.6]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      camera={{ position: [0, 1.1, 6], fov: 58, near: 0.1, far: 220 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = atmos.exposure
      }}
    >
      <AtmosphereSettings atmos={atmos} />

      {/* Day/golden-hour sky, or stars + moon at night. */}
      {atmos.sky ? (
        <Sky
          distance={4000}
          sunPosition={atmos.sky.sunPosition}
          turbidity={atmos.sky.turbidity}
          rayleigh={atmos.sky.rayleigh}
          mieCoefficient={atmos.sky.mieCoefficient}
          mieDirectionalG={atmos.sky.mieDirectionalG}
        />
      ) : null}
      {atmos.stars ? (
        <Stars radius={120} depth={60} count={6000} factor={5} saturation={0} fade speed={0.6} />
      ) : null}
      {atmos.moon ? (
        <Moon position={atmos.moon.position} scale={atmos.moon.scale} color={atmos.moon.color} />
      ) : null}

      {/* Time-of-day lighting. */}
      <hemisphereLight
        args={[atmos.hemi.sky, atmos.hemi.ground, atmos.hemi.intensity]}
      />
      <directionalLight
        position={atmos.dir.position}
        intensity={atmos.dir.intensity}
        color={atmos.dir.color}
      />
      <ambientLight intensity={atmos.ambient} />

      <Suspense fallback={null}>
        <CameraRig />
        <Terrain fogColor={atmos.grassFog} />
        <Grass count={grassCount} fogColor={atmos.grassFog} />
        <Threads count={threadCount} />
        {atmos.birds ? <Birds count={6} /> : null}
        {atmos.smoke ? (
          <Smoke kind="mist" count={10} color={atmos.smoke.color} opacity={atmos.smoke.opacity} />
        ) : null}
        {atmos.clouds ? (
          <Smoke kind="cloud" count={6} color="#5d6f8c" opacity={0.32} />
        ) : null}

        <EffectComposer multisampling={quality === 'low' ? 0 : 4} disableNormalPass>
          <Bloom
            intensity={atmos.night ? 1.1 : 0.85}
            luminanceThreshold={0.55}
            luminanceSmoothing={0.85}
            mipmapBlur
            radius={0.7}
          />
          <Vignette eskil={false} offset={0.25} darkness={0.85} />
        </EffectComposer>
      </Suspense>
    </Canvas>
  )
}
