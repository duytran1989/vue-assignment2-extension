<template>
  <main class="page-wrapper">
    <div class="container">

      <!-- Access denied -->
      <div v-if="!isAdmin" class="access-denied">
        <p class="access-denied__icon" aria-hidden="true">🔒</p>
        <h2 class="access-denied__title">Access Restricted</h2>
        <p class="access-denied__sub">This area is for administrators only.</p>
        <RouterLink to="/" class="btn-primary" style="display:inline-block;width:auto;margin-top:24px;">Go Home</RouterLink>
      </div>

      <template v-else>
        <!-- Header -->
        <div class="page-header">
          <div>
            <h1 class="page-header__title">Admin Dashboard</h1>
            <p class="page-header__sub">Platform overview and content management</p>
          </div>
          <span class="admin-badge" aria-label="Administrator">⭐ Administrator</span>
        </div>

        <!-- Stats -->
        <div class="admin-stats" role="list" aria-label="Platform statistics">
          <div class="stat-card" role="listitem">
            <span class="stat-card__num">{{ allUsers.length }}</span>
            <span class="stat-card__label">Total users</span>
          </div>
          <div class="stat-card" role="listitem">
            <span class="stat-card__num">{{ allArticles.length }}</span>
            <span class="stat-card__label">Total articles</span>
          </div>
          <div class="stat-card" role="listitem">
            <span class="stat-card__num">{{ totalLikes }}</span>
            <span class="stat-card__label">Total likes</span>
          </div>
          <div class="stat-card" role="listitem">
            <span class="stat-card__num">{{ totalComments }}</span>
            <span class="stat-card__label">Total comments</span>
          </div>
        </div>

        <!-- Users section -->
        <section class="admin-section" aria-label="User management">
          <h2 class="admin-section__title">Registered Users</h2>

          <div v-if="allUsers.length === 0" class="empty-msg">No registered users yet.</div>

          <div v-else class="table-wrap">
            <table class="data-table" aria-label="All registered users">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Username</th>
                  <th scope="col">Email</th>
                  <th scope="col">Role</th>
                  <th scope="col">Joined</th>
                  <th scope="col">Articles</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(u, idx) in allUsers" :key="u.id" :class="{ 'row--self': u.id === user?.id }">
                  <td class="table-num">{{ idx + 1 }}</td>
                  <td class="table-bold">
                    @{{ u.username }}
                    <span v-if="u.id === user?.id" class="self-badge">you</span>
                  </td>
                  <td class="table-muted">{{ u.email }}</td>
                  <td>
                    <span class="badge" :class="u.role === 'admin' ? 'badge--admin' : 'badge--user'">
                      {{ u.role === 'admin' ? '⭐ Admin' : '👤 Member' }}
                    </span>
                  </td>
                  <td class="table-muted">{{ formatDate(u.createdAt) }}</td>
                  <td class="table-muted">{{ getUserArticleCount(u.id) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- Articles section -->
        <section class="admin-section" aria-label="Article management">
          <div class="admin-section__header">
            <h2 class="admin-section__title">All Articles</h2>
            <div class="admin-search-wrap">
              <label class="visually-hidden" for="admin-article-search">Search articles</label>
              <input
                id="admin-article-search"
                v-model="articleSearch"
                type="search"
                placeholder="Search by title, author, category…"
                class="admin-search"
                aria-label="Search articles"
                @input="articlePage = 1"
              />
            </div>
          </div>

          <p class="admin-result-count">
            Showing {{ paginatedArticles.length }} of {{ filteredArticles.length }} articles
          </p>

          <div class="table-wrap">
            <table class="data-table" aria-label="All articles">
              <thead>
                <tr>
                  <th scope="col">Title</th>
                  <th scope="col">Category</th>
                  <th scope="col">Author</th>
                  <th scope="col">Date</th>
                  <th scope="col">Likes</th>
                  <th scope="col">Comments</th>
                  <th scope="col"><span class="visually-hidden">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="article in paginatedArticles" :key="article.id">
                  <td class="table-title">
                    <RouterLink :to="'/article/' + article.id" class="table-link">{{ article.title }}</RouterLink>
                  </td>
                  <td>
                    <span :class="['tag', 'tag--' + article.category]">{{ article.category }}</span>
                  </td>
                  <td class="table-muted">
                    <span v-if="article.isUserArticle">@{{ article.authorName }}</span>
                    <span v-else class="static-label">Editorial</span>
                  </td>
                  <td class="table-muted">{{ formatDate(article.date) }}</td>
                  <td class="table-muted">♥ {{ getLikeCount(article.id) }}</td>
                  <td class="table-muted">💬 {{ getCommentCount(article.id) }}</td>
                  <td class="table-actions">
                    <template v-if="article.isUserArticle">
                      <RouterLink :to="'/edit/' + article.id" class="owner-btn owner-btn--edit" title="Edit article">✏</RouterLink>
                      <button class="owner-btn owner-btn--delete" @click="handleDelete(article.id)" title="Delete article">🗑</button>
                    </template>
                    <span v-else class="static-label" style="font-size:0.75rem;">static</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-if="filteredArticles.length === 0" class="empty-msg">No articles match your search.</div>

          <!-- Admin article pagination -->
          <nav v-if="articleTotalPages > 1" class="pagination" aria-label="Article list pagination" style="margin-top:20px;">
            <button class="pag-btn" :disabled="articlePage === 1" @click="articlePage--">← Prev</button>
            <button
              v-for="p in articlePageButtons"
              :key="p"
              class="pag-btn pag-btn--num"
              :class="{ 'pag-btn--active': p === articlePage, 'pag-btn--ellipsis': p === '…' }"
              :disabled="p === '…'"
              @click="p !== '…' && (articlePage = p)"
              :aria-current="p === articlePage ? 'page' : null"
            >{{ p }}</button>
            <button class="pag-btn" :disabled="articlePage === articleTotalPages" @click="articlePage++">Next →</button>
          </nav>
        </section>

      </template>
    </div>
  </main>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuth } from '../stores/auth.js'
import { useArticles } from '../stores/articles.js'
import { useComments } from '../stores/comments.js'

const { user } = useAuth()
const { allArticles, getLikeCount, deleteArticle } = useArticles()
const { getCommentCount, getAllComments } = useComments()

const isAdmin = computed(() => user.value?.role === 'admin')

const allUsers = computed(() =>
  JSON.parse(localStorage.getItem('horizon_users') || '[]')
)

const totalLikes = computed(() =>
  allArticles.value.reduce((sum, a) => sum + getLikeCount(a.id), 0)
)

const totalComments = computed(() => getAllComments().length)

const articleSearch = ref('')
const articlePage = ref(1)
const ADMIN_PER_PAGE = 10

const filteredArticles = computed(() => {
  const q = articleSearch.value.toLowerCase().trim()
  if (!q) return allArticles.value
  return allArticles.value.filter(a =>
    a.title.toLowerCase().includes(q) ||
    (a.authorName || '').toLowerCase().includes(q) ||
    a.category.toLowerCase().includes(q)
  )
})

const articleTotalPages = computed(() => Math.ceil(filteredArticles.value.length / ADMIN_PER_PAGE))

const paginatedArticles = computed(() => {
  const start = (articlePage.value - 1) * ADMIN_PER_PAGE
  return filteredArticles.value.slice(start, start + ADMIN_PER_PAGE)
})

const articlePageButtons = computed(() => {
  const total = articleTotalPages.value
  const cur = articlePage.value
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = [1]
  if (cur > 3) pages.push('…')
  for (let p = Math.max(2, cur - 1); p <= Math.min(total - 1, cur + 1); p++) pages.push(p)
  if (cur < total - 2) pages.push('…')
  pages.push(total)
  return pages
})

function getUserArticleCount(userId) {
  return allArticles.value.filter(a => a.isUserArticle && a.authorId === userId).length
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-AU', { year: 'numeric', month: 'short', day: 'numeric' })
}

function handleDelete(id) {
  if (confirm('Delete this article? This cannot be undone.')) {
    deleteArticle(id)
  }
}
</script>

<style scoped>
/* Access denied */
.access-denied {
  text-align: center;
  padding: 80px 20px;
  color: var(--clr-muted);
}
.access-denied__icon { font-size: 3rem; margin-bottom: 16px; }
.access-denied__title { font-size: 1.6rem; color: var(--clr-ink); margin-bottom: 8px; }
.access-denied__sub { font-size: 0.95rem; }

/* Header */
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 32px;
  flex-wrap: wrap;
}
.page-header__title { font-size: clamp(2rem, 4vw, 2.8rem); color: var(--clr-ink); }
.page-header__sub { color: var(--clr-muted); font-size: 0.9rem; margin-top: 6px; }

.admin-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 99px;
  background: rgba(192,57,43,0.1);
  color: var(--clr-accent);
  font-size: 0.85rem;
  font-weight: 600;
  flex-shrink: 0;
}

/* Stats */
.admin-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 48px;
}
.stat-card {
  background: var(--clr-surface);
  border: 1.5px solid var(--clr-border);
  border-radius: var(--radius-lg);
  padding: 24px;
  text-align: center;
}
.stat-card__num {
  display: block;
  font-family: var(--font-display);
  font-size: 2rem;
  color: var(--clr-accent);
  margin-bottom: 4px;
}
.stat-card__label { font-size: 0.82rem; color: var(--clr-muted); font-weight: 500; }

/* Sections */
.admin-section { margin-bottom: 56px; }
.admin-section__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}
.admin-section__title { font-size: 1.35rem; color: var(--clr-ink); margin-bottom: 20px; }
.admin-section__header .admin-section__title { margin-bottom: 0; }

.admin-result-count { font-size: 0.82rem; color: var(--clr-muted); margin-bottom: 16px; }

.admin-search-wrap { flex-shrink: 0; }
.admin-search {
  padding: 9px 16px;
  border: 1.5px solid var(--clr-border);
  border-radius: var(--radius-md);
  font-size: 0.88rem;
  font-family: var(--font-body);
  background: var(--clr-surface);
  color: var(--clr-ink);
  min-width: 260px;
  transition: border-color 0.2s;
}
.admin-search:focus { border-color: var(--clr-accent); outline: none; }

/* Table */
.table-wrap { overflow-x: auto; border-radius: var(--radius-md); }
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}
.data-table th {
  text-align: left;
  padding: 10px 14px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--clr-muted);
  border-bottom: 2px solid var(--clr-border);
  background: var(--clr-bg);
  white-space: nowrap;
}
.data-table td {
  padding: 13px 14px;
  border-bottom: 1px solid var(--clr-border);
  vertical-align: middle;
}
.data-table tbody tr:hover { background: rgba(0,0,0,0.015); }
.row--self td { background: rgba(192,57,43,0.03); }

.table-num { color: var(--clr-muted); font-size: 0.8rem; width: 40px; }
.table-bold { font-weight: 600; color: var(--clr-ink); }
.table-muted { color: var(--clr-muted); }
.table-title { max-width: 260px; }
.table-link { color: var(--clr-ink); font-weight: 500; }
.table-link:hover { color: var(--clr-accent); text-decoration: underline; }
.table-actions { display: flex; gap: 6px; align-items: center; }
.static-label { font-size: 0.78rem; color: var(--clr-muted); }

.self-badge {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 99px;
  background: rgba(192,57,43,0.1);
  color: var(--clr-accent);
  font-size: 0.65rem;
  font-weight: 700;
  margin-left: 6px;
  vertical-align: middle;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

/* Badges */
.badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 600;
}
.badge--admin { background: rgba(192,57,43,0.1); color: var(--clr-accent); }
.badge--user { background: rgba(44,62,80,0.1); color: var(--clr-accent2); }

/* Owner buttons */
.owner-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px; height: 30px;
  border-radius: 50%;
  border: 1.5px solid var(--clr-border);
  background: transparent;
  font-size: 0.78rem;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
  text-decoration: none;
  color: inherit;
}
.owner-btn--edit:hover { border-color: var(--clr-accent2); background: rgba(44,62,80,0.08); }
.owner-btn--delete:hover { border-color: #e74c3c; background: #fdf0ef; }

/* Empty */
.empty-msg {
  padding: 32px 0;
  color: var(--clr-muted);
  font-size: 0.95rem;
}

/* Pagination */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-wrap: wrap;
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

/* Responsive */
@media (max-width: 1023px) {
  .admin-stats { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 640px) {
  .admin-stats { grid-template-columns: 1fr; }
  .admin-search { min-width: unset; width: 100%; }
  .admin-section__header { flex-direction: column; align-items: flex-start; }
}
</style>
