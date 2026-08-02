import type { ReactNode } from 'react'
import { Icon } from './Icon'

export function Notice({ tone = 'info', title, children }: { tone?: 'info' | 'warning'; title?: string; children: ReactNode }) {
  return (
    <aside className={`notice notice--${tone}`}>
      <Icon name={tone === 'warning' ? 'warning' : 'lock'} width={23} height={23} />
      <div>{title ? <strong>{title}</strong> : null}<p>{children}</p></div>
    </aside>
  )
}
