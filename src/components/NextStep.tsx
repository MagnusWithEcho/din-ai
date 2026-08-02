import { useId } from 'react'
import type { RouteId } from '../types'
import { Icon } from './Icon'
import './next-step.css'

interface NextStepProps {
  title: string
  description: string
  action: string
  to: RouteId
}

export function NextStep({ title, description, action, to }: NextStepProps) {
  const titleId = useId()

  return (
    <aside className="next-step" aria-labelledby={titleId}>
      <div>
        <h2 id={titleId}>{title}</h2>
        <p>{description}</p>
      </div>
      <a className="button button--secondary next-step__link" href={`#${to}`}>
        <span>{action}</span>
        <Icon name="arrow" width={20} height={20} />
      </a>
    </aside>
  )
}
