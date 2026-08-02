import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import { continuityUi } from '../content/systemUi'
import { buildContinuityZip } from './continuityZip'

describe('kontinuitets-ZIP', () => {
  it('innehåller exakt båda Markdown-filerna med rätt innehåll', async () => {
    const transfer = '# Överföring\n\nFullständigt sammanhang.'
    const status = '# Nuläge\n\nAktuell status.'
    const archiveBytes = await buildContinuityZip({
      transfer: { filename: continuityUi.documents.transferFilename, content: transfer },
      status: { filename: continuityUi.documents.statusFilename, content: status },
    })

    const archive = await JSZip.loadAsync(archiveBytes)
    expect(Object.keys(archive.files).sort()).toEqual([
      'CURRENT_STATUS.md',
      'OVERFORING.md',
    ])
    await expect(archive.file('OVERFORING.md')?.async('string')).resolves.toBe(transfer)
    await expect(archive.file('CURRENT_STATUS.md')?.async('string')).resolves.toBe(status)
  })

  it('avvisar identiska filnamn så att inget dokument skrivs över', async () => {
    await expect(buildContinuityZip({
      transfer: { filename: 'SAMMA.md', content: 'Överföring' },
      status: { filename: 'SAMMA.md', content: 'Nuläge' },
    })).rejects.toThrow()
  })
})
