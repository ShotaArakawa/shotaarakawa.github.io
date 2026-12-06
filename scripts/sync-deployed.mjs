// daily-builds で公開されたもの(Web の公開URL、公開済みの VST リリース)を data/projects.json に自動追加する。
// - 既にあるプロジェクトは、空欄(siteUrl / githubUrl)だけを埋める。タイトルや説明文は上書きしない。
// - 新しいものは末尾(portfolio-site の手前)に追加する。
// GitHub Actions(.github/workflows/deploy.yml)から毎日実行される。手元でも `node scripts/sync-deployed.mjs` で動く。

import { readFile, writeFile } from 'node:fs/promises'

const OWNER = 'ShotaArakawa'
const REPO = 'daily-builds'
const RAW = `https://raw.githubusercontent.com/${OWNER}/${REPO}/main`
const API = `https://api.github.com/repos/${OWNER}/${REPO}`
const FILE = new URL('../data/projects.json', import.meta.url)

const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-sync' }
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

async function getJson(url, opts = {}) {
  const res = await fetch(url, opts)
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`)
  return res.json()
}

async function collect() {
  const items = []

  // Web: daily-builds の Actions が記録した公開URL
  const deployed = (await getJson(`${RAW}/deployed.json`)) ?? {}
  for (const [folder, d] of Object.entries(deployed)) {
    if (!d.url) continue
    items.push({ folder, siteUrl: d.url, githubUrl: d.githubUrl, meta: d.portfolio ?? {}, category: d.type === 'workers' ? 'web' : 'tool' })
  }

  // VST: 下書きではない(公開済みの)リリース。タグは <フォルダ名>-v<バージョン>
  const releases = (await getJson(`${API}/releases?per_page=100`, { headers })) ?? []
  const seen = new Set()
  for (const r of releases) {
    if (r.draft || r.prerelease) continue
    const folder = r.tag_name.replace(/-v[\d.]+$/, '')
    if (seen.has(folder)) continue // 新しい順なので最初の1件が最新
    seen.add(folder)
    const cfg = (await getJson(`${RAW}/${folder}/deploy.json`)) ?? {}
    items.push({
      folder,
      siteUrl: r.html_url,
      githubUrl: `https://github.com/${OWNER}/${REPO}/tree/main/${folder}`,
      meta: cfg.portfolio ?? { slug: (cfg.target ?? folder).toLowerCase() },
      category: 'plugin',
    })
  }
  return items
}

function newProject(item) {
  const m = item.meta
  const slug = m.slug ?? item.folder
  return {
    slug,
    title: m.title ?? slug,
    color: m.color ?? 'cyan',
    icon: m.icon ?? 'ti ti-rocket',
    thumbLabel: m.thumbLabel ?? slug.toUpperCase().replace(/-/g, ' '),
    description: m.description ?? '',
    tags: m.tags ?? [],
    category: m.category ?? item.category,
    siteUrl: item.siteUrl,
    githubUrl: item.githubUrl,
    wip: false,
  }
}

// 既存ファイルと同じ見た目(tags は1行)で書き出す
function format(projects) {
  const body = projects.map((p) => {
    const lines = Object.entries(p).map(([k, v]) =>
      Array.isArray(v)
        ? `    "${k}": [${v.map((t) => JSON.stringify(t)).join(', ')}]`
        : `    "${k}": ${JSON.stringify(v)}`)
    return `  {\n${lines.join(',\n')}\n  }`
  })
  return `[\n${body.join(',\n')}\n]\n`
}

const projects = JSON.parse(await readFile(FILE, 'utf8'))
const items = await collect()
const changes = []

for (const item of items) {
  const slug = item.meta.slug ?? item.folder
  const found = projects.find((p) => p.slug === slug)
  if (found) {
    if (!found.siteUrl && item.siteUrl) { found.siteUrl = item.siteUrl; changes.push(`${slug}: siteUrl を追加`) }
    if (!found.githubUrl && item.githubUrl) { found.githubUrl = item.githubUrl; changes.push(`${slug}: githubUrl を追加`) }
    if (!found.category) { found.category = item.meta.category ?? item.category; changes.push(`${slug}: category を追加`) }
    continue
  }
  const at = projects.findIndex((p) => p.slug === 'portfolio-site')
  projects.splice(at === -1 ? projects.length : at, 0, newProject(item))
  changes.push(`${slug}: 新規追加`)
}

if (changes.length) {
  await writeFile(FILE, format(projects))
  console.log(changes.join('\n'))
} else {
  console.log('変更なし')
}
