<template>
  <main class="page-wrapper">
    <div class="container">

      <!-- Page header -->
      <div class="page-header">
        <div>
          <h1 class="page-header__title">Latest News</h1>
          <p class="page-header__sub">
            {{ filteredNews.length }} article{{ filteredNews.length !== 1 ? 's' : '' }} found
          </p>
        </div>
        <RouterLink v-if="isLoggedIn" to="/create" class="btn-write" aria-label="Write a new article">
          + Write Article
        </RouterLink>
      </div>

      <!-- Search & filters -->
      <div class="controls" role="search">
        <div class="search-wrap">
          <span class="search-icon" aria-hidden="true">🔍</span>
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Search by title, content, date or category…"
            class="search-input"
            @input="currentPage = 1"
            aria-label="Search news articles"
          />
          <button
            v-if="searchQuery"
            class="search-clear"
            @click="searchQuery = ''; currentPage = 1"
            aria-label="Clear search"
          >✕</button>
        </div>

        <div class="filter-wrap">
          <label class="filter-label" for="cat-filter">Category</label>
          <select id="cat-filter" v-model="selectedCategory" class="filter-select" @change="currentPage = 1">
            <option value="">All</option>
            <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
          </select>
        </div>

        <div class="filter-wrap">
          <label class="filter-label" for="sort-filter">Sort by</label>
          <select id="sort-filter" v-model="sortOrder" class="filter-select" @change="currentPage = 1">
            <option value="date">Newest first</option>
            <option value="likes">Most liked</option>
          </select>
        </div>
      </div>

      <!-- News grid -->
      <TransitionGroup name="list" tag="div" class="news-grid" v-if="paginatedNews.length">
        <article v-for="item in paginatedNews" :key="item.id" class="news-card">
          <div class="news-card__meta">
            <RouterLink :to="'/category/' + item.category" :class="['tag', 'tag--' + item.category]">{{ item.category }}</RouterLink>
            <div class="news-card__meta-right">
              <span v-if="item.isUserArticle" class="news-card__author">@{{ item.authorName }}</span>
              <time class="news-card__date" :datetime="item.date">{{ formatDate(item.date) }}</time>
            </div>
          </div>

          <h2 class="news-card__title">{{ item.title }}</h2>
          <p class="news-card__excerpt">{{ item.content }}</p>

          <div class="news-card__footer">
            <div class="news-card__footer-left">
              <RouterLink :to="'/article/' + item.id" class="news-card__read-more">
                Read more →
              </RouterLink>
              <span class="news-card__reading-time">{{ readingTime(item.content) }} min</span>
            </div>
            <div class="news-card__actions">
              <!-- Like button -->
              <button
                class="like-btn"
                :class="{ 'like-btn--active': isLoggedIn && isLikedBy(item.id, user?.id) }"
                @click="handleLike(item.id)"
                :aria-label="(isLoggedIn && isLikedBy(item.id, user?.id) ? 'Unlike' : 'Like') + ' this article'"
                :title="isLoggedIn ? 'Like this article' : 'Sign in to like'"
                :aria-pressed="isLoggedIn && isLikedBy(item.id, user?.id)"
              >
                ♥ {{ getLikeCount(item.id) }}
              </button>
              <!-- Bookmark button -->
              <button
                class="bookmark-btn"
                :class="{ 'bookmark-btn--active': isLoggedIn && isBookmarked(item.id, user?.id) }"
                @click="handleBookmark(item.id)"
                :aria-label="(isLoggedIn && isBookmarked(item.id, user?.id) ? 'Remove from' : 'Save to') + ' bookmarks'"
                :aria-pressed="isLoggedIn && isBookmarked(item.id, user?.id)"
                :title="isLoggedIn ? (isBookmarked(item.id, user?.id) ? 'Remove bookmark' : 'Bookmark') : 'Sign in to bookmark'"
              >🔖</button>
              <!-- Owner controls -->
              <template v-if="isLoggedIn && item.isUserArticle && (user?.id === item.authorId || user?.role === 'admin')">
                <RouterLink :to="'/edit/' + item.id" class="owner-btn owner-btn--edit" title="Edit article">✏</RouterLink>
                <button class="owner-btn owner-btn--delete" @click="handleDelete(item.id)" title="Delete article">🗑</button>
              </template>
            </div>
          </div>
        </article>
      </TransitionGroup>

      <!-- Empty state -->
      <div v-else class="empty-state">
        <p class="empty-state__icon" aria-hidden="true">🔎</p>
        <p class="empty-state__msg">No articles match your search.</p>
        <button class="btn-reset" @click="reset">Clear filters</button>
      </div>

      <!-- Pagination -->
      <nav v-if="totalPages > 1" class="pagination" aria-label="News pagination">
        <button
          class="pag-btn"
          :disabled="currentPage === 1"
          @click="currentPage--"
          aria-label="Previous page"
        >← Prev</button>

        <button
          v-for="p in pageButtons"
          :key="p"
          class="pag-btn pag-btn--num"
          :class="{ 'pag-btn--active': p === currentPage, 'pag-btn--ellipsis': p === '…' }"
          :disabled="p === '…'"
          @click="p !== '…' && (currentPage = p)"
          :aria-current="p === currentPage ? 'page' : null"
        >{{ p }}</button>

        <button
          class="pag-btn"
          :disabled="currentPage === totalPages"
          @click="currentPage++"
          aria-label="Next page"
        >Next →</button>
      </nav>

      <p v-if="filteredNews.length" class="pagination-info">
        Showing {{ paginationStart }}–{{ paginationEnd }} of {{ filteredNews.length }} articles
      </p>

      <!-- External API: Trending from the Web -->
      <section class="ext-section" aria-label="Trending articles from the web">
        <div class="ext-section__header">
          <h2 class="ext-section__title">Trending from the Web</h2>
          <p class="ext-section__sub">Live via Hacker News</p>
        </div>

        <div v-if="externalLoading" class="ext-loading" aria-live="polite">
          <span class="ext-spinner" aria-hidden="true">⏳</span> Loading trending articles…
        </div>

        <p v-else-if="externalError" class="ext-error" role="alert">{{ externalError }}</p>

        <div v-else class="ext-list" role="list">
          <a
            v-for="item in externalNews"
            :key="item.objectID"
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="ext-item"
            role="listitem"
          >
            <span class="ext-item__title">{{ item.title }}</span>
            <div class="ext-item__meta">
              <span aria-label="Points">⬆ {{ item.points }}</span>
              <span aria-label="Comments">💬 {{ item.num_comments }}</span>
              <span>by {{ item.author }}</span>
            </div>
          </a>
        </div>
      </section>

    </div>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../stores/auth.js'
import { useArticles } from '../stores/articles.js'
import { useBookmarks } from '../stores/bookmarks.js'
import { useToast } from '../plugins/toast.js'

const router = useRouter()
const { user, isLoggedIn } = useAuth()
const { allArticles, getLikeCount, isLikedBy, toggleLike, deleteArticle } = useArticles()
const { isBookmarked, toggleBookmark } = useBookmarks()
const { success, info, warning } = useToast()

const PER_PAGE = 6
const searchQuery = ref('')
const selectedCategory = ref('')
const sortOrder = ref('date')
const currentPage = ref(1)

// External API state
const externalNews = ref([])
const externalLoading = ref(false)
const externalError = ref('')

const categories = computed(() =>
  [...new Set(allArticles.value.map(n => n.category))].sort()
)

const filteredNews = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  let list = allArticles.value.filter(item => {
    const matchCat = !selectedCategory.value || item.category === selectedCategory.value
    if (!q) return matchCat
    return matchCat && (
      item.title.toLowerCase().includes(q) ||
      item.content.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.date.includes(q) ||
      (item.authorName || '').toLowerCase().includes(q)
    )
  })

  if (sortOrder.value === 'likes') {
    list = [...list].sort((a, b) => getLikeCount(b.id) - getLikeCount(a.id))
  }
  return list
})

const totalPages = computed(() => Math.ceil(filteredNews.value.length / PER_PAGE))

const paginatedNews = computed(() => {
  const start = (currentPage.value - 1) * PER_PAGE
  return filteredNews.value.slice(start, start + PER_PAGE)
})

const paginationStart = computed(() => (currentPage.value - 1) * PER_PAGE + 1)
const paginationEnd = computed(() => Math.min(currentPage.value * PER_PAGE, filteredNews.value.length))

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

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-AU', { year: 'numeric', month: 'long', day: 'numeric' })
}

function reset() {
  searchQuery.value = ''
  selectedCategory.value = ''
  sortOrder.value = 'date'
  currentPage.value = 1
}

function handleLike(id) {
  if (!isLoggedIn.value) {
    router.push({ name: 'Login' })
    return
  }
  toggleLike(id, user.value.id)
}

function handleDelete(id) {
  if (confirm('Are you sure you want to delete this article?')) {
    deleteArticle(id)
    warning('Article deleted.')
  }
}

function handleBookmark(id) {
  if (!isLoggedIn.value) { router.push({ name: 'Login' }); return }
  toggleBookmark(id, user.value.id)
  if (isBookmarked(id, user.value.id)) {
    success('Saved to bookmarks!')
  } else {
    info('Removed from bookmarks.')
  }
}

function readingTime(content) {
  const wordCount = (content || '').trim().split(/\s+/).length
  return Math.max(1, Math.round(wordCount / 200))
}

onMounted(async () => {
  externalLoading.value = true
  try {
    const res = await fetch('https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=6')
    if (!res.ok) throw new Error('Network error')
    const data = await res.json()
    externalNews.value = data.hits.filter(h => h.url)
  } catch {
    externalError.value = 'Could not load trending articles. Please check your connection.'
  } finally {
    externalLoading.value = false
  }
})
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 32px;
  flex-wrap: wrap;
}
.page-header__title { font-size: clamp(2rem, 4vw, 3rem); color: var(--clr-ink); }
.page-header__sub { color: var(--clr-muted); font-size: 0.9rem; margin-top: 6px; }

.btn-write {
  padding: 10px 20px;
  background: var(--clr-accent);
  color: #fff;
  border-radius: 99px;
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
  transition: background 0.2s;
  flex-shrink: 0;
}
.btn-write:hover { background: #a93226; }

/* Controls */
.controls {
  display: flex;
  gap: 16px;
  margin-bottom: 36px;
  flex-wrap: wrap;
  align-items: flex-end;
}
.search-wrap {
  flex: 1;
  min-width: 220px;
  position: relative;
  display: flex;
  align-items: center;
}
.search-icon {
  position: absolute;
  left: 14px;
  font-size: 0.9rem;
  pointer-events: none;
}
.search-input {
  width: 100%;
  padding: 11px 40px 11px 38px;
  border: 1.5px solid var(--clr-border);
  border-radius: 99px;
  font-size: 0.9rem;
  background: var(--clr-surface);
  color: var(--clr-ink);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.search-input:focus {
  border-color: var(--clr-accent);
  box-shadow: 0 0 0 3px rgba(192,57,43,0.12);
  outline: none;
}
.search-clear {
  position: absolute;
  right: 12px;
  background: none;
  color: var(--clr-muted);
  font-size: 0.8rem;
  padding: 2px 4px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  transition: color 0.2s;
}
.search-clear:hover { color: var(--clr-ink); }
.filter-wrap { display: flex; flex-direction: column; gap: 4px; }
.filter-label { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--clr-muted); }
.filter-select {
  padding: 11px 16px;
  border: 1.5px solid var(--clr-border);
  border-radius: var(--radius-md);
  font-size: 0.9rem;
  background: var(--clr-surface);
  color: var(--clr-ink);
  min-width: 150px;
  cursor: pointer;
  transition: border-color 0.2s;
  font-family: var(--font-body);
}
.filter-select:focus { border-color: var(--clr-accent); outline: none; }

/* News grid */
.news-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 40px;
}

/* Card */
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
.news-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-card);
}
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
.news-card__footer-left {
  display: flex;
  align-items: center;
  gap: 10px;
}
.news-card__read-more {
  background: none;
  color: var(--clr-accent);
  font-size: 0.82rem;
  font-weight: 600;
  padding: 0;
  transition: text-decoration 0.15s;
}
.news-card__read-more:hover { text-decoration: underline; }
.news-card__reading-time {
  font-size: 0.75rem;
  color: var(--clr-muted);
}

.news-card__actions { display: flex; align-items: center; gap: 6px; }

/* Like button */
.like-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  border-radius: 99px;
  border: 1.5px solid var(--clr-border);
  background: transparent;
  color: var(--clr-muted);
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background 0.2s;
}
.like-btn:hover { border-color: #e74c3c; color: #e74c3c; }
.like-btn--active { border-color: #e74c3c; color: #e74c3c; background: #fdf0ef; }

/* Owner action buttons */
.owner-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px; height: 28px;
  border-radius: 50%;
  border: 1.5px solid var(--clr-border);
  background: transparent;
  font-size: 0.75rem;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
  text-decoration: none;
}
.owner-btn--edit:hover { border-color: var(--clr-accent2); background: rgba(44,62,80,0.08); }
.owner-btn--delete { color: inherit; }
.owner-btn--delete:hover { border-color: #e74c3c; background: #fdf0ef; }

/* List transitions */
.list-enter-active { transition: all 0.3s ease; }
.list-enter-from { opacity: 0; transform: translateY(10px); }

/* Empty state */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--clr-muted);
}
.empty-state__icon { font-size: 2.5rem; margin-bottom: 12px; }
.empty-state__msg { font-size: 1.1rem; margin-bottom: 20px; }
.btn-reset {
  background: var(--clr-ink);
  color: #fff;
  padding: 10px 22px;
  border-radius: 99px;
  font-size: 0.9rem;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-reset:hover { background: var(--clr-accent); }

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
  transition: background 0.15s, border-color 0.15s, color 0.15s;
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
  margin-bottom: 60px;
}

/* External news section */
.ext-section {
  border-top: 2px solid var(--clr-border);
  padding-top: 48px;
}
.ext-section__header { margin-bottom: 24px; }
.ext-section__title { font-size: 1.5rem; color: var(--clr-ink); margin-bottom: 4px; }
.ext-section__sub { font-size: 0.85rem; color: var(--clr-muted); }
.ext-loading { color: var(--clr-muted); font-size: 0.9rem; padding: 20px 0; }
.ext-error { color: #e74c3c; font-size: 0.9rem; }
.ext-list { display: flex; flex-direction: column; gap: 12px; }
.ext-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 20px;
  background: var(--clr-surface);
  border: 1.5px solid var(--clr-border);
  border-radius: var(--radius-md);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.ext-item:hover { border-color: var(--clr-accent2); box-shadow: var(--shadow-card); }
.ext-item__title { font-weight: 600; color: var(--clr-ink); font-size: 0.95rem; line-height: 1.4; }
.ext-item__meta {
  display: flex;
  gap: 16px;
  font-size: 0.78rem;
  color: var(--clr-muted);
}

/* Responsive */
@media (max-width: 1023px) {
  .news-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 640px) {
  .news-grid { grid-template-columns: 1fr; }
  .controls { flex-direction: column; }
  .filter-select { width: 100%; }
  .page-header { flex-direction: column; }
}
</style>
