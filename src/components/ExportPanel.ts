import type { Locator } from '@playwright/test'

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
}
