import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { scrollState, pointer } from '../lib/scroll.js'

// Sharp white vertical light threads floating in the air. Each is a tall, very
// thin additive strip that sways gently and bends in response to the cursor —
// the closer the pointer, the more the thread leans and brightens. They ride the
// same forward-travel treadmill as the landscape so they drift past you on scroll.

const FIELD_W = 26
const FIELD_D = 90

export default function Threads({ count = 150 }) {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.04, 1, 1, 8)
    g.translate(0, 0.5, 0)
    return g
  }, [])

  const { offsets, params } = useMemo(() => {
    const offsets = new Float32Array(count * 3)
    const params = new Float32Array(count * 4) // height, phase, sway, bright
    for (let i = 0; i < count; i++) {
      offsets[i * 3] = (Math.random() * 2 - 1) * FIELD_W
      offsets[i * 3 + 1] = -1.2 + Math.random() * 2.4 // float around eye level
      offsets[i * 3 + 2] = -Math.random() * FIELD_D
      params[i * 4] = 2.5 + Math.random() * 4.5 // height
      params[i * 4 + 1] = Math.random() * Math.PI * 2
      params[i * 4 + 2] = 0.5 + Math.random() * 0.8
      params[i * 4 + 3] = 0.6 + Math.random() * 0.4
    }
    return { offsets, params }
  }, [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTravel: { value: 0 },
      uFieldD: { value: FIELD_D },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uColor: { value: new THREE.Color('#ffffff') },
      uColorCool: { value: new THREE.Color('#cfe6ff') },
    }),
    []
  )

  useFrame((state, delta) => {
    const u = uniforms
    u.uTime.value += delta
    u.uTravel.value += delta * (2.2 + scrollState.progress * 8)
    u.uPointer.value.set(pointer.x, pointer.y)
  })

  return (
    <instancedMesh args={[geometry, undefined, count]} frustumCulled={false}>
      <instancedBufferAttribute attach="geometry-attributes-iOffset" args={[offsets, 3]} />
      <instancedBufferAttribute attach="geometry-attributes-iParams" args={[params, 4]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          uniform float uTime;
          uniform float uTravel;
          uniform float uFieldD;
          uniform vec2 uPointer;
          attribute vec3 iOffset;
          attribute vec4 iParams;
          varying float vH;
          varying float vBright;
          varying float vCool;

          void main(){
            float height = iParams.x;
            float phase = iParams.y;
            float swayAmt = iParams.z;
            vBright = iParams.w;

            float h = position.y;
            vH = h;

            float z = mod(iOffset.z + uTravel, uFieldD) - uFieldD;
            vec3 base = vec3(iOffset.x, iOffset.y, z);

            // gentle idle sway
            float sway = sin(uTime * 0.9 + phase + base.x * 0.2) * swayAmt * 0.18 * h * h;

            // cursor interaction: lean toward the pointer's horizontal position,
            // strongest for threads near screen centre, and only near the tip.
            float lean = uPointer.x * 1.2 * h * h;
            float screenInfluence = 1.0 - clamp(abs(base.x) / 16.0, 0.0, 1.0);
            lean *= screenInfluence;
            vCool = clamp(abs(uPointer.x) * screenInfluence, 0.0, 1.0);

            vec3 local = position;
            local.y *= height;
            local.x += sway + lean;
            local.z += uPointer.y * 0.4 * h * h * screenInfluence;

            vec3 worldPos = base + local;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
          }
        `}
        fragmentShader={/* glsl */ `
          uniform vec3 uColor;
          uniform vec3 uColorCool;
          varying float vH;
          varying float vBright;
          varying float vCool;
          void main(){
            // fade out at both ends so threads look weightless / floating
            float ends = smoothstep(0.0, 0.12, vH) * smoothstep(1.0, 0.75, vH);
            vec3 col = mix(uColor, uColorCool, vCool * 0.6);
            float alpha = ends * vBright * (0.55 + vCool * 0.45);
            gl_FragColor = vec4(col, alpha);
          }
        `}
      />
    </instancedMesh>
  )
}
