import { useEffect, useState, type ReactNode } from 'react'
import { appCopy } from '../content/sv'
import { useAppData } from '../state/AppDataContext'
import type { RouteId } from '../types'
import { Icon, type IconName } from './Icon'
import { StorageRecoveryBanner } from './StorageRecoveryBanner'

const navIcons: Record<RouteId, IconName> = {
  start: 'home',
  grundlage: 'document',
  kunskap: 'book',
  skills: 'blocks',
  testkammaren: 'flask',
  kontinuitet: 'continuity',
  chatgpt: 'external',
  system: 'settings',
}

export function AppShell({ route, navigate, children }: { route: RouteId; navigate: (route: RouteId) => void; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { saveState } = useAppData()

  useEffect(() => setMenuOpen(false), [route])

  const navigateTo = (next: RouteId) => {
    navigate(next)
    setMenuOpen(false)
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">{appCopy.shell.skipToContent}</a>
      <header className="mobile-header">
        <button className="mobile-brand" type="button" onClick={() => navigateTo('start')}>{appCopy.shell.mobileProductName}</button>
        <button className="mobile-menu" type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-controls="global-nav">
          <Icon name={menuOpen ? 'close' : 'menu'} width={22} height={22} />
          <span>{menuOpen ? appCopy.shell.closeMenu : appCopy.shell.menu}</span>
        </button>
      </header>
      {menuOpen ? <button className="nav-backdrop" aria-label={appCopy.shell.closeMenu} onClick={() => setMenuOpen(false)} /> : null}
      <aside className={`sidebar ${menuOpen ? 'sidebar--open' : ''}`} id="global-nav">
        <button className="brand" type="button" onClick={() => navigateTo('start')} aria-label={appCopy.shell.goHome}>
          <span>{appCopy.brand}</span>
          <small>— {appCopy.product}</small>
        </button>
        <nav aria-label={appCopy.shell.navigationLabel}>
          {appCopy.nav.map((item) => (
            <button key={item.id} type="button" className={route === item.id ? 'nav-item nav-item--active' : 'nav-item'} onClick={() => navigateTo(item.id)} aria-current={route === item.id ? 'page' : undefined}>
              <Icon name={navIcons[item.id]} width={23} height={23} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className={`save-rail save-rail--${saveState}`} role="status" aria-live="polite">
          <span className="save-rail__dot" />
          <div>
            <strong>{saveState === 'sparad' ? appCopy.saved : saveState === 'sparar' ? appCopy.saving : appCopy.saveError}</strong>
            <small>{appCopy.localNote}</small>
          </div>
        </div>
      </aside>
      <main id="main-content" className={`main-content route-${route}`} tabIndex={-1}>
        <StorageRecoveryBanner />
        {children}
      </main>
    </div>
  )
}
