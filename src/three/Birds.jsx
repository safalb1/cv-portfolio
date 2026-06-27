import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// A few distant birds drifting across the daytime sky, wings gently flapping.
// Each bird is a small dark V silhouette that loops across the horizon.
function makeWing() {
  // a thin elongated triangle wing
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.lineTo(1, 0.12)
  shape.lineTo(1, -0.04)
  shape.lineTo(0, 0)
  return new THREE.ShapeGeometry(shape)
}

function Bird({ data, wingGeo, mat }) {
  const group = useRef()
  const leftWing = useRef()
  const rightWing = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const g = group.current
    if (!g) return
    // fly across +x, wrap around
    const span = 90
    let x = data.x0 + ((t * data.speed) % span)
    if (x > span / 2) x -= span
    g.position.set(x, data.y + Math.sin(t * 0.6 + data.phase) * 0.6, data.z)
    const flap = Math.sin(t * data.flap + data.phase) * 0.6 + 0.2
    if (leftWing.current) leftWing.current.rotation.z = flap
    if (rightWing.current) rightWing.current.rotation.z = -flap
  })

  return (
    <group ref={group} scale={data.scale}>
      <mesh ref={leftWing} geometry={wingGeo} material={mat} rotation={[0, 0, 0.3]} />
      <mesh
        ref={rightWing}
        geometry={wingGeo}
        material={mat}
        rotation={[0, 0, -0.3]}
        scale={[-1, 1, 1]}
      />
    </group>
  )
}

export default function Birds({ count = 6 }) {
  const wingGeo = useMemo(() => makeWing(), [])
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#0e140c', side: THREE.DoubleSide }),
    []
  )
  const birds = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x0: (Math.random() * 2 - 1) * 45,
        y: 9 + Math.random() * 8,
        z: -30 - Math.random() * 45,
        scale: 0.7 + Math.random() * 0.8,
        speed: 1.4 + Math.random() * 1.4,
        flap: 5 + Math.random() * 4,
        phase: Math.random() * Math.PI * 2,
      })),
    [count]
  )

  return (
    <group>
      {birds.map((data, i) => (
        <Bird key={i} data={data} wingGeo={wingGeo} mat={mat} />
      ))}
    </group>
  )
}
