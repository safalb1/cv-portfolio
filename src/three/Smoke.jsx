import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Soft, drifting smoke made of overlapping noise billboards — used as low ground
// mist (denser through the midground) and as faint, slow clouds high in the sky.
// Each puff is a plane with a procedural fbm-smoke shader, so there are no hard
// edges: it dissolves the sharp fog line into floating haze.

const smokeVert = /* glsl */ `
  varying vec2 vUv;
  void main(){
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const smokeFrag = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uSeed;
  uniform float uSpeed;
  uniform float uOpacity;
  uniform vec3 uColor;

  vec2 hash(vec2 p){
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(dot(hash(i+vec2(0,0)), f-vec2(0,0)),
                   dot(hash(i+vec2(1,0)), f-vec2(1,0)), u.x),
               mix(dot(hash(i+vec2(0,1)), f-vec2(0,1)),
                   dot(hash(i+vec2(1,1)), f-vec2(1,1)), u.x), u.y);
  }
  float fbm(vec2 p){
    float t = 0.0, a = 0.5;
    for(int i=0;i<5;i++){ t += a*noise(p); p*=2.0; a*=0.5; }
    return t;
  }

  void main(){
    vec2 uv = vUv;
    vec2 p = uv * 3.0 + vec2(uTime * uSpeed + uSeed, uSeed * 0.7 - uTime * uSpeed * 0.3);
    float n = fbm(p) * 0.5 + 0.5;
    float radial = smoothstep(0.5, 0.02, distance(uv, vec2(0.5)));
    float a = radial * smoothstep(0.25, 0.85, n) * uOpacity;
    gl_FragColor = vec4(uColor, a);
  }
`

export default function Smoke({
  kind = 'mist',
  count = 9,
  color = '#9fb0c8',
  opacity = 0.5,
}) {
  const ref = useRef()
  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1), [])

  const puffs = useMemo(() => {
    const arr = []
    for (let i = 0; i < count; i++) {
      if (kind === 'cloud') {
        arr.push({
          pos: [(Math.random() * 2 - 1) * 90, 20 + Math.random() * 16, -70 - Math.random() * 40],
          scale: [40 + Math.random() * 50, 14 + Math.random() * 12],
          seed: Math.random() * 100,
          speed: 0.01 + Math.random() * 0.015,
          drift: 0.15 + Math.random() * 0.2,
          opacity: opacity * (0.5 + Math.random() * 0.5),
        })
      } else {
        // ground mist — concentrated through the midground
        const z = -4 - Math.random() * 30
        const mid = 1 - Math.min(Math.abs(z + 16) / 16, 1) // peak density ~z=-16
        arr.push({
          pos: [(Math.random() * 2 - 1) * 40, -0.4 + Math.random() * 2.2, z],
          scale: [22 + Math.random() * 26, 10 + Math.random() * 12],
          seed: Math.random() * 100,
          speed: 0.03 + Math.random() * 0.04,
          drift: 0.4 + Math.random() * 0.6,
          opacity: opacity * (0.4 + mid * 0.7),
        })
      }
    }
    return arr
  }, [kind, count, opacity])

  const materials = useMemo(
    () =>
      puffs.map(
        (pf) =>
          new THREE.ShaderMaterial({
            vertexShader: smokeVert,
            fragmentShader: smokeFrag,
            transparent: true,
            depthWrite: false,
            uniforms: {
              uTime: { value: Math.random() * 100 },
              uSeed: { value: pf.seed },
              uSpeed: { value: pf.speed },
              uOpacity: { value: pf.opacity },
              uColor: { value: new THREE.Color(color) },
            },
          })
      ),
    [puffs, color]
  )

  useFrame((_, delta) => {
    const grp = ref.current
    if (!grp) return
    grp.children.forEach((mesh, i) => {
      const pf = puffs[i]
      mesh.material.uniforms.uTime.value += delta
      mesh.material.uniforms.uColor.value.set(color)
      // slow horizontal float, wrapping across the field
      mesh.position.x += delta * pf.drift
      if (mesh.position.x > 50) mesh.position.x = -50
    })
  })

  return (
    <group ref={ref}>
      {puffs.map((pf, i) => (
        <mesh
          key={i}
          geometry={geometry}
          material={materials[i]}
          position={pf.pos}
          scale={[pf.scale[0], pf.scale[1], 1]}
        />
      ))}
    </group>
  )
}
