<template>
  <main class="page-wrapper">
    <div class="container">

      <!-- Header -->
      <div class="page-header">
        <div>
          <h1 class="page-header__title">Bookmarks</h1>
          <p class="page-header__sub">
            {{ bookmarkedArticles.length }} saved article{{ bookmarkedArticles.length !== 1 ? 's' : '' }}
          </p>
        </div>
        <RouterLink to="/news" class="btn-browse">Browse articles</RouterLink>
      </div>

      <!-- Empty state -->
      <div v-if="bookmarkedArticles.length === 0" class="empty-state">
        <p class="empty-state__icon" aria-hidden="true">🔖</p>
        <p class="empty-state__msg">No bookmarks yet.</p>
        <p class="empty-state__hint">Click the 🔖 button on any article to save it here.</p>
        <RouterLink to="/news" class="btn-primary" style="display:inline-block;width:auto;margin-top:20px;">Browse Articles</RouterLink>
      </div>

      <!-- Bookmarks grid -->
      <TransitionGroup v-else name="bm-list" tag="div" class="bm-grid" aria-label="Saved articles">
        <article v-for="article in bookmarkedArticles" :key="article.id" class="bm-card">
          <div class="bm-card__meta">
            <span :class="['tag', 'tag--' + article.category]">{{ article.category }}</span>
            <time class="bm-card__date" :datetime="article.date">{{ formatDate(article.date) }}</time>
          </div>

          <h2 class="bm-card__title">{{ article.title }}</h2>
          <p class="bm-card__excerpt">{{ article.content }}</p>

          <div class="bm-card__footer">
            <RouterLink :to="'/article/' + article.id" class="bm-read-more">Read more →</RouterLink>
            <div class="bm-card__actions">
              <span class="bm-likes">♥ {{ getLikeCount(article.id) }}</span>
              <button
                class="bm-remove-btn"
                @click="handleRemove(article.id)"
                :aria-label="'Remove \'' + article.title + '\' from bookmarks'"
                title="Remove bookmark"
              >🔖 Remove</button>
            </div>
          </div>
        </article>
      </TransitionGroup>

    </div>
  </main>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuth } from '../stores/auth.js'
import { useArticles } from '../stores/articles.js'
import { useBookmarks } from '../stores/bookmarks.js'

const { user } = useAuth()
const { allArticles, getLikeCount } = useArticles()
const { getUserBookmarkIds, toggleBookmark } = useBookmarks()

const bookmarkedArticles = computed(() => {
  const ids = getUserBookmarkIds(user.value?.id)
  return allArticles.value.filter(a => ids.includes(String(a.id)))
})

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-AU', {
    year: 'numeric', month: 'long', day: 'numeric'
  })
}

function handleRemove(articleId) {
  toggleBookmark(articleId, user.value?.id)
}
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 36px;
  flex-wrap: wrap;
}
.page-header__title { font-size: clamp(2rem, 4vw, 3rem); color: var(--clr-ink); }
.page-header__sub { color: var(--clr-muted); font-size: 0.9rem; margin-top: 6px; }

.btn-browse {
  padding: 10px 20px;
  background: transparent;
  color: var(--clr-ink);
  border: 1.5px solid var(--clr-border);
  border-radius: 99px;
  font-size: 0.9rem;
  font-weight: 500;
  white-space: nowrap;
  transition: background 0.2s, border-color 0.2s;
  flex-shrink: 0;
}
.btn-browse:hover { background: var(--clr-border); }

/* Empty state */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--clr-muted);
}
.empty-state__icon { font-size: 2.8rem; margin-bottom: 12px; }
.empty-state__msg { font-size: 1.15rem; color: var(--clr-ink); margin-bottom: 8px; }
.empty-state__hint { font-size: 0.9rem; }

/* Bookmarks grid */
.bm-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.bm-card {
  background: var(--clr-surface);
  border: 1.5px solid var(--clr-border);
  border-radius: var(--radius-lg);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: transform 0.2s, box-shadow 0.2s;
}
.bm-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-card);
}

.bm-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.bm-card__date { font-size: 0.78rem; color: var(--clr-muted); }

.bm-card__title {
  font-family: var(--font-display);
  font-size: 1.1rem;
  line-height: 1.3;
  color: var(--clr-ink);
  flex: 1;
}

.bm-card__excerpt {
  font-size: 0.88rem;
  color: var(--clr-muted);
  line-height: 1.65;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.bm-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  flex-wrap: wrap;
}

.bm-read-more {
  color: var(--clr-accent);
  font-size: 0.82rem;
  font-weight: 600;
}
.bm-read-more:hover { text-decoration: underline; }

.bm-card__actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.bm-likes {
  font-size: 0.82rem;
  color: var(--clr-muted);
}

.bm-remove-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  border-radius: 99px;
  border: 1.5px solid var(--clr-border);
  background: transparent;
  color: var(--clr-muted);
  font-size: 0.78rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background 0.2s;
}
.bm-remove-btn:hover {
  border-color: var(--clr-accent);
  color: var(--clr-accent);
  background: rgba(192,57,43,0.06);
}

/* Transitions */
.bm-list-enter-active { transition: all 0.3s ease; }
.bm-list-enter-from { opacity: 0; transform: translateY(10px); }
.bm-list-leave-active { transition: all 0.25s ease; }
.bm-list-leave-to { opacity: 0; transform: scale(0.95); }

/* Responsive */
@media (max-width: 1023px) { .bm-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px) { .bm-grid { grid-template-columns: 1fr; } }
</style>
