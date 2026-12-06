<template>
  <section id="projects" class="projects-section">
    <div class="container">
      <div class="sec-header">
        <span class="sec-label">projects</span>
        <div class="sec-line" />
        <span class="sec-count">{{ filtered.length }} / {{ projects.length }}</span>
      </div>

      <!-- Search + category filter -->
      <div class="toolbar">
        <label class="search">
          <i class="ti ti-search" aria-hidden="true" />
          <input
            v-model="query"
            type="search"
            placeholder="プロジェクト名・技術で検索"
            aria-label="プロジェクトを検索"
          >
          <button v-if="query" type="button" class="clear" aria-label="検索をクリア" @click="query = ''">
            <i class="ti ti-x" />
          </button>
        </label>

        <div class="chips" role="group" aria-label="分野で絞り込み">
          <button
            v-for="c in chips"
            :key="c.value"
            type="button"
            class="chip"
            :class="{ active: category === c.value }"
            :aria-pressed="category === c.value"
            @click="category = c.value"
          >
            <i :class="c.icon" aria-hidden="true" />
            {{ c.label }}
            <span class="chip-count">{{ c.count }}</span>
          </button>
        </div>
      </div>

      <div v-if="filtered.length" class="grid">
        <ProjectCard
          v-for="project in filtered"
          :key="project.slug"
          :project="project"
        />
      </div>
      <div v-else class="empty">
        <i class="ti ti-mood-empty" />
        <p>該当するプロジェクトがありません</p>
        <button type="button" class="reset" @click="reset">条件をリセット</button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Project, ProjectCategory } from '~/types'
import { CATEGORY_LABELS, categoryOf } from '~/types'
import projectsData from '~/data/projects.json'

const projects = projectsData as Project[]

const query = ref('')
const category = ref<ProjectCategory | 'all'>('all')

const ORDER: ProjectCategory[] = ['web', 'tool', 'plugin', 'android', 'automation']

const chips = computed(() => {
  const counts = new Map<ProjectCategory, number>()
  for (const p of projects) {
    const c = categoryOf(p)
    counts.set(c, (counts.get(c) ?? 0) + 1)
  }
  return [
    { value: 'all' as const, label: 'すべて', icon: 'ti ti-layout-grid', count: projects.length },
    ...ORDER.filter((c) => counts.has(c)).map((c) => ({
      value: c,
      label: CATEGORY_LABELS[c].label,
      icon: CATEGORY_LABELS[c].icon,
      count: counts.get(c) ?? 0,
    })),
  ]
})

// 全角・半角や大文字小文字の違いを無視して比べる
const normalize = (s: string) => s.normalize('NFKC').toLowerCase()

const filtered = computed(() => {
  const words = normalize(query.value).split(/\s+/).filter(Boolean)
  return projects.filter((p) => {
    if (category.value !== 'all' && categoryOf(p) !== category.value) return false
    if (!words.length) return true
    const haystack = normalize([p.title, p.thumbLabel, p.slug, p.description, ...p.tags].join(' '))
    return words.every((w) => haystack.includes(w))
  })
})

function reset() {
  query.value = ''
  category.value = 'all'
}
</script>

<style scoped>
.projects-section {
  padding: 56px 0;
}

.sec-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.sec-label,
.sec-count {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.12em;
  color: rgba(34, 211, 238, 0.6);
  white-space: nowrap;
}

.sec-count {
  color: var(--text-3);
  letter-spacing: 0.04em;
}

.sec-line {
  flex: 1;
  height: 0.5px;
  background: var(--border);
}

/* ── Toolbar ── */
.toolbar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.search {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 420px;
  padding: 0 12px;
  height: 40px;
  border: 0.5px solid var(--border-2);
  border-radius: 8px;
  background: var(--bg-card);
  color: var(--text-3);
  transition: border-color 0.15s;
}

.search:focus-within {
  border-color: var(--cyan-bd);
  color: var(--cyan);
}

.search input {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 14px;
}

.search input::placeholder {
  color: var(--text-3);
}

/* hide the browser's own clear button; we have ours */
.search input::-webkit-search-cancel-button {
  display: none;
}

.clear {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 4px;
  color: var(--text-2);
}

.clear:hover {
  background: var(--border);
  color: var(--text);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border: 0.5px solid var(--border-2);
  border-radius: 999px;
  background: transparent;
  color: var(--text-2);
  font-family: var(--font-mono);
  font-size: 12px;
  cursor: pointer;
  transition: color 0.15s, border-color 0.15s, background 0.15s;
}

.chip:hover {
  color: var(--text);
  border-color: var(--cyan-bd);
}

.chip.active {
  color: var(--cyan);
  border-color: var(--cyan-bd);
  background: var(--cyan-dim);
}

.chip-count {
  font-size: 10px;
  color: var(--text-3);
}

.chip.active .chip-count {
  color: rgba(34, 211, 238, 0.7);
}

.chip:focus-visible,
.clear:focus-visible,
.reset:focus-visible {
  outline: 1px solid var(--cyan);
  outline-offset: 2px;
}

/* ── Grid ── */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 48px 0;
  color: var(--text-3);
  font-size: 14px;
}

.empty .ti {
  font-size: 28px;
}

.reset {
  margin-top: 4px;
  padding: 6px 14px;
  border: 0.5px solid var(--border-2);
  border-radius: 6px;
  color: var(--text-2);
  font-family: var(--font-mono);
  font-size: 12px;
}

.reset:hover {
  color: var(--cyan);
  border-color: var(--cyan-bd);
}
</style>
