import type { Download, Locator } from '@playwright/test'

type Format = 'CSV' | 'PDF'

export class ExportPanel {
  readonly root: Locator
  readonly plan: Locator
  readonly status: Locator
  readonly pdfNote: Locator

  constructor(root: Locator) {
    this.root = root
    this.plan = root.getByTestId('plan')
    this.status = root.getByRole('status')
    this.pdfNote = root.getByText('PDF export is a Premium feature.')
  }

  button(format: Format) {
    return this.root.getByRole('button', { name: `Export ${format}` })
  }

  downloadLink(format: Format) {
    return this.root.getByRole('link', { name: `Download ${format} export` })
  }

  async request(format: Format) {
    await this.button(format).click()
  }

  // Request, wait for the job, download. The test asserts on the Download it gets back.
  async exportAs(format: Format): Promise<Download> {
    await this.request(format)
    const download = this.root.page().waitForEvent('download')
    // The link appears when the job is done: up to ~2.5 s plus polling
    await this.downloadLink(format).click({ timeout: 10_000 })
    return download
  }
}
