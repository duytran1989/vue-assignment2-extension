<template>
  <main class="page-wrapper">
    <div class="container">

      <!-- Profile header -->
      <div class="profile-header">
        <div class="profile-avatar" aria-hidden="true">{{ avatarInitial }}</div>
        <div class="profile-info">
          <h1 class="profile-name">@{{ user?.username }}</h1>
          <p class="profile-email">{{ user?.email }}</p>
          <div class="profile-badges">
            <span class="badge" :class="user?.role === 'admin' ? 'badge--admin' : 'badge--user'">
              {{ user?.role === 'admin' ? '⭐ Admin' : '👤 Member' }}
            </span>
            <span class="badge badge--date">Joined {{ joinDate }}</span>
          </div>
        </div>
        <RouterLink v-if="user?.role === 'admin'" to="/admin" class="btn-admin-link">
          ⭐ Admin Dashboard →
        </RouterLink>
      </div>

      <!-- Stats row -->
      <div class="stats-row" role="list" aria-label="Profile statistics">
        <div class="stat-card" role="listitem">
          <span class="stat-card__num">{{ myArticles.length }}</span>
          <span class="stat-card__label">Articles written</span>
        </div>
        <div class="stat-card" role="listitem">
          <span class="stat-card__num">{{ likedArticles.length }}</span>
          <span class="stat-card__label">Articles liked</span>
        </div>
        <div class="stat-card" role="listitem">
          <span class="stat-card__num">{{ totalLikesReceived }}</span>
          <span class="stat-card__label">Likes received</span>
        </div>
        <div class="stat-card" role="listitem">
          <span class="stat-card__num">{{ bookmarkCount }}</span>
          <span class="stat-card__label">Bookmarks</span>
        </div>
      </div>

      <!-- Tab navigation -->
      <div class="tabs" role="tablist" aria-label="Profile sections">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="tab-btn"
          :class="{ 'tab-btn--active': activeTab === tab.id }"
          role="tab"
          :aria-selected="activeTab === tab.id"
          :id="'tab-' + tab.id"
          :aria-controls="'tabpanel-' + tab.id"
          @click="activeTab = tab.id"
        >{{ tab.label }}</button>
      </div>

      <!-- My Articles tab -->
      <div
        v-show="activeTab === 'articles'"
        id="tabpanel-articles"
        role="tabpanel"
        aria-labelledby="tab-articles"
        class="tab-panel"
      >
        <div class="profile-section__header">
          <h2 class="profile-section__title">My Articles</h2>
          <RouterLink to="/create" class="btn-write-sm">+ Write New</RouterLink>
        </div>

        <div v-if="myArticles.length === 0" class="empty-msg">
          <p>You haven't written any articles yet.</p>
          <RouterLink to="/create" class="auth-link">Write your first article →</RouterLink>
        </div>

        <div v-else class="articles-table-wrap">
          <table class="articles-table" aria-label="Your published articles">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Category</th>
                <th scope="col">Date</th>
                <th scope="col">Likes</th>
                <th scope="col">Comments</th>
                <th scope="col"><span class="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="article in myArticles" :key="article.id">
                <td>
                  <RouterLink :to="'/article/' + article.id" class="table-link">{{ article.title }}</RouterLink>
                </td>
                <td>
                  <span :class="['tag', 'tag--' + article.category]">{{ article.category }}</span>
                </td>
                <td class="table-muted">{{ formatDate(article.date) }}</td>
                <td class="table-muted">♥ {{ getLikeCount(article.id) }}</td>
                <td class="table-muted">💬 {{ getCommentCount(article.id) }}</td>
                <td class="table-actions">
                  <RouterLink :to="'/edit/' + article.id" class="owner-btn owner-btn--edit" title="Edit">✏</RouterLink>
                  <button class="owner-btn owner-btn--delete" @click="handleDelete(article.id)" title="Delete">🗑</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Liked Articles tab -->
      <div
        v-show="activeTab === 'liked'"
        id="tabpanel-liked"
        role="tabpanel"
        aria-labelledby="tab-liked"
        class="tab-panel"
      >
        <h2 class="profile-section__title" style="margin-bottom:20px;">Articles I Liked</h2>

        <div v-if="likedArticles.length === 0" class="empty-msg">
          <p>You haven't liked any articles yet.</p>
          <RouterLink to="/news" class="auth-link">Browse articles →</RouterLink>
        </div>

        <div v-else class="liked-grid">
          <RouterLink
            v-for="article in likedArticles"
            :key="article.id"
            :to="'/article/' + article.id"
            class="liked-card"
          >
            <span :class="['tag', 'tag--' + article.category]" style="margin-bottom:8px;">{{ article.category }}</span>
            <p class="liked-card__title">{{ article.title }}</p>
            <p class="liked-card__date">{{ formatDate(article.date) }}</p>
          </RouterLink>
        </div>
      </div>

      <!-- Bookmarks tab -->
      <div
        v-show="activeTab === 'bookmarks'"
        id="tabpanel-bookmarks"
        role="tabpanel"
        aria-labelledby="tab-bookmarks"
        class="tab-panel"
      >
        <div class="profile-section__header">
          <h2 class="profile-section__title">Saved Articles</h2>
          <RouterLink to="/bookmarks" class="btn-write-sm" style="background:var(--clr-accent2);">View all →</RouterLink>
        </div>

        <div v-if="bookmarkedArticles.length === 0" class="empty-msg">
          <p>No bookmarks yet.</p>
          <RouterLink to="/news" class="auth-link">Browse articles and save some →</RouterLink>
        </div>

        <div v-else class="liked-grid">
          <RouterLink
            v-for="article in bookmarkedArticles"
            :key="article.id"
            :to="'/article/' + article.id"
            class="liked-card"
          >
            <span :class="['tag', 'tag--' + article.category]" style="margin-bottom:8px;">{{ article.category }}</span>
            <p class="liked-card__title">{{ article.title }}</p>
            <p class="liked-card__date">{{ formatDate(article.date) }}</p>
          </RouterLink>
        </div>
      </div>

    </div>
  </main>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuth } from '../stores/auth.js'
import { useArticles } from '../stores/articles.js'
import { useBookmarks } from '../stores/bookmarks.js'
import { useComments } from '../stores/comments.js'
import { useToast } from '../plugins/toast.js'

const { user } = useAuth()
const { allArticles, getLikeCount, deleteArticle, getUserLikedArticles } = useArticles()
const { getUserBookmarkIds, getBookmarkCount } = useBookmarks()
const { getCommentCount } = useComments()
const { warning } = useToast()

const activeTab = ref('articles')

const tabs = [
  { id: 'articles', label: 'My Articles' },
  { id: 'liked', label: 'Liked' },
  { id: 'bookmarks', label: 'Bookmarks' }
]

const myArticles = computed(() =>
  allArticles.value.filter(a => a.isUserArticle && a.authorId === user.value?.id)
)

const likedArticles = computed(() => getUserLikedArticles(user.value?.id))

const bookmarkedArticles = computed(() => {
  const ids = getUserBookmarkIds(user.value?.id)
  return allArticles.value.filter(a => ids.includes(String(a.id)))
})

const bookmarkCount = computed(() => getBookmarkCount(user.value?.id))

const totalLikesReceived = computed(() =>
  myArticles.value.reduce((sum, a) => sum + getLikeCount(a.id), 0)
)

const avatarInitial = computed(() =>
  (user.value?.username || '?')[0].toUpperCase()
)

const joinDate = computed(() => {
  const users = JSON.parse(localStorage.getItem('horizon_users') || '[]')
  const found = users.find(u => u.id === user.value?.id)
  if (!found?.createdAt) return 'Unknown'
  return new Date(found.createdAt).toLocaleDateString('en-AU', { year: 'numeric', month: 'long' })
})

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-AU', { year: 'numeric', month: 'short', day: 'numeric' })
}

function handleDelete(id) {
  if (confirm('Are you sure you want to delete this article? This cannot be undone.')) {
    deleteArticle(id)
    warning('Article deleted.')
  }
}
</script>

<style scoped>
/* Profile header */
.profile-header {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 40px;
  flex-wrap: wrap;
}
.profile-avatar {
  width: 80px; height: 80px;
  border-radius: 50%;
  background: var(--clr-accent2);
  color: #fff;
  font-family: var(--font-display);
  font-size: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.profile-info { flex: 1; }
.profile-name { font-size: 1.75rem; color: var(--clr-ink); margin-bottom: 4px; }
.profile-email { color: var(--clr-muted); font-size: 0.9rem; margin-bottom: 12px; }
.profile-badges { display: flex; gap: 8px; flex-wrap: wrap; }

.btn-admin-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 18px;
  border-radius: 99px;
  background: rgba(192,57,43,0.1);
  color: var(--clr-accent);
  font-size: 0.85rem;
  font-weight: 600;
  border: 1.5px solid rgba(192,57,43,0.2);
  transition: background 0.2s;
  white-space: nowrap;
  flex-shrink: 0;
}
.btn-admin-link:hover { background: rgba(192,57,43,0.18); }

.badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 99px;
  font-size: 0.78rem;
  font-weight: 600;
}
.badge--admin { background: rgba(192,57,43,0.1); color: var(--clr-accent); }
.badge--user { background: rgba(44,62,80,0.1); color: var(--clr-accent2); }
.badge--date { background: var(--clr-border); color: var(--clr-muted); }

/* Stats */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 36px;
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

/* Tabs */
.tabs {
  display: flex;
  gap: 4px;
  border-bottom: 2px solid var(--clr-border);
  margin-bottom: 32px;
}
.tab-btn {
  padding: 10px 20px;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
  font-family: var(--font-body);
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--clr-muted);
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s;
}
.tab-btn:hover { color: var(--clr-ink); }
.tab-btn--active { color: var(--clr-accent); border-bottom-color: var(--clr-accent); }

.tab-panel { padding-bottom: 40px; }

/* Section header */
.profile-section__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}
.profile-section__title { font-size: 1.35rem; color: var(--clr-ink); }

.btn-write-sm {
  padding: 8px 16px;
  background: var(--clr-accent);
  color: #fff;
  border-radius: 99px;
  font-size: 0.85rem;
  font-weight: 600;
  transition: background 0.2s;
  white-space: nowrap;
}
.btn-write-sm:hover { filter: brightness(0.9); }

.empty-msg {
  padding: 32px 0;
  color: var(--clr-muted);
  font-size: 0.95rem;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* Articles table */
.articles-table-wrap { overflow-x: auto; }
.articles-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}
.articles-table th {
  text-align: left;
  padding: 10px 14px;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--clr-muted);
  border-bottom: 2px solid var(--clr-border);
  background: var(--clr-bg);
}
.articles-table td {
  padding: 14px;
  border-bottom: 1px solid var(--clr-border);
  vertical-align: middle;
}
.articles-table tbody tr:hover { background: rgba(0,0,0,0.015); }
.table-link { color: var(--clr-ink); font-weight: 500; }
.table-link:hover { color: var(--clr-accent); text-decoration: underline; }
.table-muted { color: var(--clr-muted); }
.table-actions { display: flex; gap: 6px; }

.owner-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px; height: 30px;
  border-radius: 50%;
  border: 1.5px solid var(--clr-border);
  background: transparent;
  font-size: 0.8rem;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
  text-decoration: none;
  color: inherit;
}
.owner-btn--edit:hover { border-color: var(--clr-accent2); background: rgba(44,62,80,0.08); }
.owner-btn--delete:hover { border-color: #e74c3c; background: #fdf0ef; }

/* Liked/bookmarks grid */
.liked-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.liked-card {
  background: var(--clr-surface);
  border: 1.5px solid var(--clr-border);
  border-radius: var(--radius-md);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.liked-card:hover { border-color: var(--clr-accent); box-shadow: var(--shadow-card); }
.liked-card__title {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--clr-ink);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.liked-card__date { font-size: 0.75rem; color: var(--clr-muted); margin-top: 4px; }

/* Responsive */
@media (max-width: 1023px) {
  .stats-row { grid-template-columns: repeat(2, 1fr); }
  .liked-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 640px) {
  .stats-row { grid-template-columns: repeat(2, 1fr); }
  .liked-grid { grid-template-columns: 1fr; }
  .profile-header { flex-direction: column; text-align: center; align-items: center; }
  .profile-info { text-align: center; }
  .profile-badges { justify-content: center; }
  .tabs { overflow-x: auto; }
  .tab-btn { white-space: nowrap; }
}
</style>
