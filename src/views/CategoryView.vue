<template>
  <main class="page-wrapper">
    <div class="container">
      <RouterLink to="/news" class="back-link" aria-label="Back to all news">← All Articles</RouterLink>

      <!-- Header -->
      <div class="page-header">
        <div>
          <div class="page-header__kicker">
            <span :class="['tag', 'tag--' + category]" style="font-size:0.75rem;">{{ category }}</span>
          </div>
          <h1 class="page-header__title">{{ category }}</h1>
          <p class="page-header__sub">
            {{ filteredArticles.length }} article{{ filteredArticles.length !== 1 ? 's' : '' }}
          </p>
        </div>
      </div>

      <!-- Articles grid -->
      <div v-if="paginatedArticles.length" class="news-grid">
        <article v-for="item in paginatedArticles" :key="item.id" class="news-card">
          <div class="news-card__meta">
            <span :class="['tag', 'tag--' + item.category]">{{ item.category }}</span>
            <div class="news-card__meta-right">
              <span v-if="item.isUserArticle" class="news-card__author">@{{ item.authorName }}</span>
              <time class="news-card__date" :datetime="item.date">{{ formatDate(item.date) }}</time>
            </div>
          </div>

          <h2 class="news-card__title">{{ item.title }}</h2>
          <p class="news-card__excerpt">{{ item.content }}</p>

          <div class="news-card__footer">
            <RouterLink :to="'/article/' + item.id" class="news-card__read-more">Read more →</RouterLink>
            <div class="news-card__foot-meta">
              <span class="news-card__likes" aria-label="{{ getLikeCount(item.id) }} likes">
                ♥ {{ getLikeCount(item.id) }}
              </span>
              <span class="news-card__reading-time">{{ readingTime(item.content) }} min read</span>
            </div>
          </div>
        </article>
      </div>

      <!-- Empty state -->
      <div v-else class="empty-state">
        <p class="empty-state__icon" aria-hidden="true">📭</p>
        <p class="empty-state__msg">No articles in this category yet.</p>
        <RouterLink to="/news" class="btn-primary" style="display:inline-block;width:auto;margin-top:20px;">Browse all articles</RouterLink>
      </div>

      <!-- Pagination -->
      <nav v-if="totalPages > 1" class="pagination" aria-label="Category articles pagination">
        <button class="pag-btn" :disabled="currentPage === 1" @click="currentPage--" aria-label="Previous page">← Prev</button>
        <button
          v-for="p in pageButtons"
          :key="p"
          class="pag-btn pag-btn--num"
          :class="{ 'pag-btn--active': p === currentPage, 'pag-btn--ellipsis': p === '…' }"
          :disabled="p === '…'"
          @click="p !== '…' && (currentPage = p)"
          :aria-current="p === currentPage ? 'page' : null"
        >{{ p }}</button>
        <button class="pag-btn" :disabled="currentPage === totalPages" @click="currentPage++" aria-label="Next page">Next →</button>
      </nav>

      <p v-if="filteredArticles.length > 0" class="pagination-info">
        Showing {{ paginationStart }}–{{ paginationEnd }} of {{ filteredArticles.length }} articles
      </p>

    </div>
  </main>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useArticles } from '../stores/articles.js'

const route = useRoute()
const { allArticles, getLikeCount } = useArticles()

const PER_PAGE = 6
const currentPage = ref(1)

const category = computed(() => route.params.slug)

const filteredArticles = computed(() =>
  allArticles.value.filter(a => a.category === category.value)
)

const totalPages = computed(() => Math.ceil(filteredArticles.value.length / PER_PAGE))

const paginatedArticles = computed(() => {
  const start = (currentPage.value - 1) * PER_PAGE
  return filteredArticles.value.slice(start, start + PER_PAGE)
})

const paginationStart = computed(() => (currentPage.value - 1) * PER_PAGE + 1)
const paginationEnd = computed(() => Math.min(currentPage.value * PER_PAGE, filteredArticles.value.length))

const pageButtons = computed(() => {
  const total = totalPages.value
  const cur = currentPage.value
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = [1]
  if (cur > 3) pages.push('…')
  for (let p = Math.max(2, cur - 1); p <= Math.min(total - 1, cur + 1); p++) pages.push(p)
  if (cur < total - 2) pages.push('…')
  pages.push(total)
  return pages
})

watch(() => route.params.slug, () => { currentPage.value = 1 })

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-AU', {
    year: 'numeric', month: 'long', day: 'numeric'
  })
}

function readingTime(content) {
  const wordCount = (content || '').trim().split(/\s+/).length
  return Math.max(1, Math.round(wordCount / 200))
}
</script>

<style scoped>
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--clr-muted);
  font-size: 0.9rem;
  font-weight: 500;
  margin-bottom: 32px;
  transition: color 0.2s;
}
.back-link:hover { color: var(--clr-accent); }

.page-header {
  display: flex;
  align-items: flex-start;
  margin-bottom: 36px;
}
.page-header__kicker { margin-bottom: 10px; }
.page-header__title { font-size: clamp(2rem, 4vw, 3rem); color: var(--clr-ink); }
.page-header__sub { color: var(--clr-muted); font-size: 0.9rem; margin-top: 6px; }

/* Reuse news card styles from News.vue */
.news-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 40px;
}
.news-card {
  background: var(--clr-surface);
  border-radius: var(--radius-lg);
  padding: 24px;
  border: 1.5px solid var(--clr-border);
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: transform 0.2s, box-shadow 0.2s;
}
.news-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-card); }
.news-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}
.news-card__meta-right { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
.news-card__author { font-size: 0.72rem; color: var(--clr-accent2); font-weight: 600; }
.news-card__date { font-size: 0.78rem; color: var(--clr-muted); }
.news-card__title {
  font-family: var(--font-display);
  font-size: 1.1rem;
  line-height: 1.3;
  color: var(--clr-ink);
  flex: 1;
}
.news-card__excerpt {
  font-size: 0.88rem;
  color: var(--clr-muted);
  line-height: 1.65;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.news-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  flex-wrap: wrap;
}
.news-card__read-more {
  color: var(--clr-accent);
  font-size: 0.82rem;
  font-weight: 600;
}
.news-card__read-more:hover { text-decoration: underline; }
.news-card__foot-meta {
  display: flex;
  align-items: center;
  gap: 10px;
}
.news-card__likes { font-size: 0.8rem; color: var(--clr-muted); }
.news-card__reading-time { font-size: 0.75rem; color: var(--clr-muted); }

/* Empty state */
.empty-state { text-align: center; padding: 60px 20px; color: var(--clr-muted); }
.empty-state__icon { font-size: 2.8rem; margin-bottom: 12px; }
.empty-state__msg { font-size: 1.1rem; color: var(--clr-ink); }

/* Pagination */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.pag-btn {
  padding: 8px 14px;
  border-radius: var(--radius-sm);
  background: var(--clr-surface);
  border: 1.5px solid var(--clr-border);
  color: var(--clr-ink);
  font-size: 0.88rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
  min-width: 36px;
}
.pag-btn:hover:not(:disabled) { background: var(--clr-border); }
.pag-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.pag-btn--active { background: var(--clr-accent); border-color: var(--clr-accent); color: #fff; }
.pag-btn--ellipsis { border: none; background: none; cursor: default; }

.pagination-info {
  text-align: center;
  font-size: 0.82rem;
  color: var(--clr-muted);
  margin-bottom: 40px;
}

@media (max-width: 1023px) { .news-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px) { .news-grid { grid-template-columns: 1fr; } }
</style>
