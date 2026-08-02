import { lazy, Suspense, useEffect } from 'react'
import { AppShell } from './components/AppShell'
import { appCopy } from './content/sv'
import { StartPage } from './features/start/StartPage'
import { useRoute } from './hooks/useRoute'
import type { RouteId } from './types'

const BaseBuilder = lazy(() => import('./features/base/BaseBuilder').then((module) => ({ default: module.BaseBuilder })))
const ProfileBuilder = lazy(() => import('./features/profile/ProfileBuilder').then((module) => ({ default: module.ProfileBuilder })))
const SkillForge = lazy(() => import('./features/skills/SkillForge').then((module) => ({ default: module.SkillForge })))
const TestChamber = lazy(() => import('./features/test/TestChamber').then((module) => ({ default: module.TestChamber })))
const ContinuityBuilder = lazy(() => import('./features/continuity/ContinuityBuilder').then((module) => ({ default: module.ContinuityBuilder })))
const ChatGPTGuide = lazy(() => import('./features/guide/ChatGPTGuide').then((module) => ({ default: module.ChatGPTGuide })))
const SystemOverview = lazy(() => import('./features/system/SystemOverview').then((module) => ({ default: module.SystemOverview })))

function RouteView({ route, navigate }: { route: RouteId; navigate: (route: RouteId) => void }) {
  switch (route) {
    case 'grundlage': return <BaseBuilder />
    case 'kunskap': return <ProfileBuilder />
    case 'skills': return <SkillForge />
    case 'testkammaren': return <TestChamber />
    case 'kontinuitet': return <ContinuityBuilder />
    case 'chatgpt': return <ChatGPTGuide />
    case 'system': return <SystemOverview />
    default: return <StartPage navigate={navigate} />
  }
}

export default function App() {
  const { route, navigate } = useRoute()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }, [route])

  return (
    <AppShell route={route} navigate={navigate}>
      <Suspense fallback={<div className="loading-sheet" role="status">{appCopy.loading}</div>}>
        <RouteView route={route} navigate={navigate} />
      </Suspense>
    </AppShell>
  )
}
