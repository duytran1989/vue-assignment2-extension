<template>
  <main class="page-wrapper">
    <div class="container">
      <RouterLink to="/news" class="back-link" aria-label="Back to news list">← Back to News</RouterLink>

      <!-- Not found -->
      <div v-if="!article" class="not-found">
        <p class="not-found__icon" aria-hidden="true">📭</p>
        <h2 class="not-found__title">Article not found</h2>
        <p class="not-found__sub">This article may have been deleted or the link is incorrect.</p>
        <RouterLink to="/news" class="btn-primary" style="display:inline-block;width:auto;margin-top:20px;">Browse Articles</RouterLink>
      </div>

      <!-- Article -->
      <article v-else class="article">
        <!-- Meta row -->
        <div class="article__meta">
          <RouterLink :to="'/category/' + article.category" :class="['tag', 'tag--' + article.category]">
            {{ article.category }}
          </RouterLink>
          <time class="article__date" :datetime="article.date">{{ formatDate(article.date) }}</time>
          <span v-if="article.isUserArticle" class="article__author">by @{{ article.authorName }}</span>
          <span v-else class="article__author">Horizon Editorial</span>
          <span class="article__reading-time" aria-label="Estimated reading time">{{ readingTime }} min read</span>
        </div>

        <!-- Title -->
        <h1 class="article__title">{{ article.title }}</h1>

        <!-- Action bar -->
        <div class="article__actions">
          <button
            class="like-btn"
            :class="{ 'like-btn--active': liked }"
            @click="handleLike"
            :aria-label="(liked ? 'Unlike' : 'Like') + ' this article. ' + likeCount + ' likes total.'"
            :aria-pressed="liked"
          >
            ♥ {{ likeCount }} {{ likeCount === 1 ? 'like' : 'likes' }}
          </button>

          <!-- Bookmark button -->
          <button
            class="bookmark-btn"
            :class="{ 'bookmark-btn--active': bookmarked }"
            @click="handleBookmark"
            :aria-label="(bookmarked ? 'Remove from' : 'Save to') + ' bookmarks'"
            :aria-pressed="bookmarked"
            :title="bookmarked ? 'Remove bookmark' : 'Bookmark this article'"
          >
            {{ bookmarked ? '🔖 Saved' : '🔖 Save' }}
          </button>

          <template v-if="canEdit">
            <RouterLink :to="'/edit/' + article.id" class="btn-secondary action-btn" style="width:auto;">✏ Edit</RouterLink>
            <button class="btn-danger action-btn" style="width:auto;" @click="handleDelete">🗑 Delete</button>
          </template>
        </div>

        <!-- Content -->
        <div class="article__content">
          <p v-for="(paragraph, i) in paragraphs" :key="i">{{ paragraph }}</p>
        </div>

        <!-- Comments section -->
        <CommentSection :article-id="article.id" />
      </article>
    </div>
  </main>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useAuth } from '../stores/auth.js'
import { useArticles } from '../stores/articles.js'
import { useBookmarks } from '../stores/bookmarks.js'
import { useToast } from '../plugins/toast.js'
import CommentSection from '../components/CommentSection.vue'

const route = useRoute()
const router = useRouter()
const { user, isLoggedIn } = useAuth()
const { getById, getLikeCount, isLikedBy, toggleLike, deleteArticle } = useArticles()
const { isBookmarked, toggleBookmark } = useBookmarks()
const { success, info } = useToast()

const article = computed(() => getById(route.params.id))
const likeCount = computed(() => getLikeCount(route.params.id))
const liked = computed(() => isLikedBy(route.params.id, user.value?.id))
const bookmarked = computed(() => isBookmarked(route.params.id, user.value?.id))

const canEdit = computed(() => {
  if (!isLoggedIn.value || !article.value?.isUserArticle) return false
  return user.value?.id === article.value?.authorId || user.value?.role === 'admin'
})

const paragraphs = computed(() => {
  if (!article.value?.content) return []
  return article.value.content.split('\n').filter(p => p.trim())
})

const readingTime = computed(() => {
  const wordCount = (article.value?.content || '').trim().split(/\s+/).length
  return Math.max(1, Math.round(wordCount / 200))
})

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-AU', { year: 'numeric', month: 'long', day: 'numeric' })
}

function handleLike() {
  if (!isLoggedIn.value) { router.push({ name: 'Login' }); return }
  toggleLike(route.params.id, user.value.id)
}

function handleBookmark() {
  if (!isLoggedIn.value) { router.push({ name: 'Login' }); return }
  toggleBookmark(route.params.id, user.value.id)
  // isBookmarked.value now reflects the NEW state after the toggle
  if (isBookmarked.value) {
    success('Article saved to bookmarks!')
  } else {
    info('Removed from bookmarks.')
  }
}

function handleDelete() {
  if (!confirm('Are you sure you want to delete this article? This cannot be undone.')) return
  deleteArticle(article.value.id)
  success('Article deleted.')
  router.push({ name: 'News' })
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
  margin-bottom: 36px;
  transition: color 0.2s;
}
.back-link:hover { color: var(--clr-accent); }

/* Not found */
.not-found {
  text-align: center;
  padding: 60px 20px;
  color: var(--clr-muted);
}
.not-found__icon { font-size: 3rem; margin-bottom: 16px; }
.not-found__title { font-size: 1.5rem; color: var(--clr-ink); margin-bottom: 8px; }
.not-found__sub { font-size: 0.95rem; }

/* Article */
.article { max-width: 740px; }

.article__meta {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}
.article__date { font-size: 0.85rem; color: var(--clr-muted); }
.article__author { font-size: 0.85rem; color: var(--clr-accent2); font-weight: 600; }
.article__reading-time {
  font-size: 0.82rem;
  color: var(--clr-muted);
  padding: 2px 10px;
  border-radius: 99px;
  background: var(--clr-border);
}

.article__title {
  font-size: clamp(1.75rem, 4vw, 2.75rem);
  line-height: 1.2;
  color: var(--clr-ink);
  margin-bottom: 24px;
}

.article__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 40px;
  padding-bottom: 32px;
  border-bottom: 1.5px solid var(--clr-border);
}
.action-btn { width: auto !important; padding: 8px 16px !important; }

.article__content { line-height: 1.85; color: var(--clr-ink); }
.article__content p { margin-bottom: 1.4em; font-size: 1.05rem; }

/* Like button */
.like-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 18px;
  border-radius: 99px;
  border: 1.5px solid var(--clr-border);
  background: transparent;
  color: var(--clr-muted);
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background 0.2s;
}
.like-btn:hover { border-color: #e74c3c; color: #e74c3c; }
.like-btn--active { border-color: #e74c3c; color: #e74c3c; background: #fdf0ef; }

@media (max-width: 640px) {
  .article__title { font-size: 1.6rem; }
}
</style>
