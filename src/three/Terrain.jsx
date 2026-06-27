import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// The ground beneath the foliage. Uses the exact same world-space height field
// as the grass so blades sit flush on it, and fades into atmospheric fog at the
// horizon. The forward motion is carried entirely by the streaming grass, so the
// ground itself is static (which keeps the blades planted, never floating).
export default function Terrain({ fogColor = '#0a1f17' }) {
  const matRef = useRef()
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(260, 260, 140, 140)
    g.rotateX(-Math.PI / 2)
    return g
  }, [])

  const uniforms = useMemo(
    () => ({
      uColorLow: { value: new THREE.Color('#06160d') },
      uColorHigh: { value: new THREE.Color('#0f3a1d') },
      uFogColor: { value: new THREE.Color(fogColor) },
      uFogNear: { value: 16 },
      uFogFar: { value: 110 },
    }),
    [fogColor]
  )

  useFrame(() => {
    uniforms.uFogColor.value.set(fogColor)
  })

  return (
    <mesh geometry={geometry} position={[0, -1.6, -40]}>
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          varying float vH;
          varying float vFogDepth;
          float groundH(vec2 p){
            return sin(p.x * 0.06) * 0.5
                 + cos(p.y * 0.05) * 0.45
                 + sin((p.x + p.y) * 0.02) * 0.8;
          }
          void main(){
            // world x/z (mesh sits at z = -40); height matches the grass exactly
            vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;
            float h = groundH(vec2(wp.x, wp.z));
            wp.y += h;
            vH = h;
            vec4 mv = viewMatrix * vec4(wp, 1.0);
            vFogDepth = -mv.z;
            gl_Position = projectionMatrix * mv;
          }
        `}
        fragmentShader={/* glsl */ `
          uniform vec3 uColorLow;
          uniform vec3 uColorHigh;
          uniform vec3 uFogColor;
          uniform float uFogNear;
          uniform float uFogFar;
          varying float vH;
          varying float vFogDepth;
          void main(){
            vec3 col = mix(uColorLow, uColorHigh, smoothstep(-1.0, 1.2, vH));
            float fog = smoothstep(uFogNear, uFogFar, vFogDepth);
            col = mix(col, uFogColor, fog);
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  )
}
