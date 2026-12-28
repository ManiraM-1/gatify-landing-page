export type SceneName = 'gate' | 'gate-open' | 'court' | 'notice'

const WIDTHS = [1000, 1340, 1640, 2008]

export const sceneSource = (name: SceneName) => ({
  src: `/mobile/${name}-1340.webp`,
  srcSet: WIDTHS.map((width) => `/mobile/${name}-${width}.webp ${width}w`).join(', '),
  sizes: '(min-aspect-ratio: 9/10) 62vw, max(100vw, 75vh)',
  width: 2008,
  height: 2676,
})
