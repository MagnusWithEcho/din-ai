import type { ReactNode } from 'react'

export function DocumentPreview({ title, children, badge }: { title: string; children: ReactNode; badge?: string }) {
  return (
    <section className="document-preview" aria-label={title}>
      <header className="document-preview__header">
        <h2>{title}</h2>
        {badge ? <span className="document-preview__badge">{badge}</span> : null}
      </header>
      <div className="document-preview__paper">{children}</div>
    </section>
  )
}
