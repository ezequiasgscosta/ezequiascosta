export type ContactItem = {
  id: string
  label: string
  url: string
  icon?: string
}

export type PortfolioLink = {
  id: string
  name: string
  url: string
  download?: boolean
}

export type CertificateItem = {
  id: string
  name: string
  mimeType: string
  storagePath?: string
  fileUrl?: string
  institution?: string
  year?: string
}

export const PANEL_IDS = ['objetivos', 'missao', 'soft', 'hard', 'hobbies', 'lazer'] as const
export type PanelId = (typeof PANEL_IDS)[number]

export type PortfolioPanelItem = {
  title: string
  text: string
  icon?: string
  rating?: number
}

export type PortfolioPanel = {
  title: string
  description?: string
  items: PortfolioPanelItem[]
}

export type PortfolioData = {
  siteName: string
  heroBackgroundUrl: string
  bio: { facts: string[]; imageUrl: string; text: string }
  contacts: ContactItem[]
  projects: PortfolioLink[]
  certificates: CertificateItem[]
  extension: PortfolioLink[]
  panels: Record<PanelId, PortfolioPanel>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

export function isPortfolioData(value: unknown): value is PortfolioData {
  if (!isRecord(value) || !isRecord(value.bio) || !isRecord(value.panels)) return false

  const bio = value.bio
  const panels = value.panels
  const validPanel = (panel: unknown) =>
    isRecord(panel) &&
    typeof panel.title === 'string' &&
    (panel.description === undefined || typeof panel.description === 'string') &&
    Array.isArray(panel.items) &&
    panel.items.every(
      (item) =>
        isRecord(item) &&
        typeof item.title === 'string' &&
        typeof item.text === 'string' &&
        (item.icon === undefined || typeof item.icon === 'string') &&
        (item.rating === undefined ||
          (typeof item.rating === 'number' && item.rating >= 0 && item.rating <= 5)),
    )

  return (
    typeof value.siteName === 'string' &&
    typeof value.heroBackgroundUrl === 'string' &&
    typeof bio.imageUrl === 'string' &&
    typeof bio.text === 'string' &&
    isStringArray(bio.facts) &&
    Array.isArray(value.contacts) &&
    value.contacts.every(
      (item) =>
        isRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.label === 'string' &&
        typeof item.url === 'string' &&
        (item.icon === undefined || typeof item.icon === 'string'),
    ) &&
    ['projects', 'extension'].every(
      (key) =>
        Array.isArray(value[key]) &&
        value[key].every(
          (item) =>
            isRecord(item) &&
            typeof item.id === 'string' &&
            typeof item.name === 'string' &&
            typeof item.url === 'string' &&
            (item.download === undefined || typeof item.download === 'boolean'),
        ),
    ) &&
    Array.isArray(value.certificates) &&
    value.certificates.every(
      (item) =>
        isRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.mimeType === 'string' &&
        (item.storagePath === undefined || typeof item.storagePath === 'string') &&
        (item.fileUrl === undefined || typeof item.fileUrl === 'string') &&
        (item.institution === undefined || typeof item.institution === 'string') &&
        (item.year === undefined || typeof item.year === 'string'),
    ) &&
    PANEL_IDS.every((id) => validPanel(panels[id]))
  )
}
