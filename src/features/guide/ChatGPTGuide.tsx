import { useState } from 'react'
import { Icon } from '../../components/Icon'
import { Notice } from '../../components/Notice'
import { PageHeader } from '../../components/PageHeader'
import { chatgptGuide } from '../../content/chatgptGuide'
import './guide.css'

export function ChatGPTGuide() {
  const [openSection, setOpenSection] = useState(chatgptGuide.sections[0].id)

  return (
    <div className="guide-page">
      <PageHeader title={chatgptGuide.page.heading} intro={chatgptGuide.page.intro} />
      <Notice>{chatgptGuide.disclaimer} {chatgptGuide.page.configNote}</Notice>

      <div className="guide-layout">
        <nav className="guide-index" aria-label={chatgptGuide.page.navigationLabel}>
          <h2>{chatgptGuide.page.navigationHeading}</h2>
          {chatgptGuide.sections.map((section, index) => (
            <button key={section.id} type="button" className={openSection === section.id ? 'is-active' : ''} onClick={() => setOpenSection(section.id)}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              {section.title}
              <Icon name="chevron" width={18} height={18} />
            </button>
          ))}
        </nav>

        <section className="guide-sheet">
          {chatgptGuide.sections.map((section) => openSection === section.id ? (
            <div key={section.id}>
              <div className="guide-sheet__topline"><span>{chatgptGuide.updated}</span><span>{chatgptGuide.page.stepLabel}</span></div>
              <h2>{section.title}</h2>
              <ol>
                {section.steps.map((step, index) => <li key={step}><span>{index + 1}</span><p>{step}</p></li>)}
              </ol>
              <figure className="screenshot-placeholder">
                <div aria-hidden="true"><span /><span /><span /></div>
                <figcaption>{chatgptGuide.page.screenshotPlaceholder}</figcaption>
              </figure>
            </div>
          ) : null)}
        </section>
      </div>

      <section className="plan-guide">
        <header>
          <h2>{chatgptGuide.page.plansHeading}</h2>
          <p>{chatgptGuide.principle}</p>
        </header>
        <div className="plan-rows">
          {chatgptGuide.plans.map((plan) => (
            <article key={plan.name} className="plan-row">
              <strong>{plan.name}</strong>
              <p>{plan.text}</p>
            </article>
          ))}
        </div>
        <div className="guide-facts">
          {[chatgptGuide.work, chatgptGuide.sites].map((fact) => (
            <article key={fact.title}>
              <h3>{fact.title}</h3>
              <p>{fact.text}</p>
            </article>
          ))}
        </div>
        <div className="guide-sources">
          <h3>{chatgptGuide.page.sourcesHeading}</h3>
          <ul>
            {chatgptGuide.sources.map((source) => (
              <li key={source.href}>
                <a href={source.href} target="_blank" rel="noreferrer">{source.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
