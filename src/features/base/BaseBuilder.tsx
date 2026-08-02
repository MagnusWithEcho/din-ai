import { useMemo, useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { DocumentPreview } from '../../components/DocumentPreview'
import { Field } from '../../components/Field'
import { NextStep } from '../../components/NextStep'
import { PageHeader } from '../../components/PageHeader'
import { baseBuilderUi, type BaseBuilderFeedback } from '../../content/builderUi'
import { nextSteps } from '../../content/nextSteps'
import { baseCopy } from '../../content/sv'
import { copyText, downloadText } from '../../lib/files'
import { generateBaseInstruction } from '../../lib/generators'
import { useAppData } from '../../state/AppDataContext'
import type { BasePreferences } from '../../types'
import './base.css'

export function BaseBuilder() {
  const { data, updateBase, resetBase } = useAppData()
  const [currentStep, setCurrentStep] = useState(0)
  const [isEditing, setIsEditing] = useState(false)
  const [resetArmed, setResetArmed] = useState(false)
  const [feedback, setFeedback] = useState<BaseBuilderFeedback>('idle')
  const questionHeadingRef = useRef<HTMLHeadingElement>(null)

  const step = baseCopy.steps[currentStep]
  const documentText = useMemo(() => generateBaseInstruction(data.base), [data.base])
  const value = String(data.base[step.field] ?? '')
  const hasOptions = 'options' in step && Boolean(step.options?.length)
  const completedPercentage = Math.round(((currentStep + 1) / baseCopy.steps.length) * 100)

  const updateStep = (nextValue: string) => {
    updateBase({ [step.field]: nextValue } as Partial<BasePreferences>)
    setFeedback('idle')
  }

  const goToStep = (index: number) => {
    setCurrentStep(index)
    window.requestAnimationFrame(() => questionHeadingRef.current?.focus())
  }

  const handleCopy = async () => {
    const copied = await copyText(documentText)
    setFeedback(copied ? 'copied' : 'copy-error')
  }

  const handleDownload = () => {
    downloadText(baseBuilderUi.document.fileName, documentText)
    setFeedback('downloaded')
  }

  const startEditing = () => {
    if (!data.base.customDocument) updateBase({ customDocument: documentText })
    setIsEditing(true)
    setFeedback('idle')
  }

  const returnToGenerated = () => {
    updateBase({ customDocument: '' })
    setIsEditing(false)
    setFeedback('idle')
  }

  const confirmReset = () => {
    resetBase()
    setCurrentStep(0)
    setIsEditing(false)
    setResetArmed(false)
    setFeedback('reset')
    window.requestAnimationFrame(() => questionHeadingRef.current?.focus())
  }

  return (
    <div className="base-builder">
      <PageHeader
        title={baseBuilderUi.page.heading}
        intro={baseBuilderUi.page.intro}
        actions={(
          <>
            <Button variant="primary" icon="copy" type="button" onClick={handleCopy}>{baseBuilderUi.buttons.copy}</Button>
            <Button icon="download" type="button" onClick={handleDownload}>{baseBuilderUi.buttons.download}</Button>
            <Button icon="edit" type="button" onClick={startEditing} aria-pressed={isEditing}>{baseBuilderUi.buttons.edit}</Button>
            <Button variant="danger" icon="reset" type="button" onClick={() => setResetArmed(true)}>{baseBuilderUi.buttons.reset}</Button>
          </>
        )}
      />

      <div className="base-builder__announcer" role="status" aria-live="polite">
        {baseBuilderUi.feedback[feedback]}
      </div>

      {resetArmed ? (
        <section className="base-reset" role="alert" aria-labelledby="base-reset-title">
          <div>
            <strong id="base-reset-title">{baseBuilderUi.resetConfirmation.title}</strong>
            <p>{baseBuilderUi.resetConfirmation.description}</p>
          </div>
          <div className="base-reset__actions">
            <Button variant="danger" type="button" onClick={confirmReset}>{baseBuilderUi.resetConfirmation.confirm}</Button>
            <Button type="button" onClick={() => setResetArmed(false)} autoFocus>{baseBuilderUi.resetConfirmation.cancel}</Button>
          </div>
        </section>
      ) : null}

      <nav className="base-progress" aria-label={baseBuilderUi.progress.ariaLabel}>
        <div className="base-progress__summary">
          <strong>{baseBuilderUi.progress.summary(currentStep + 1, baseCopy.steps.length)}</strong>
          <span>{baseBuilderUi.progress.completion(completedPercentage)}</span>
        </div>
        <ol>
          {baseCopy.steps.map((item, index) => {
            const isCurrent = index === currentStep
            const isPassed = index < currentStep
            return (
              <li key={item.id} className={isCurrent ? 'base-progress__item base-progress__item--current' : isPassed ? 'base-progress__item base-progress__item--passed' : 'base-progress__item'}>
                <button
                  type="button"
                  onClick={() => goToStep(index)}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={baseBuilderUi.progress.itemAriaLabel(
                    index + 1,
                    baseCopy.steps.length,
                    item.short,
                    isCurrent ? 'current' : isPassed ? 'passed' : 'upcoming',
                  )}
                >
                  <span className="base-progress__number">{isPassed ? baseBuilderUi.progress.passedMarker : index + 1}</span>
                  <span className="base-progress__label">{item.short}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      <div className="base-workspace">
        <section className="base-question" aria-labelledby={`base-question-${step.id}`}>
          <header className="base-question__header">
            <p className="base-question__step">{baseBuilderUi.progress.questionSummary(currentStep + 1, baseCopy.steps.length)}</p>
            <h2 id={`base-question-${step.id}`} ref={questionHeadingRef} tabIndex={-1}>{step.title}</h2>
            <p>{step.help}</p>
          </header>

          <div className="base-question__body">
            {hasOptions && 'options' in step ? (
              <fieldset className="base-options">
                <legend className="visually-hidden">{step.title}</legend>
                {step.options?.map((option) => {
                  const selected = value === option.value
                  return (
                    <label key={option.value} className={selected ? 'base-option base-option--selected' : 'base-option'}>
                      <input
                        type="radio"
                        name={`base-${step.id}`}
                        value={option.value}
                        checked={selected}
                        onChange={() => updateStep(option.value)}
                      />
                      <span className="base-option__control" aria-hidden="true" />
                      <span className="base-option__copy">
                        <strong>{option.label}</strong>
                        <small>{option.description}</small>
                      </span>
                    </label>
                  )
                })}
              </fieldset>
            ) : (
              <Field
                label={baseBuilderUi.freeText.label}
                hint={baseBuilderUi.freeText.hint}
                placeholder={'placeholder' in step ? step.placeholder : undefined}
                value={value}
                onChange={(event) => updateStep(event.target.value)}
                rows={7}
              />
            )}
          </div>

          <footer className="base-question__footer">
            <Button
              type="button"
              variant="secondary"
              onClick={() => goToStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
            >
              {baseBuilderUi.buttons.previous}
            </Button>
            <p>{baseBuilderUi.footer.autosaveHelp}</p>
            <Button
              type="button"
              variant="primary"
              icon={currentStep === baseCopy.steps.length - 1 ? 'check' : 'arrow'}
              onClick={() => {
                if (currentStep < baseCopy.steps.length - 1) goToStep(currentStep + 1)
                else setFeedback('complete')
              }}
            >
              {currentStep === baseCopy.steps.length - 1 ? baseBuilderUi.buttons.complete : baseBuilderUi.buttons.next}
            </Button>
          </footer>
        </section>

        <DocumentPreview
          title={isEditing ? baseBuilderUi.document.editTitle : baseBuilderUi.document.previewTitle}
          badge={isEditing ? baseBuilderUi.document.editingBadge : data.base.customDocument ? baseBuilderUi.document.customBadge : baseBuilderUi.document.liveBadge}
        >
          {isEditing ? (
            <div className="base-document-editor">
              <label htmlFor="base-custom-document">{baseBuilderUi.document.editorLabel}</label>
              <textarea
                id="base-custom-document"
                value={data.base.customDocument}
                onChange={(event) => updateBase({ customDocument: event.target.value })}
                spellCheck
                aria-describedby="base-custom-document-help"
              />
              <div className="base-document-editor__footer" id="base-custom-document-help">
                <span>{baseBuilderUi.document.editorHelp}</span>
                <Button variant="quiet" type="button" onClick={returnToGenerated}>{baseBuilderUi.document.useGeneratedAgain}</Button>
              </div>
            </div>
          ) : (
            <pre tabIndex={0}>{documentText}</pre>
          )}
        </DocumentPreview>
      </div>
      {feedback === 'complete' ? <NextStep {...nextSteps.base} /> : null}
    </div>
  )
}
