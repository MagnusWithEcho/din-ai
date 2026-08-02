import { useState } from 'react'
import { privacyUi } from '../content/privacyUi'
import { systemUi } from '../content/systemUi'
import { downloadBlob, downloadText } from '../lib/files'
import { buildSystemZip, serializeBackup } from '../lib/systemExport'
import { useAppData } from '../state/AppDataContext'
import { Button } from './Button'
import { Icon } from './Icon'
import './storage-recovery.css'

export function StorageRecoveryBanner() {
  const { data, saveState } = useAppData()
  const [exportingZip, setExportingZip] = useState(false)
  const [feedback, setFeedback] = useState('')

  if (saveState !== 'fel') return null

  const exportJson = () => {
    downloadText(systemUi.files.backup, serializeBackup(data), 'application/json;charset=utf-8')
    setFeedback(privacyUi.storageFailure.jsonReady)
  }

  const exportZip = async () => {
    setExportingZip(true)
    setFeedback('')
    try {
      const content = await buildSystemZip(data)
      downloadBlob(systemUi.files.package, new Blob([content], { type: 'application/zip' }))
      setFeedback(privacyUi.storageFailure.zipReady)
    } catch {
      setFeedback(privacyUi.storageFailure.zipFailure)
    } finally {
      setExportingZip(false)
    }
  }

  return (
    <aside className="storage-recovery" role="alert" aria-live="assertive" aria-atomic="true">
      <Icon name="warning" width={26} height={26} />
      <div className="storage-recovery__copy">
        <strong>{privacyUi.storageFailure.title}</strong>
        <p>{privacyUi.storageFailure.body}</p>
        {feedback ? <small>{feedback}</small> : null}
      </div>
      <div className="storage-recovery__actions">
        <Button variant="yellow" icon="download" type="button" onClick={exportJson}>{privacyUi.storageFailure.exportJson}</Button>
        <Button icon="download" type="button" disabled={exportingZip} onClick={exportZip}>
          {exportingZip ? privacyUi.storageFailure.exportingZip : privacyUi.storageFailure.exportZip}
        </Button>
      </div>
    </aside>
  )
}
