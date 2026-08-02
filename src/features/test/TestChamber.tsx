import { useEffect, useMemo, useState } from 'react'
import { Button } from '../../components/Button'
import { DocumentPreview } from '../../components/DocumentPreview'
import { Icon } from '../../components/Icon'
import { Notice } from '../../components/Notice'
import { NextStep } from '../../components/NextStep'
import { PageHeader } from '../../components/PageHeader'
import { nextSteps } from '../../content/nextSteps'
import { adjustments, testScenarios } from '../../content/sv'
import { testChamberUi } from '../../content/workshopUi'
import { copyText } from '../../lib/files'
import { generateBaseInstruction, generateProfile, generateSkill } from '../../lib/generators'
import { useAppData } from '../../state/AppDataContext'
import type { BasePreferences, ProfileExportChoices, SkillDocument, UserProfile } from '../../types'
import './test.css'

type AdjustmentId = typeof adjustments[number][0]

interface TestPackageInput {
  includeBase: boolean
  includeProfile: boolean
  base: BasePreferences
  profile: UserProfile
  profileExportChoices: ProfileExportChoices
  skill: SkillDocument | null
  scenario: string
  activeAdjustments: AdjustmentId[]
}

export function buildTestPackage({
  includeBase,
  includeProfile,
  base,
  profile,
  profileExportChoices,
  skill,
  scenario,
  activeAdjustments,
}: TestPackageInput) {
  const documents: string[] = []

  if (includeBase) {
    documents.push(testChamberUi.package.baseDocument(generateBaseInstruction(base)))
  }
  if (includeProfile) {
    documents.push(testChamberUi.package.profileDocument(generateProfile(profile, profileExportChoices)))
  }
  if (skill) {
    documents.push(testChamberUi.package.skillDocument(generateSkill(skill)))
  }

  const adjustmentLines = adjustments
    .filter(([id]) => activeAdjustments.includes(id))
    .map(([, label, instruction]) => testChamberUi.package.adjustmentLine(label, instruction))

  if (adjustmentLines.length) {
    documents.push(testChamberUi.package.adjustmentSection(adjustmentLines))
  }

  documents.push(testChamberUi.package.scenarioSection(scenario.trim() || testChamberUi.package.scenarioFallback))
  documents.push(testChamberUi.package.taskSection)

  return testChamberUi.package.assemble(documents)
}

export function TestChamber() {
  const { data } = useAppData()
  const [includeBase, setIncludeBase] = useState(true)
  const [includeProfile, setIncludeProfile] = useState(true)
  const [selectedSkillId, setSelectedSkillId] = useState(() => data.skills[0]?.id ?? '')
  const [scenarioChoice, setScenarioChoice] = useState<string>(testScenarios[0])
  const [customScenario, setCustomScenario] = useState('')
  const [activeAdjustments, setActiveAdjustments] = useState<AdjustmentId[]>([])
  const [copyStatus, setCopyStatus] = useState<string>(testChamberUi.copyStatus.live)

  useEffect(() => {
    if (selectedSkillId && !data.skills.some((skill) => skill.id === selectedSkillId)) {
      setSelectedSkillId(data.skills[0]?.id ?? '')
    }
  }, [data.skills, selectedSkillId])

  const selectedSkill = data.skills.find((skill) => skill.id === selectedSkillId) ?? null
  const isCustomScenario = scenarioChoice === 'custom'
  const scenario = isCustomScenario ? customScenario : scenarioChoice

  const promptPackage = useMemo(() => buildTestPackage({
    includeBase,
    includeProfile,
    base: data.base,
    profile: data.profile,
    profileExportChoices: data.profileExportChoices,
    skill: selectedSkill,
    scenario,
    activeAdjustments,
  }), [activeAdjustments, data.base, data.profile, data.profileExportChoices, includeBase, includeProfile, scenario, selectedSkill])

  const inclusionMap = [
    {
      key: 'base',
      order: includeBase ? 1 : null,
      label: testChamberUi.inclusion.baseLabel,
      included: includeBase,
      reason: includeBase
        ? testChamberUi.inclusion.baseIncluded
        : testChamberUi.inclusion.baseExcluded,
    },
    {
      key: 'profile',
      order: includeProfile ? (includeBase ? 2 : 1) : null,
      label: testChamberUi.inclusion.profileLabel,
      included: includeProfile,
      reason: includeProfile
        ? testChamberUi.inclusion.profileIncluded
        : testChamberUi.inclusion.profileExcluded,
    },
    {
      key: 'skill',
      order: selectedSkill ? Number(includeBase) + Number(includeProfile) + 1 : null,
      label: selectedSkill ? `${selectedSkill.title}.md` : testChamberUi.inclusion.skillLabel,
      included: Boolean(selectedSkill),
      reason: selectedSkill
        ? testChamberUi.inclusion.skillIncluded
        : testChamberUi.inclusion.skillExcluded,
    },
    {
      key: 'adjustments',
      order: activeAdjustments.length ? Number(includeBase) + Number(includeProfile) + Number(Boolean(selectedSkill)) + 1 : null,
      label: testChamberUi.inclusion.adjustmentsLabel,
      included: activeAdjustments.length > 0,
      reason: activeAdjustments.length
        ? testChamberUi.inclusion.adjustmentsIncluded(activeAdjustments.length)
        : testChamberUi.inclusion.adjustmentsExcluded,
    },
    {
      key: 'scenario',
      order: Number(includeBase) + Number(includeProfile) + Number(Boolean(selectedSkill)) + Number(activeAdjustments.length > 0) + 1,
      label: testChamberUi.inclusion.scenarioLabel,
      included: true,
      reason: testChamberUi.inclusion.scenarioReason,
    },
  ]

  const toggleAdjustment = (id: AdjustmentId) => {
    setActiveAdjustments((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id])
  }

  const copyPackage = async () => {
    const copied = await copyText(promptPackage)
    setCopyStatus(copied
      ? testChamberUi.copyStatus.copied
      : testChamberUi.copyStatus.failed)
  }

  return (
    <div className="test-chamber">
      <PageHeader
        title={testChamberUi.page.title}
        intro={testChamberUi.page.intro}
        actions={<Button variant="primary" icon="copy" onClick={copyPackage} disabled={isCustomScenario && !customScenario.trim()}>{testChamberUi.page.action}</Button>}
      />

      <Notice title={testChamberUi.page.noticeTitle}>{testChamberUi.page.noticeBody}</Notice>

      <div className="test-workspace">
        <section className="test-controls" aria-labelledby="test-controls-heading">
          <header className="test-panel-heading">
            <span className="test-panel-heading__number">{testChamberUi.controls.sectionNumber}</span>
            <div><h2 id="test-controls-heading">{testChamberUi.controls.heading}</h2><p>{testChamberUi.controls.intro}</p></div>
          </header>

          <div className="test-control-section test-source-switches">
            <label className="test-source-row">
              <input type="checkbox" checked={includeBase} onChange={(event) => setIncludeBase(event.target.checked)} />
              <span className="test-switch" aria-hidden="true" />
              <span><strong>{testChamberUi.controls.baseTitle}</strong><small>{testChamberUi.controls.baseDescription}</small></span>
            </label>
            <label className="test-source-row">
              <input type="checkbox" checked={includeProfile} onChange={(event) => setIncludeProfile(event.target.checked)} />
              <span className="test-switch" aria-hidden="true" />
              <span><strong>{testChamberUi.controls.profileTitle}</strong><small>{testChamberUi.controls.profileDescription}</small></span>
            </label>
          </div>

          <label className="test-select-field">
            <span>{testChamberUi.controls.skillPickerLabel}</span>
            <select className="select-input" value={selectedSkillId} onChange={(event) => setSelectedSkillId(event.target.value)}>
              <option value="">{testChamberUi.controls.noSkill}</option>
              {data.skills.map((skill) => <option key={skill.id} value={skill.id}>{skill.title}</option>)}
            </select>
            {data.skills.length === 0 ? <small>{testChamberUi.controls.noSkillsHelp}</small> : null}
          </label>

          <div className="test-control-section" role="radiogroup" aria-labelledby="scenario-heading">
            <h3 id="scenario-heading">{testChamberUi.controls.scenarioHeading}</h3>
            <div className="scenario-list">
              {testScenarios.map((item) => (
                <label className="scenario-option" key={item}>
                  <input
                    type="radio"
                    name="test-scenario"
                    value={item}
                    checked={scenarioChoice === item}
                    onChange={() => setScenarioChoice(item)}
                  />
                  <span>{item}</span>
                </label>
              ))}
              <label className="scenario-option">
                <input
                  type="radio"
                  name="test-scenario"
                  value="custom"
                  checked={isCustomScenario}
                  onChange={() => setScenarioChoice('custom')}
                />
                <span>{testChamberUi.controls.customScenario}</span>
              </label>
            </div>
            {isCustomScenario ? (
              <label className="custom-scenario-field">
                <span>{testChamberUi.controls.customScenarioLabel}</span>
                <textarea
                  autoFocus
                  value={customScenario}
                  onChange={(event) => setCustomScenario(event.target.value)}
                  placeholder={testChamberUi.controls.customScenarioPlaceholder}
                />
              </label>
            ) : null}
          </div>

          <div className="test-control-section">
            <div className="adjustment-heading">
              <h3>{testChamberUi.controls.adjustmentsHeading}</h3>
              <button type="button" onClick={() => setActiveAdjustments([])} disabled={activeAdjustments.length === 0}>{testChamberUi.controls.resetAdjustments}</button>
            </div>
            <div className="adjustment-grid" aria-label={testChamberUi.controls.adjustmentsAriaLabel}>
              {adjustments.map(([id, label, instruction]) => {
                const active = activeAdjustments.includes(id)
                return (
                  <button
                    type="button"
                    key={id}
                    className={active ? 'adjustment-button adjustment-button--active' : 'adjustment-button'}
                    aria-pressed={active}
                    title={instruction}
                    onClick={() => toggleAdjustment(id)}
                  >
                    <Icon name={active ? 'check' : 'plus'} width={19} height={19} />
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        <section className="test-result" aria-labelledby="inclusion-heading">
          <div className="inclusion-map">
            <header className="test-panel-heading">
              <span className="test-panel-heading__number">{testChamberUi.result.sectionNumber}</span>
              <div><h2 id="inclusion-heading">{testChamberUi.result.heading}</h2><p>{testChamberUi.result.intro}</p></div>
            </header>
            <ol className="inclusion-list">
              {inclusionMap.map((item) => (
                <li className={item.included ? 'inclusion-row inclusion-row--included' : 'inclusion-row inclusion-row--excluded'} key={item.key}>
                  <span className="inclusion-row__order">{item.order ? String(item.order).padStart(2, '0') : testChamberUi.inclusion.excludedOrder}</span>
                  <Icon name={item.included ? 'check' : 'close'} width={20} height={20} />
                  <span className="inclusion-row__copy">
                    <strong>{item.label}</strong>
                    <small>{item.reason}</small>
                  </span>
                  <span className="inclusion-row__status">{item.included ? testChamberUi.inclusion.includedStatus : testChamberUi.inclusion.excludedStatus}</span>
                </li>
              ))}
            </ol>
          </div>

          <DocumentPreview title={testChamberUi.result.previewTitle}>
            <pre>{promptPackage}</pre>
          </DocumentPreview>

          <footer className="test-copy-footer">
            <p aria-live="polite">{copyStatus}</p>
            <Button variant="primary" icon="copy" onClick={copyPackage} disabled={isCustomScenario && !customScenario.trim()}>{testChamberUi.page.action}</Button>
          </footer>
        </section>
      </div>
      {copyStatus === testChamberUi.copyStatus.copied ? <NextStep {...nextSteps.test} /> : null}
    </div>
  )
}

export default TestChamber
