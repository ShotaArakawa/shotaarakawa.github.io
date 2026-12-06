import projectsData from '~/data/projects.json'

// nuxt generate 時に静的な sitemap.xml として書き出す(projects.json の追加に自動で追従)
const SITE = 'https://shotaarakawa.github.io'

export default defineEventHandler((event) => {
  const paths = ['/', ...projectsData.map((p: { slug: string }) => `/projects/${p.slug}`)]
  const urls = paths.map(p => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
})
