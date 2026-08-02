import { useRef, useState, type ChangeEvent } from 'react'
import { Button } from '../../components/Button'
import { Icon } from '../../components/Icon'
import { ModalDialog } from '../../components/ModalDialog'
import { Notice } from '../../components/Notice'
import { privacyUi } from '../../content/privacyUi'
import { systemUi } from '../../content/systemUi'
import { parseBackupJson, type BackupMetadata } from '../../lib/backup'
import { hasCustomBaseData } from '../../lib/baseData'
import { downloadBlob, downloadText } from '../../lib/files'
import { filledProfileFieldCount, includedProfileFieldCount } from '../../lib/generators'
import { buildSystemZip, serializeBackup } from '../../lib/systemExport'
import { useAppData } from '../../state/AppDataContext'
import type { AppData } from '../../types'
import './system.css'

const formatDate = (iso: string) => new Intl.DateTimeFormat(systemUi.dateLocale, { dateStyle: 'long' }).format(new Date(iso))
const formatDateTime = (iso: string) => new Intl.DateTimeFormat(systemUi.dateLocale, { dateStyle: 'long', timeStyle: 'short' }).format(new Date(iso))

type Feedback = { message: string; tone: 'status' | 'error' }
type PendingImport = { data: AppData; metadata: BackupMetadata }

export function SystemOverview() {
  const { data, importData, deleteAllData } = useAppData()
  const [view, setView] = useState<'private' | 'share'>('private')
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [exporting, setExporting] = useState(false)
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null)
  const [deleteStep, setDeleteStep] = useState<0 | 1 | 2>(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const importTriggerRef = useRef<HTMLButtonElement>(null)
  const deleteTriggerRef = useRef<HTMLButtonElement>(null)
  const profileFields = filledProfileFieldCount(data.profile)
  const exportedProfileFields = includedProfileFieldCount(data.profile, data.profileExportChoices)
  const baseReady = hasCustomBaseData(data.base)
  const profileReady = profileFields > 0
  const skillsReady = data.skills.length > 0
  const continuityReady = Boolean(data.continuity.workingOn.trim() || data.continuity.nextStep.trim())
  const statuses = [
    { title: systemUi.statuses.base.title, ready: baseReady, state: baseReady ? systemUi.statuses.base.readyState : systemUi.statuses.base.emptyState, detail: baseReady ? systemUi.statuses.base.readyDetail : systemUi.statuses.base.emptyDetail },
    { title: systemUi.statuses.profile.title, ready: profileReady, state: profileReady ? systemUi.statuses.profile.readyState : systemUi.statuses.profile.emptyState, detail: profileReady ? systemUi.statuses.profile.readyDetail(profileFields, exportedProfileFields) : systemUi.statuses.profile.emptyDetail },
    { title: systemUi.statuses.skills.title, ready: skillsReady, state: skillsReady ? systemUi.statuses.skills.readyState(data.skills.length) : systemUi.statuses.skills.emptyState, detail: skillsReady ? systemUi.statuses.skills.readyDetail : systemUi.statuses.skills.emptyDetail },
    { title: systemUi.statuses.continuity.title, ready: continuityReady, state: continuityReady ? systemUi.statuses.continuity.readyState(data.continuity.version) : systemUi.statuses.continuity.emptyState, detail: continuityReady ? systemUi.statuses.continuity.readyDetail : systemUi.statuses.continuity.emptyDetail },
  ]
  const completion = Math.round((statuses.filter((status) => status.ready).length / statuses.length) * 100)
  const capabilities = [
    baseReady ? systemUi.capabilities.baseReady : systemUi.capabilities.baseEmpty,
    exportedProfileFields > 0 ? systemUi.capabilities.profileReady : systemUi.capabilities.profileEmpty,
    skillsReady ? systemUi.capabilities.skillsReady : systemUi.capabilities.skillsEmpty,
    continuityReady ? systemUi.capabilities.continuityReady : systemUi.capabilities.continuityEmpty,
    systemUi.capabilities.exportSystem,
  ]

  const exportJson = () => {
    downloadText(systemUi.files.backup, serializeBackup(data), 'application/json;charset=utf-8')
    setFeedback({ message: systemUi.feedback.jsonExported, tone: 'status' })
  }

  const exportPackage = async () => {
    setExporting(true)
    setFeedback({ message: systemUi.feedback.packaging, tone: 'status' })
    try {
      const content = await buildSystemZip(data)
      downloadBlob(systemUi.files.package, new Blob([content], { type: 'application/zip' }))
      setFeedback({ message: systemUi.feedback.packageExported, tone: 'status' })
    } catch {
      setFeedback({ message: systemUi.feedback.packageFailure, tone: 'error' })
    } finally {
      setExporting(false)
    }
  }

  const importBackup = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const result = parseBackupJson(await file.text())
      if (!result.ok) {
        const message = result.code === 'malformed-json'
          ? privacyUi.import.malformedJson
          : result.code === 'unsupported-schema'
            ? privacyUi.import.unsupportedVersion
            : privacyUi.import.invalid
        setFeedback({ message, tone: 'error' })
        return
      }
      setFeedback(null)
      setPendingImport({ data: result.data, metadata: result.metadata })
    } catch {
      setFeedback({ message: privacyUi.import.readFailure, tone: 'error' })
    } finally {
      event.target.value = ''
    }
  }

  const confirmImport = () => {
    if (!pendingImport) return
    if (!importData(pendingImport.data)) {
      setFeedback({ message: privacyUi.import.invalid, tone: 'error' })
      setPendingImport(null)
      return
    }
    setPendingImport(null)
    setFeedback({ message: privacyUi.import.success, tone: 'status' })
  }

  const confirmDelete = () => {
    if (!deleteAllData()) {
      setFeedback({ message: privacyUi.localData.failure, tone: 'error' })
      setDeleteStep(0)
      return
    }
    setDeleteStep(0)
    setFeedback({ message: privacyUi.localData.success, tone: 'status' })
  }

  return (
    <div className="system-page">
      <header className="capacity-heading">
        <div>
          <h1>{systemUi.heading}</h1>
          <p>{systemUi.intro}</p>
          <small>{systemUi.lastUpdated(formatDate(data.updatedAt))}</small>
        </div>
        <div className="view-switch" role="group" aria-label={systemUi.view.ariaLabel}>
          <button type="button" className={view === 'private' ? 'is-active' : ''} onClick={() => setView('private')}><Icon name="lock" width={19} height={19}/>{systemUi.view.private}</button>
          <button type="button" className={view === 'share' ? 'is-active' : ''} onClick={() => setView('share')}><Icon name="share" width={19} height={19}/>{systemUi.view.share}</button>
        </div>
      </header>

      {view === 'share' ? <Notice>{systemUi.view.shareNotice}</Notice> : null}

      <div className="capacity-grid">
        <section className="system-status" aria-label={systemUi.statusSectionAriaLabel}>
          <div className="completion-line">
            <div><strong>{completion === 100 ? systemUi.completion.complete : systemUi.completion.partial}</strong><span>{systemUi.completion.detail(completion)}</span></div>
            <span>{completion}%</span>
          </div>
          <div className="completion-track" aria-label={systemUi.completion.ariaLabel(completion)}><span style={{ width: `${completion}%` }} /></div>
          <div className="status-rail">
            {statuses.map((status) => (
              <article key={status.title} className={status.ready ? 'status-row status-row--ready' : 'status-row'}>
                <span className="status-row__node" aria-hidden="true" />
                <div><h2>{status.title}</h2><p>{view === 'private' ? status.detail : status.ready ? systemUi.view.componentReady : systemUi.view.componentNotReady}</p></div>
                <strong><span aria-hidden="true" />{status.state}</strong>
              </article>
            ))}
          </div>
        </section>

        <section className="capabilities">
          <h2>{systemUi.capabilities.title}</h2>
          <ol>{capabilities.map((capability, index) => <li key={capability}><span>{String(index + 1).padStart(2, '0')}</span>{capability}</li>)}</ol>
          <div className="capacity-mark" aria-hidden="true"><span /></div>
        </section>
      </div>

      <footer className="system-actions">
        <Button variant="primary" icon="download" disabled={exporting} onClick={exportPackage}>{exporting ? systemUi.actions.exporting : systemUi.actions.exportAll}</Button>
        <Button icon="download" onClick={exportJson}>{systemUi.actions.exportJson}</Button>
        <Button ref={importTriggerRef} icon="upload" onClick={() => inputRef.current?.click()}>{systemUi.actions.importBackup}</Button>
        <input ref={inputRef} hidden type="file" accept="application/json,.json" onChange={importBackup} />
      </footer>
      <p className="system-export-note">{systemUi.actions.exportNote}</p>

      <section className="local-data-control" aria-labelledby="local-data-heading">
        <div>
          <h2 id="local-data-heading">{privacyUi.localData.heading}</h2>
          <p>{privacyUi.localData.explanation}</p>
        </div>
        <Button ref={deleteTriggerRef} variant="danger" onClick={() => setDeleteStep(1)}>{privacyUi.localData.action}</Button>
      </section>

      {feedback ? (
        <p
          className={`system-feedback${feedback.tone === 'error' ? ' system-feedback--error' : ''}`}
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          {feedback.message}
        </p>
      ) : null}

      <ModalDialog
        open={Boolean(pendingImport)}
        title={privacyUi.import.previewTitle}
        onClose={() => setPendingImport(null)}
        returnFocusRef={importTriggerRef}
        focusKey="import-preview"
        actions={(
          <>
            <Button data-autofocus onClick={() => setPendingImport(null)}>{privacyUi.import.cancel}</Button>
            <Button variant="primary" onClick={confirmImport}>{privacyUi.import.importAndReplace}</Button>
          </>
        )}
      >
        {pendingImport ? (
          <>
            <dl className="import-preview">
              <div>
                <dt>{privacyUi.import.fields.exportedAt}</dt>
                <dd>{pendingImport.metadata.exportedAt ? formatDateTime(pendingImport.metadata.exportedAt) : privacyUi.import.unknownDate}</dd>
              </div>
              <div>
                <dt>{privacyUi.import.fields.appVersion}</dt>
                <dd>{pendingImport.metadata.appVersion ?? (
                  pendingImport.metadata.schemaVersion === 1 || pendingImport.metadata.schemaVersion === 2
                    ? privacyUi.import.legacyLabel(pendingImport.metadata.schemaVersion)
                    : privacyUi.import.unknownVersion
                )}</dd>
              </div>
              <div>
                <dt>{privacyUi.import.fields.schemaVersion}</dt>
                <dd>{pendingImport.metadata.schemaVersion}</dd>
              </div>
              <div>
                <dt>{privacyUi.import.fields.base}</dt>
                <dd>{hasCustomBaseData(pendingImport.data.base) ? privacyUi.import.fields.basePresent : privacyUi.import.fields.baseEmpty}</dd>
              </div>
              <div>
                <dt>{privacyUi.import.fields.profile}</dt>
                <dd>{privacyUi.import.fields.profileValue(
                  filledProfileFieldCount(pendingImport.data.profile),
                  includedProfileFieldCount(pendingImport.data.profile, pendingImport.data.profileExportChoices),
                )}</dd>
              </div>
              <div>
                <dt>{privacyUi.import.fields.skills}</dt>
                <dd>{pendingImport.data.skills.length}</dd>
              </div>
              <div>
                <dt>{privacyUi.import.fields.skillDraft}</dt>
                <dd>{pendingImport.data.skillDraft?.document.title || privacyUi.import.fields.noSkillDraft}</dd>
              </div>
              <div>
                <dt>{privacyUi.import.fields.continuity}</dt>
                <dd>{privacyUi.import.fields.continuityValue(
                  pendingImport.data.continuity.version,
                  Boolean(pendingImport.data.continuity.workingOn.trim() || pendingImport.data.continuity.nextStep.trim()),
                )}</dd>
              </div>
              <div>
                <dt>{privacyUi.import.fields.continuityHistory}</dt>
                <dd>{privacyUi.import.fields.continuityHistoryValue(pendingImport.data.continuityHistory.length)}</dd>
              </div>
            </dl>
            <p className="import-preview__notice">{privacyUi.import.replacementNotice}</p>
          </>
        ) : null}
      </ModalDialog>

      <ModalDialog
        open={deleteStep > 0}
        title={deleteStep === 1 ? privacyUi.localData.firstTitle : privacyUi.localData.secondTitle}
        onClose={() => setDeleteStep(0)}
        returnFocusRef={deleteTriggerRef}
        focusKey={deleteStep}
        tone="danger"
        actions={deleteStep === 1 ? (
          <>
            <Button data-autofocus onClick={() => setDeleteStep(0)}>{privacyUi.localData.cancel}</Button>
            <Button variant="danger" onClick={() => setDeleteStep(2)}>{privacyUi.localData.continue}</Button>
          </>
        ) : (
          <>
            <Button data-autofocus onClick={() => setDeleteStep(0)}>{privacyUi.localData.cancel}</Button>
            <Button variant="danger" onClick={confirmDelete}>{privacyUi.localData.confirm}</Button>
          </>
        )}
      >
        {deleteStep === 1 ? (
          <>
            <p>{privacyUi.localData.firstBody}</p>
            <ul className="delete-list">
              {privacyUi.localData.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </>
        ) : <p>{privacyUi.localData.secondBody}</p>}
      </ModalDialog>
    </div>
  )
}
