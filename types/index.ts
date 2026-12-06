export type ProjectCategory = 'web' | 'tool' | 'plugin' | 'android' | 'automation'

export interface Project {
  slug: string
  title: string
  color: 'cyan' | 'green' | 'amber' | 'violet' | 'rose' | 'blue'
  icon: string
  thumbLabel: string
  description: string
  tags: string[]
  /** 一覧の絞り込みに使う分野。未設定ならタグから推測する */
  category?: ProjectCategory
  siteUrl?: string | null
  githubUrl?: string | null
  wip?: boolean
}

export const CATEGORY_LABELS: Record<ProjectCategory, { label: string; icon: string }> = {
  web: { label: 'Webサービス', icon: 'ti ti-world' },
  tool: { label: 'ブラウザツール', icon: 'ti ti-tool' },
  plugin: { label: 'オーディオプラグイン', icon: 'ti ti-wave-sine' },
  android: { label: 'Androidアプリ', icon: 'ti ti-brand-android' },
  automation: { label: '業務自動化', icon: 'ti ti-robot' },
}

export function categoryOf(p: Project): ProjectCategory {
  if (p.category) return p.category
  const tags = p.tags.map((t) => t.toLowerCase())
  if (tags.some((t) => ['vst3', 'juce', 'au'].includes(t))) return 'plugin'
  if (tags.some((t) => ['android', 'kotlin'].includes(t))) return 'android'
  if (tags.some((t) => t.includes('apps script'))) return 'automation'
  return 'web'
}
