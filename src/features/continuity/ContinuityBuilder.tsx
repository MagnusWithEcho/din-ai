import { useMemo, useState } from 'react'
import { Button } from '../../components/Button'
import { DocumentPreview } from '../../components/DocumentPreview'
import { Field } from '../../components/Field'
import { Notice } from '../../components/Notice'
import { NextStep } from '../../components/NextStep'
import { PageHeader } from '../../components/PageHeader'
import { nextSteps } from '../../content/nextSteps'
import { continuityFields } from '../../content/sv'
import { continuityUi } from '../../content/systemUi'
import { buildContinuityZip } from '../../lib/continuityZip'
import { copyText, downloadBlob, downloadText } from '../../lib/files'
import { generateCurrentStatus, generateTransfer } from '../../lib/generators'
import { useAppData } from '../../state/AppDataContext'
import type { ContinuityPackage } from '../../types'
import './continuity.css'

type TextFieldKey = Exclude<keyof ContinuityPackage, 'version' | 'updatedAt'>
type FeedbackTone = 'status' | 'error'

export function ContinuityBuilder() {
  const { data, updateContinuity, createContinuityVersion, useContinuitySnapshotAsNew } = useAppData()
  const [activeDocument, setActiveDocument] = useState<'transfer' | 'status'>('transfer')
  const [activeSnapshotId, setActiveSnapshotId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ message: string; tone: FeedbackTone }>({ message: '', tone: 'status' })
  const [isCreatingZip, setIsCreatingZip] = useState(false)
  const activeSnapshot = data.continuityHistory.find((snapshot) => snapshot.id === activeSnapshotId) ?? null
  const previewContinuity = activeSnapshot?.continuity ?? data.continuity
  const transfer = useMemo(() => generateTransfer(previewContinuity), [previewContinuity])
  const status = useMemo(() => generateCurrentStatus(previewContinuity), [previewContinuity])
  const filled = continuityFields.filter(([key]) => Boolean(data.continuity[key].trim())).length

  const copy = async (content: string) => {
    const ok = await copyText(content)
    setFeedback({
      message: ok ? continuityUi.feedback.copySuccess : continuityUi.feedback.copyFailure,
      tone: ok ? 'status' : 'error',
    })
  }

  const downloadBoth = async () => {
    if (isCreatingZip) return
    setIsCreatingZip(true)
    setFeedback({ message: continuityUi.feedback.creatingZip, tone: 'status' })

    try {
      const archive = await buildContinuityZip({
        transfer: { filename: continuityUi.documents.transferFilename, content: transfer },
        status: { filename: continuityUi.documents.statusFilename, content: status },
      })
      downloadBlob(continuityUi.documents.zipFilename, new Blob([archive], { type: 'application/zip' }))
      setFeedback({ message: continuityUi.feedback.zipDownloaded, tone: 'status' })
    } catch {
      setFeedback({ message: continuityUi.feedback.zipFailure, tone: 'error' })
    } finally {
      setIsCreatingZip(false)
    }
  }

  const createVersion = () => {
    createContinuityVersion()
    setActiveSnapshotId(null)
    setFeedback({ message: continuityUi.feedback.versionCreated, tone: 'status' })
  }

  const copySnapshot = (snapshotId: string) => {
    const snapshot = data.continuityHistory.find((item) => item.id === snapshotId)
    if (snapshot) void copy(generateTransfer(snapshot.continuity))
  }

  const downloadSnapshot = (snapshotId: string) => {
    const snapshot = data.continuityHistory.find((item) => item.id === snapshotId)
    if (!snapshot) return
    downloadText(`OVERFORING-v${snapshot.continuity.version}.md`, generateTransfer(snapshot.continuity))
    setFeedback({ message: continuityUi.feedback.snapshotDownloaded(snapshot.continuity.version), tone: 'status' })
  }

  const useSnapshot = (snapshotId: string) => {
    if (!useContinuitySnapshotAsNew(snapshotId)) return
    setActiveSnapshotId(null)
    setFeedback({ message: continuityUi.feedback.snapshotUsed, tone: 'status' })
  }

  return (
    <div className="continuity-page">
      <PageHeader
        title={continuityUi.pageTitle}
        intro={continuityUi.pageIntro}
        actions={<>
          <Button icon="copy" onClick={() => copy(activeDocument === 'transfer' ? transfer : status)}>{continuityUi.actions.copyDocument}</Button>
          <Button icon="download" variant="primary" onClick={downloadBoth} disabled={isCreatingZip} aria-busy={isCreatingZip}>
            {isCreatingZip ? continuityUi.actions.creatingZip : continuityUi.actions.downloadBoth}
          </Button>
        </>}
      />

      <Notice title={continuityUi.notice.title}>
        {continuityUi.notice.body}
      </Notice>

      <div className="continuity-meta" aria-label={continuityUi.meta.ariaLabel}>
        <div><span>{continuityUi.meta.version}</span><strong>{data.continuity.version}</strong></div>
        <div><span>{continuityUi.meta.answered}</span><strong>{continuityUi.meta.answeredValue(filled, continuityFields.length)}</strong></div>
        <div><span>{continuityUi.meta.history}</span><strong>{data.continuityHistory.length}</strong></div>
        <Button variant="quiet" icon="plus" onClick={createVersion}>{continuityUi.actions.newVersion}</Button>
      </div>

      <div className="continuity-workspace">
        <section className="continuity-form" aria-label={continuityUi.formAriaLabel}>
          <ol className="continuity-questions">
            {continuityFields.map(([key, label, placeholder], index) => (
              <li key={key}>
                <span className="continuity-questions__number">{String(index + 1).padStart(2, '0')}</span>
                <Field
                  label={label}
                  placeholder={placeholder}
                  value={data.continuity[key]}
                  onChange={(event) => updateContinuity({ [key]: event.target.value } as Pick<ContinuityPackage, TextFieldKey>)}
                  rows={3}
                />
              </li>
            ))}
          </ol>
        </section>

        <div className="continuity-preview">
          {activeSnapshot ? (
            <div className="continuity-previewing-history" role="status">
              <span>{continuityUi.history.previewing(activeSnapshot.continuity.version)}</span>
              <Button variant="quiet" onClick={() => setActiveSnapshotId(null)}>{continuityUi.history.showCurrent}</Button>
            </div>
          ) : null}
          <div className="document-tabs" role="tablist" aria-label={continuityUi.documents.tablistAriaLabel}>
            <button type="button" role="tab" aria-selected={activeDocument === 'transfer'} className={activeDocument === 'transfer' ? 'is-active' : ''} onClick={() => setActiveDocument('transfer')}>{continuityUi.documents.transferFilename}</button>
            <button type="button" role="tab" aria-selected={activeDocument === 'status'} className={activeDocument === 'status' ? 'is-active' : ''} onClick={() => setActiveDocument('status')}>{continuityUi.documents.statusFilename}</button>
          </div>
          <DocumentPreview title={activeDocument === 'transfer' ? continuityUi.documents.transferTitle : continuityUi.documents.statusTitle} badge={`v${previewContinuity.version}`}>
            <pre>{activeDocument === 'transfer' ? transfer : status}</pre>
          </DocumentPreview>
          <div className="continuity-actions">
            <Button icon="download" onClick={() => downloadText(activeDocument === 'transfer' ? continuityUi.documents.transferFilename : continuityUi.documents.statusFilename, activeDocument === 'transfer' ? transfer : status)}>{continuityUi.actions.downloadShown}</Button>
            <span
              role={feedback.tone === 'error' ? 'alert' : 'status'}
              aria-live={feedback.tone === 'error' ? 'assertive' : 'polite'}
              aria-atomic="true"
            >
              {feedback.message}
            </span>
          </div>
        </div>
      </div>
      <section className="continuity-history" aria-labelledby="continuity-history-title">
        <header>
          <div>
            <h2 id="continuity-history-title">{continuityUi.history.title}</h2>
            <p>{continuityUi.history.intro}</p>
          </div>
          <strong>{continuityUi.history.count(data.continuityHistory.length)}</strong>
        </header>
        {data.continuityHistory.length ? (
          <ol>
            {[...data.continuityHistory].reverse().map((snapshot) => (
              <li key={snapshot.id} className={activeSnapshotId === snapshot.id ? 'is-active' : ''}>
                <div>
                  <strong>{continuityUi.history.version(snapshot.continuity.version)}</strong>
                  <span>{new Intl.DateTimeFormat('sv-SE', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(snapshot.createdAt))}</span>
                </div>
                <div className="continuity-history__actions">
                  <Button onClick={() => setActiveSnapshotId(snapshot.id)}>{continuityUi.history.show}</Button>
                  <Button icon="copy" onClick={() => copySnapshot(snapshot.id)}>{continuityUi.history.copy}</Button>
                  <Button icon="download" onClick={() => downloadSnapshot(snapshot.id)}>{continuityUi.history.download}</Button>
                  <Button variant="quiet" onClick={() => useSnapshot(snapshot.id)}>{continuityUi.history.useAsCurrent}</Button>
                </div>
              </li>
            ))}
          </ol>
        ) : <p className="continuity-history__empty">{continuityUi.history.empty}</p>}
      </section>
      <NextStep {...nextSteps.continuity} />
    </div>
  )
}
