import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { scrollState } from '../lib/scroll.js'

// A field of real-looking grass rendered as one InstancedMesh. Each blade is a
// thin tapered strip that narrows to a sharp point, randomly oriented, sitting
// on the terrain via a shared height function, swaying in the wind. The whole
// field rides a forward-travel treadmill (uTravel) computed in the vertex shader
// — including the near foreground — so scrolling flies you through it.

const FIELD_W = 60 // half-width of the field (x)
const FIELD_D = 120 // depth of the field along z
const NEAR = 18 // how far the field reaches toward / behind the camera
const GROUND_Y = -1.6 // matches the terrain mesh height

export default function Grass({ count = 14000, fogColor = '#0a1f17' }) {
  const matRef = useRef()

  const geometry = useMemo(() => {
    // A blade with several height segments so it can bend and taper smoothly.
    const g = new THREE.PlaneGeometry(0.09, 1, 1, 6)
    g.translate(0, 0.5, 0) // pivot at the base
    return g
  }, [])

  const { offsets, params, yaws } = useMemo(() => {
    const offsets = new Float32Array(count * 3)
    const params = new Float32Array(count * 4) // height, phase, bend, colorVar
    const yaws = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      offsets[i * 3] = (Math.random() * 2 - 1) * FIELD_W
      offsets[i * 3 + 1] = 0 // base height resolved in shader from terrain
      offsets[i * 3 + 2] = -Math.random() * FIELD_D
      params[i * 4] = 0.55 + Math.random() * 1.25 // height
      params[i * 4 + 1] = Math.random() * Math.PI * 2 // phase
      params[i * 4 + 2] = 0.5 + Math.random() * 0.7 // bend strength
      params[i * 4 + 3] = Math.random() // color variation
      yaws[i] = Math.random() * Math.PI // random facing
    }
    return { offsets, params, yaws }
  }, [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTravel: { value: 0 },
      uFieldD: { value: FIELD_D },
      uNear: { value: NEAR },
      uGround: { value: GROUND_Y },
      uWind: { value: 0.32 },
      uColorBase: { value: new THREE.Color('#0a3318') },
      uColorMid: { value: new THREE.Color('#2f8f3a') },
      uColorTip: { value: new THREE.Color('#7fe06a') },
      uColorDry: { value: new THREE.Color('#b6c64f') },
      uFogColor: { value: new THREE.Color(fogColor) },
      uFogNear: { value: 12 },
      uFogFar: { value: 95 },
    }),
    [fogColor]
  )

  useFrame((state, delta) => {
    const u = uniforms
    u.uTime.value += delta
    u.uTravel.value += delta * (2.2 + scrollState.progress * 8)
    u.uWind.value = 0.3 + Math.min(Math.abs(scrollState.velocity) * 0.02, 0.4)
    u.uFogColor.value.set(fogColor)
  })

  return (
    <instancedMesh args={[geometry, undefined, count]} frustumCulled={false}>
      <instancedBufferAttribute attach="geometry-attributes-iOffset" args={[offsets, 3]} />
      <instancedBufferAttribute attach="geometry-attributes-iParams" args={[params, 4]} />
      <instancedBufferAttribute attach="geometry-attributes-iYaw" args={[yaws, 1]} />
      <shaderMaterial
        ref={matRef}
        side={THREE.DoubleSide}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          uniform float uTime;
          uniform float uTravel;
          uniform float uFieldD;
          uniform float uNear;
          uniform float uGround;
          uniform float uWind;
          attribute vec3 iOffset;
          attribute vec4 iParams;
          attribute float iYaw;
          varying float vHeight;
          varying float vColorVar;
          varying float vFogDepth;
          varying float vAo;

          // Shared ground height — terrain uses the identical formula so blades
          // sit exactly on the surface.
          float groundH(vec2 p){
            return sin(p.x * 0.06) * 0.5
                 + cos(p.y * 0.05) * 0.45
                 + sin((p.x + p.y) * 0.02) * 0.8;
          }

          void main(){
            float height = iParams.x;
            float phase = iParams.y;
            float bend = iParams.z;
            vColorVar = iParams.w;

            float h = position.y;      // 0 at base, 1 at tip
            vHeight = h;
            vAo = h;

            // Treadmill: wrap z and shift toward the camera so the foreground is
            // populated too (range = [uNear - FIELD_D, uNear]).
            float z = mod(iOffset.z + uTravel, uFieldD) - uFieldD + uNear;
            float gy = uGround + groundH(vec2(iOffset.x, z)) - 0.08;
            vec3 base = vec3(iOffset.x, gy, z);

            // Build the blade locally: taper to a sharp point at the tip.
            vec3 local = position;
            local.y *= height;
            local.x *= (1.0 - pow(h, 0.7)); // pointy tip

            // Random yaw so blades face many directions (not flat cards).
            float c = cos(iYaw), s = sin(iYaw);
            local = vec3(local.x * c - local.z * s, local.y, local.x * s + local.z * c);

            // Wind sway, stronger toward the tip.
            float sway = sin(uTime * 1.6 + phase + base.x * 0.25 + base.z * 0.15);
            float gust = sin(uTime * 0.5 + base.x * 0.05) * 0.5;
            float bendAmt = (sway + gust) * uWind * bend * h * h;
            local.x += bendAmt;
            local.z += bendAmt * 0.4;

            vec3 worldPos = base + local;
            vec4 mv = modelViewMatrix * vec4(worldPos, 1.0);
            vFogDepth = -mv.z;
            gl_Position = projectionMatrix * mv;
          }
        `}
        fragmentShader={/* glsl */ `
          uniform vec3 uColorBase;
          uniform vec3 uColorMid;
          uniform vec3 uColorTip;
          uniform vec3 uColorDry;
          uniform vec3 uFogColor;
          uniform float uFogNear;
          uniform float uFogFar;
          varying float vHeight;
          varying float vColorVar;
          varying float vFogDepth;
          varying float vAo;

          void main(){
            // base -> mid -> tip gradient, some blades drier (yellow-green)
            vec3 col = mix(uColorBase, uColorMid, smoothstep(0.0, 0.55, vHeight));
            col = mix(col, uColorTip, smoothstep(0.5, 1.0, vHeight));
            col = mix(col, uColorDry, smoothstep(0.65, 1.0, vColorVar) * 0.45);
            col *= 0.5 + 0.5 * vAo; // ambient occlusion toward the base

            float fog = smoothstep(uFogNear, uFogFar, vFogDepth);
            col = mix(col, uFogColor, fog);
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </instancedMesh>
  )
}
