import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
} from 'react'
import { Button } from '../../components/Button'
import { DocumentPreview } from '../../components/DocumentPreview'
import { Icon } from '../../components/Icon'
import { NextStep } from '../../components/NextStep'
import { PageHeader } from '../../components/PageHeader'
import { nextSteps } from '../../content/nextSteps'
import { skillBlockLabels, skillTemplates } from '../../content/sv'
import { skillForgeUi } from '../../content/workshopUi'
import { copyText, downloadText, safeFilename } from '../../lib/files'
import { generateSkill } from '../../lib/generators'
import { createSkill, duplicateSkill } from '../../lib/skillFactory'
import { useAppData } from '../../state/AppDataContext'
import type { SkillBlock, SkillBlockType, SkillDocument } from '../../types'
import './skills.css'

const cloneSkill = (skill: SkillDocument): SkillDocument => ({
  ...skill,
  blocks: skill.blocks.map((block) => ({ ...block, label: skillBlockLabels[block.type] })),
})

type FeedbackTone = 'neutral' | 'success' | 'error'

export function SkillForge() {
  const { data, saveSkill, removeSkill, saveState, setSkillDraft } = useAppData()
  const [draft, setDraftState] = useState<SkillDocument>(() => cloneSkill(data.skillDraft?.document ?? createSkill()))
  const draftRef = useRef(draft)
  const [selectedBlockType, setSelectedBlockTypeState] = useState<SkillBlockType>(() => {
    const stored = data.skillDraft?.selectedBlockType
    return stored && draft.blocks.some((block) => block.type === stored)
      ? stored
      : draft.blocks[0]?.type ?? 'task'
  })
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dropTargetId, setDropTargetId] = useState<string | null>(null)
  const [isAssembling, setIsAssembling] = useState(false)
  const [feedback, setFeedback] = useState<{ message: string; tone: FeedbackTone }>({
    message: skillForgeUi.feedback.ready,
    tone: 'neutral',
  })
  const feedbackTimer = useRef<number | undefined>(undefined)
  const editorRef = useRef<HTMLTextAreaElement | null>(null)

  const markdown = useMemo(() => generateSkill(draft), [draft])
  const selectedBlock = draft.blocks.find((block) => block.type === selectedBlockType) ?? draft.blocks[0]
  const savedSkill = data.skills.find((skill) => skill.id === draft.id)
  const isSaved = Boolean(savedSkill)
  const compiledMatchesDraft = savedSkill
    ? JSON.stringify({ title: savedSkill.title, templateId: savedSkill.templateId, blocks: savedSkill.blocks })
      === JSON.stringify({ title: draft.title, templateId: draft.templateId, blocks: draft.blocks })
    : false
  const activeCount = draft.blocks.filter((block) => block.enabled).length

  useEffect(() => {
    if (!data.skillDraft) {
      setSkillDraft({ document: cloneSkill(draftRef.current), selectedBlockType })
    }
    return () => window.clearTimeout(feedbackTimer.current)
  }, [])

  const announce = (message: string, tone: FeedbackTone = 'neutral') => {
    window.clearTimeout(feedbackTimer.current)
    setFeedback({ message, tone })
    feedbackTimer.current = window.setTimeout(() => {
      setFeedback({ message: skillForgeUi.feedback.ready, tone: 'neutral' })
    }, 3200)
  }

  const persistDraft = (next: SkillDocument, nextSelectedBlockType = selectedBlockType) => {
    const cloned = cloneSkill(next)
    draftRef.current = cloned
    setDraftState(cloned)
    setSkillDraft({ document: cloned, selectedBlockType: nextSelectedBlockType })
  }

  const selectBlock = (blockType: SkillBlockType) => {
    setSelectedBlockTypeState(blockType)
    setSkillDraft({ document: cloneSkill(draftRef.current), selectedBlockType: blockType })
  }

  const replaceDraft = (next: SkillDocument, message: string, confirmReplacement = true) => {
    if (confirmReplacement
      && draftRef.current.id !== next.id
      && !window.confirm(skillForgeUi.confirmations.replaceDraft(next.title))) return false
    const nextSelectedBlockType = next.blocks[0]?.type ?? 'task'
    setSelectedBlockTypeState(nextSelectedBlockType)
    persistDraft(next, nextSelectedBlockType)
    setDraggedId(null)
    setDropTargetId(null)
    announce(message)
    return true
  }

  const chooseTemplate = (templateId: string | null) => {
    const next = createSkill(templateId)
    if (templateId === null) {
      next.blocks = next.blocks.map((block) => ({ ...block, content: '' }))
    }
    replaceDraft(next, templateId === null ? skillForgeUi.feedback.emptyDraftOpened : skillForgeUi.feedback.templateOpened)
  }

  const openSavedSkill = (skillId: string) => {
    const skill = data.skills.find((item) => item.id === skillId)
    if (skill) replaceDraft(skill, skillForgeUi.feedback.savedSkillOpened(skill.title))
  }

  const updateDraft = (patch: Partial<SkillDocument>) => {
    persistDraft({ ...draftRef.current, ...patch, updatedAt: new Date().toISOString() })
  }

  const updateBlock = (blockType: SkillBlockType, patch: Partial<SkillBlock>) => {
    persistDraft({
      ...draftRef.current,
      updatedAt: new Date().toISOString(),
      blocks: draftRef.current.blocks.map((block) => block.type === blockType ? { ...block, ...patch } : block),
    })
  }

  const moveBlock = (blockId: string, targetIndex: number) => {
    const current = draftRef.current
    const fromIndex = current.blocks.findIndex((block) => block.id === blockId)
    if (fromIndex < 0 || targetIndex < 0 || targetIndex >= current.blocks.length || fromIndex === targetIndex) return
    const nextBlocks = [...current.blocks]
    const [moved] = nextBlocks.splice(fromIndex, 1)
    nextBlocks.splice(targetIndex, 0, moved)
    persistDraft({ ...current, blocks: nextBlocks, updatedAt: new Date().toISOString() })
  }

  const dropBlock = (event: DragEvent<HTMLLIElement>, targetId: string) => {
    event.preventDefault()
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null)
      setDropTargetId(null)
      return
    }
    const current = draftRef.current
    const nextBlocks = [...current.blocks]
    const fromIndex = nextBlocks.findIndex((block) => block.id === draggedId)
    if (fromIndex >= 0) {
      const [moved] = nextBlocks.splice(fromIndex, 1)
      const targetIndex = nextBlocks.findIndex((block) => block.id === targetId)
      nextBlocks.splice(targetIndex < 0 ? nextBlocks.length : targetIndex, 0, moved)
      persistDraft({ ...current, blocks: nextBlocks, updatedAt: new Date().toISOString() })
    }
    setDraggedId(null)
    setDropTargetId(null)
    announce(skillForgeUi.feedback.blockMoved)
  }

  const saveCurrent = () => {
    const next = { ...draft, updatedAt: new Date().toISOString() }
    saveSkill(next)
    persistDraft(next)
    announce(skillForgeUi.feedback.savedLocally, 'success')
  }

  const copyCurrent = async () => {
    const copied = await copyText(markdown)
    announce(copied ? skillForgeUi.feedback.markdownCopied : skillForgeUi.feedback.markdownCopyFailed, copied ? 'success' : 'error')
  }

  const downloadCurrent = () => {
    downloadText(`${safeFilename(draft.title)}.md`, markdown)
    announce(skillForgeUi.feedback.markdownDownloaded, 'success')
  }

  const duplicateCurrent = () => {
    const copy = duplicateSkill(draft)
    saveSkill(copy)
    replaceDraft(copy, skillForgeUi.feedback.duplicateCreated, false)
  }

  const discardCurrent = () => {
    const prompt = isSaved
      ? skillForgeUi.confirmations.deleteSaved(draft.title)
      : skillForgeUi.confirmations.discardDraft
    if (!window.confirm(prompt)) return
    if (isSaved) removeSkill(draft.id)
    const next = createSkill(draft.templateId)
    if (draft.templateId === null) next.blocks = next.blocks.map((block) => ({ ...block, content: '' }))
    replaceDraft(next, isSaved ? skillForgeUi.feedback.savedSkillDeleted : skillForgeUi.feedback.draftReset, false)
  }

  const assembleSkill = () => {
    if (isAssembling) return
    setIsAssembling(true)
    announce(skillForgeUi.feedback.assembling)
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    window.setTimeout(() => {
      const next = { ...draft, updatedAt: new Date().toISOString() }
      saveSkill(next)
      persistDraft(next)
      setIsAssembling(false)
      announce(skillForgeUi.feedback.assembled, 'success')
    }, reducedMotion ? 40 : 720)
  }

  const utilityActions = (
    <div className="skill-forge__toolbar" aria-label={skillForgeUi.toolbar.ariaLabel}>
      <Button icon="copy" onClick={duplicateCurrent}>{skillForgeUi.toolbar.duplicate}</Button>
      <Button icon="edit" onClick={() => editorRef.current?.focus()}>{skillForgeUi.toolbar.edit}</Button>
      <Button icon="copy" onClick={copyCurrent}>{skillForgeUi.toolbar.copy}</Button>
      <Button icon="download" onClick={downloadCurrent}>{skillForgeUi.toolbar.download}</Button>
      <Button icon="save" onClick={saveCurrent}>{skillForgeUi.toolbar.save}</Button>
      <Button variant="danger" icon="trash" onClick={discardCurrent}>{skillForgeUi.toolbar.discard}</Button>
    </div>
  )

  return (
    <div className={`skill-forge${isAssembling ? ' skill-forge--assembling' : ''}`} aria-busy={isAssembling}>
      <PageHeader title={skillForgeUi.pageTitle} intro={skillForgeUi.pageIntro} actions={utilityActions} />

      <div className="skill-workbench">
        <aside className="template-rail" aria-labelledby="template-heading">
          <header className="skill-workbench__header">
            <h2 id="template-heading">{skillForgeUi.templates.heading}</h2>
          </header>
          <div className="template-rail__body">
            <label className="saved-skill-picker">
              <span>{skillForgeUi.templates.savedPickerLabel}</span>
              <select
                className="select-input"
                value={isSaved ? draft.id : ''}
                onChange={(event) => openSavedSkill(event.target.value)}
                disabled={data.skills.length === 0}
              >
                <option value="">{data.skills.length ? skillForgeUi.templates.chooseSaved : skillForgeUi.templates.noSaved}</option>
                {data.skills.map((skill) => <option key={skill.id} value={skill.id}>{skill.title}</option>)}
              </select>
            </label>

            <div className="template-list" aria-label={skillForgeUi.templates.listAriaLabel}>
              {skillTemplates.map(([id, title, description], index) => (
                <button
                  type="button"
                  key={id}
                  className={`template-item${draft.templateId === id && !isSaved ? ' template-item--active' : ''}`}
                  onClick={() => chooseTemplate(id)}
                  aria-pressed={draft.templateId === id && !isSaved}
                >
                  <span className="template-item__index">{String(index + 1).padStart(2, '0')}</span>
                  <span><strong>{title}</strong><small>{description}</small></span>
                  <Icon name="chevron" width={18} height={18} />
                </button>
              ))}
              <button
                type="button"
                className={`template-item template-item--scratch${draft.templateId === null && !isSaved ? ' template-item--active' : ''}`}
                onClick={() => chooseTemplate(null)}
                aria-pressed={draft.templateId === null && !isSaved}
              >
                <span className="template-item__index"><Icon name="plus" width={18} height={18} /></span>
                <span><strong>{skillForgeUi.templates.scratch.title}</strong><small>{skillForgeUi.templates.scratch.description}</small></span>
                <Icon name="chevron" width={18} height={18} />
              </button>
            </div>
          </div>
        </aside>

        <section className="block-builder" aria-labelledby="blocks-heading">
          <header className="skill-workbench__header block-builder__header">
            <h2 id="blocks-heading">{skillForgeUi.blocks.heading}</h2>
            <span>{skillForgeUi.blocks.activeCount(activeCount)}</span>
          </header>
          <div className="block-builder__body">
            <label className="skill-title-field">
              <span>{skillForgeUi.blocks.skillName}</span>
              <input
                className="text-input"
                value={draft.title}
                onChange={(event) => updateDraft({ title: event.target.value })}
              />
            </label>

            <ol className="block-list" aria-label={skillForgeUi.blocks.orderAriaLabel}>
              {draft.blocks.map((block, index) => (
                <li
                  key={block.id}
                  className={[
                    'sortable-block',
                    block.type === selectedBlockType ? 'sortable-block--selected' : '',
                    !block.enabled ? 'sortable-block--disabled' : '',
                    draggedId === block.id ? 'sortable-block--dragging' : '',
                    dropTargetId === block.id && draggedId !== block.id ? 'sortable-block--drop-target' : '',
                  ].filter(Boolean).join(' ')}
                  style={{ '--block-index': index } as CSSProperties}
                  draggable
                  onDragStart={(event) => {
                    setDraggedId(block.id)
                    event.dataTransfer.effectAllowed = 'move'
                    event.dataTransfer.setData('text/plain', block.id)
                  }}
                  onDragOver={(event) => {
                    event.preventDefault()
                    event.dataTransfer.dropEffect = 'move'
                    setDropTargetId(block.id)
                  }}
                  onDrop={(event) => dropBlock(event, block.id)}
                  onDragEnd={() => {
                    setDraggedId(null)
                    setDropTargetId(null)
                  }}
                >
                  <label className="block-toggle" title={block.enabled ? skillForgeUi.blocks.removeTitle : skillForgeUi.blocks.includeTitle}>
                    <input
                      type="checkbox"
                      checked={block.enabled}
                      onChange={(event) => updateBlock(block.type, { enabled: event.target.checked })}
                    />
                    <span aria-hidden="true" />
                  </label>
                  <button
                    type="button"
                    className="block-select"
                    onClick={() => selectBlock(block.type)}
                    aria-pressed={block.type === selectedBlockType}
                  >
                    <Icon name="grip" width={17} height={17} />
                    <span className="block-select__number">{index + 1}</span>
                    <span>{block.label}</span>
                  </button>
                  <div className="block-move-actions">
                    <button
                      type="button"
                      onClick={() => moveBlock(block.id, index - 1)}
                      disabled={index === 0}
                      aria-label={skillForgeUi.blocks.moveUpAriaLabel(block.label)}
                    >
                      <Icon name="chevron" className="icon-up" width={18} height={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(block.id, index + 1)}
                      disabled={index === draft.blocks.length - 1}
                      aria-label={skillForgeUi.blocks.moveDownAriaLabel(block.label)}
                    >
                      <Icon name="chevron" className="icon-down" width={18} height={18} />
                    </button>
                  </div>
                </li>
              ))}
            </ol>

            {selectedBlock ? (
              <label className="block-editor">
                <span>{skillForgeUi.blocks.editorLabel(selectedBlock.label)}</span>
                <textarea
                  ref={editorRef}
                  value={selectedBlock.content}
                  onChange={(event) => updateBlock(selectedBlock.type, { content: event.target.value })}
                  placeholder={skillForgeUi.blocks.editorPlaceholder}
                />
              </label>
            ) : null}
          </div>
        </section>

        <section className="skill-output" aria-label={skillForgeUi.output.ariaLabel}>
          <DocumentPreview title={skillForgeUi.output.previewTitle}>
            <pre>{markdown}</pre>
          </DocumentPreview>
          <footer className="skill-output__footer">
            <p className={`skill-feedback skill-feedback--${feedback.tone}`} aria-live="polite">
              <span className={`save-indicator save-indicator--${saveState}`} aria-hidden="true" />
              <span>
                <strong>{feedback.message}</strong>
                <small>{compiledMatchesDraft
                  ? skillForgeUi.feedback.compiledInSync
                  : isSaved
                    ? skillForgeUi.feedback.compiledNeedsUpdate
                    : skillForgeUi.feedback.draftSaved}</small>
              </span>
            </p>
            <Button
              variant="primary"
              icon={isAssembling ? 'blocks' : 'plus'}
              className="assemble-button"
              onClick={assembleSkill}
              disabled={isAssembling}
            >
              {isAssembling ? skillForgeUi.output.assemblingButton : skillForgeUi.output.createButton}
            </Button>
          </footer>
        </section>
      </div>
      {isSaved ? <NextStep {...nextSteps.skills} /> : null}
    </div>
  )
}

export default SkillForge
