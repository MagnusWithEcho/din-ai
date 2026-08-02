import { useEffect, useState } from 'react'
import type { RouteId } from '../types'

const validRoutes = new Set<RouteId>(['start', 'grundlage', 'kunskap', 'skills', 'testkammaren', 'kontinuitet', 'chatgpt', 'system'])

function routeFromHash(): RouteId {
  const value = window.location.hash.replace(/^#\/?/, '') as RouteId
  return validRoutes.has(value) ? value : 'start'
}

export function useRoute() {
  const [route, setRoute] = useState<RouteId>(routeFromHash)

  useEffect(() => {
    const onHashChange = () => setRoute(routeFromHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = (next: RouteId) => {
    if (route === next) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    window.location.hash = next
  }

  return { route, navigate }
}
