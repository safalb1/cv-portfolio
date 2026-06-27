// A tiny shared scroll state, updated by Lenis and read inside the R3F render
// loop. Kept outside React so the 3D scene never triggers re-renders.
export const scrollState = {
  progress: 0, // 0..1 across the whole page
  velocity: 0, // signed scroll velocity (smoothed)
  y: 0, // raw scroll offset in px
}

// Smooth pointer for subtle parallax. Range roughly -1..1 on each axis.
export const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1
    },
    { passive: true }
  )
}
