// Shared, non-React state read by the Three.js render loop every frame.
// Keeping it out of React avoids re-rendering on scroll / pointer move.
export const sceneState = {
  mouse: { x: 0, y: 0 },
  theme: document.documentElement.dataset.theme || 'dark',
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  intro: 0, // tweened 0 → 1 when the preloader finishes
  burst: 0, // spin impulse when the 3D core is clicked
}
