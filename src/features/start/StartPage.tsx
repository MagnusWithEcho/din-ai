import { appCopy } from '../../content/sv'
import { useAppData } from '../../state/AppDataContext'
import type { RouteId } from '../../types'
import { Icon } from '../../components/Icon'

export function StartPage({ navigate }: { navigate: (route: RouteId) => void }) {
  const { setOnboardingPath } = useAppData()

  const choose = (path: 'new' | 'experienced') => {
    setOnboardingPath(path)
    navigate(path === 'new' ? 'grundlage' : 'skills')
  }

  return (
    <div className="start-page">
      <section className="hero-grid">
        <div className="hero-grid__copy">
          <h1>{appCopy.landing.heading}</h1>
          <p>{appCopy.landing.supporting}</p>
        </div>
        <div className="drafting-mark" aria-hidden="true"><span /><span /></div>
      </section>
      <section className="pathways" aria-label={appCopy.landing.pathwayLabel}>
        <button className="pathway pathway--blue" type="button" onClick={() => choose('new')}>
          <span className="pathway__number">01</span>
          <span className="pathway__copy"><strong>{appCopy.landing.newTitle}</strong><small>{appCopy.landing.newText}</small></span>
          <Icon name="arrow" width={58} height={58} />
        </button>
        <button className="pathway pathway--yellow" type="button" onClick={() => choose('experienced')}>
          <span className="pathway__number">02</span>
          <span className="pathway__copy"><strong>{appCopy.landing.experiencedTitle}</strong><small>{appCopy.landing.experiencedText}</small></span>
          <Icon name="arrow" width={58} height={58} />
        </button>
      </section>
      <p className="local-storage-note"><Icon name="lock" width={16} height={16} />{appCopy.landing.storageNotice}</p>
      <blockquote className="principle"><span aria-hidden="true" className="principle__target" />{appCopy.landing.principle}</blockquote>
      <section className="process-rail">
        <header><h2>{appCopy.landing.processHeading}</h2><button type="button" onClick={() => navigate('grundlage')}>{appCopy.landing.processAction} <Icon name="arrow" width={22} height={22} /></button></header>
        <ol>
          {appCopy.landing.process.map((step) => (
            <li key={step.number}><span>{step.number}</span><strong>{step.title}</strong><small>{step.description}</small></li>
          ))}
        </ol>
      </section>
    </div>
  )
}
