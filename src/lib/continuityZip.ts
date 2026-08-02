export interface ContinuityZipDocument {
  filename: string
  content: string
}

export interface ContinuityZipInput {
  transfer: ContinuityZipDocument
  status: ContinuityZipDocument
}

export async function buildContinuityZip({ transfer, status }: ContinuityZipInput) {
  if (!transfer.filename || !status.filename || transfer.filename === status.filename) {
    throw new Error('Continuity ZIP requires two unique filenames.')
  }

  const { default: JSZip } = await import('jszip')
  const zip = new JSZip()
  zip.file(transfer.filename, transfer.content)
  zip.file(status.filename, status.content)

  return zip.generateAsync({ type: 'arraybuffer' })
}
