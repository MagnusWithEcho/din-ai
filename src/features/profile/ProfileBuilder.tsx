import { useEffect, useMemo, useState } from 'react'
import { Button } from '../../components/Button'
import { DocumentPreview } from '../../components/DocumentPreview'
import { Field } from '../../components/Field'
import { Notice } from '../../components/Notice'
import { NextStep } from '../../components/NextStep'
import { PageHeader } from '../../components/PageHeader'
import { profileBuilderUi, type ProfileBuilderFeedback } from '../../content/builderUi'
import { nextSteps } from '../../content/nextSteps'
import { profileCopy } from '../../content/sv'
import { copyText, downloadText } from '../../lib/files'
import { filledProfileFieldCount, generateProfile, includedProfileFieldCount } from '../../lib/generators'
import { useAppData } from '../../state/AppDataContext'
import type { ProfileFieldKey, UserProfile } from '../../types'
import './profile.css'

export function ProfileBuilder() {
  const { data, saveState, updateProfile, resetProfile, setProfileFieldIncluded } = useAppData()
  const [feedback, setFeedback] = useState<ProfileBuilderFeedback>('idle')
  const [confirmReset, setConfirmReset] = useState(false)
  const profile = data.profile
  const profileDocument = useMemo(
    () => generateProfile(profile, data.profileExportChoices),
    [data.profileExportChoices, profile],
  )
  const filledCount = filledProfileFieldCount(profile)
  const includedCount = includedProfileFieldCount(profile, data.profileExportChoices)
  const fieldCount = profileCopy.fields.length

  useEffect(() => {
    if (!confirmReset) return

    document.getElementById('profile-reset-cancel')?.focus()
    const cancelOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') cancelReset()
    }

    window.addEventListener('keydown', cancelOnEscape)
    return () => window.removeEventListener('keydown', cancelOnEscape)
  }, [confirmReset])

  const updateField = (key: ProfileFieldKey, value: string) => {
    updateProfile({ [key]: value } as Partial<UserProfile>)
    setFeedback('idle')
  }

  const handleCopy = async () => {
    const copied = await copyText(profileDocument)
    setFeedback(copied ? 'copied' : 'copy-error')
  }

  const handleDownload = () => {
    try {
      downloadText(profileBuilderUi.document.fileName, profileDocument)
      setFeedback('downloaded')
    } catch {
      setFeedback('download-error')
    }
  }

  const requestReset = () => {
    setFeedback('idle')
    setConfirmReset(true)
  }

  const cancelReset = () => {
    setConfirmReset(false)
    window.requestAnimationFrame(() => document.getElementById('profile-reset-trigger')?.focus())
  }

  const confirmAndReset = () => {
    resetProfile()
    setConfirmReset(false)
    setFeedback('reset')
    window.requestAnimationFrame(() => document.getElementById('profile-name')?.focus())
  }

  const saveLabel = profileBuilderUi.autosave.labels[saveState]

  return (
    <div className="profile-builder">
      <PageHeader
        title={profileBuilderUi.page.heading}
        intro={profileBuilderUi.page.intro}
        actions={(
          <>
            <Button variant="primary" icon="copy" type="button" onClick={handleCopy}>
              {profileBuilderUi.buttons.copy}
            </Button>
            <Button icon="download" type="button" onClick={handleDownload}>
              {profileBuilderUi.buttons.download}
            </Button>
            <Button
              id="profile-reset-trigger"
              variant="danger"
              icon="reset"
              type="button"
              disabled={filledCount === 0 || confirmReset}
              aria-expanded={confirmReset}
              aria-controls="profile-reset-confirmation"
              onClick={requestReset}
            >
              {profileBuilderUi.buttons.reset}
            </Button>
          </>
        )}
      />

      <div className="profile-builder__trust-row">
        <Notice tone="warning" title={profileBuilderUi.safety.title}>
          {profileBuilderUi.safety.description}
        </Notice>
        <div
          className={`profile-builder__autosave profile-builder__autosave--${saveState}`}
          role="status"
          aria-live="polite"
        >
          <span className="profile-builder__save-dot" aria-hidden="true" />
          <span>
            <strong>{saveLabel}</strong>
            <small>{profileBuilderUi.autosave.help}</small>
          </span>
        </div>
      </div>

      {confirmReset ? (
        <section
          className="profile-builder__reset-confirmation"
          id="profile-reset-confirmation"
          role="alertdialog"
          aria-labelledby="profile-reset-title"
          aria-describedby="profile-reset-description"
        >
          <div>
            <h2 id="profile-reset-title">{profileBuilderUi.resetConfirmation.title}</h2>
            <p id="profile-reset-description">
              {profileBuilderUi.resetConfirmation.description}
            </p>
          </div>
          <div className="profile-builder__reset-actions">
            <Button id="profile-reset-cancel" type="button" onClick={cancelReset}>
              {profileBuilderUi.resetConfirmation.cancel}
            </Button>
            <Button variant="danger" icon="reset" type="button" onClick={confirmAndReset}>
              {profileBuilderUi.resetConfirmation.confirm}
            </Button>
          </div>
        </section>
      ) : null}

      <p
        className={`profile-builder__feedback profile-builder__feedback--${feedback.includes('error') ? 'error' : 'success'}`}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {profileBuilderUi.feedback[feedback]}
      </p>

      <div className="profile-builder__workspace">
        <form className="profile-builder__form" aria-labelledby="profile-fields-title" onSubmit={(event) => event.preventDefault()}>
          <header className="profile-builder__form-header">
            <div>
              <p className="profile-builder__section-label">{profileBuilderUi.form.sectionLabel}</p>
              <h2 id="profile-fields-title">{profileBuilderUi.form.title}</h2>
              <p>{profileBuilderUi.form.description}</p>
            </div>
            <p className="profile-builder__field-count" aria-label={profileBuilderUi.form.fieldCountAriaLabel(filledCount, includedCount, fieldCount)}>
              <strong>{filledCount}</strong>
              <span>{profileBuilderUi.form.localCount(filledCount, fieldCount)}<br />{profileBuilderUi.form.exportCount(includedCount)}</span>
            </p>
          </header>

          <ol className="profile-builder__fields">
            {profileCopy.fields.map((field, index) => {
              const key = field.key as ProfileFieldKey
              return (
                <li className="profile-builder__field-row" key={key}>
                  <span className="profile-builder__field-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="profile-builder__field-control">
                    <Field
                      className="profile-field"
                      id={`profile-${key}`}
                      label={field.label}
                      placeholder={field.placeholder}
                      value={profile[key]}
                      rows={4}
                      onChange={(event) => updateField(key, event.currentTarget.value)}
                    />
                    <label className="profile-export-toggle">
                      <input
                        type="checkbox"
                        checked={data.profileExportChoices[key]}
                        onChange={(event) => setProfileFieldIncluded(key, event.currentTarget.checked)}
                      />
                      <span>{profileBuilderUi.form.includeInExports}</span>
                    </label>
                  </div>
                </li>
              )
            })}
          </ol>
        </form>

        <aside className="profile-builder__preview-column" aria-label={profileBuilderUi.document.previewColumnAriaLabel}>
          <div className="profile-builder__preview-sticky">
            <DocumentPreview title={profileBuilderUi.document.previewTitle} badge={profileBuilderUi.document.liveBadge}>
              <pre>{profileDocument}</pre>
            </DocumentPreview>
            <p className="profile-builder__preview-note">
              {profileBuilderUi.document.previewHelp}
            </p>
          </div>
        </aside>
      </div>
      <NextStep {...nextSteps.profile} />
    </div>
  )
}
