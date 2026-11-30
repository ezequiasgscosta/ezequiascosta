import { useSyncExternalStore } from 'react'

/** Largura mínima (px) para mostrar o layout "desktop" (o portfólio HTML/CSS/JS). */
export const DESKTOP_MIN_WIDTH = 1024

const query = `(min-width: ${DESKTOP_MIN_WIDTH}px)`

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(query)
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
}

/** true = tela grande, false = tela pequena, null = ainda não sabemos (servidor/hidratação). */
export function useIsDesktop(): boolean | null {
  return useSyncExternalStore<boolean | null>(
    subscribe,
    () => window.matchMedia(query).matches,
    () => null,
  )
}
