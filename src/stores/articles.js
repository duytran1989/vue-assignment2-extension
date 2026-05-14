import { reactive, computed } from 'vue'
import staticNews from '../data/news.json'

const state = reactive({
  userArticles: JSON.parse(localStorage.getItem('horizon_articles') || '[]'),
  likes: JSON.parse(localStorage.getItem('horizon_likes') || '{}')
})

function persist() {
  localStorage.setItem('horizon_articles', JSON.stringify(state.userArticles))
}
function persistLikes() {
  localStorage.setItem('horizon_likes', JSON.stringify(state.likes))
}

export function useArticles() {
  const allArticles = computed(() =>
    [...staticNews, ...state.userArticles].sort((a, b) => new Date(b.date) - new Date(a.date))
  )

  function getById(id) {
    return allArticles.value.find(a => String(a.id) === String(id)) || null
  }

  function getLikeCount(id) {
    let count = 0
    for (const uid in state.likes) {
      if (state.likes[uid].includes(String(id))) count++
    }
    return count
  }

  function isLikedBy(articleId, userId) {
    if (!userId) return false
    return (state.likes[userId] || []).includes(String(articleId))
  }

  function toggleLike(articleId, userId) {
    if (!userId) return
    const key = String(articleId)
    const current = state.likes[userId] || []
    state.likes[userId] = current.includes(key)
      ? current.filter(x => x !== key)
      : [...current, key]
    persistLikes()
  }

  function createArticle({ title, content, category }, authorId, authorName) {
    const article = {
      id: crypto.randomUUID(),
      title,
      content,
      category,
      date: new Date().toISOString().split('T')[0],
      authorId,
      authorName,
      isUserArticle: true
    }
    state.userArticles.unshift(article)
    persist()
    return article
  }

  function updateArticle(id, { title, content, category }) {
    const idx = state.userArticles.findIndex(a => a.id === id)
    if (idx === -1) return false
    state.userArticles[idx] = { ...state.userArticles[idx], title, content, category }
    persist()
    return true
  }

  function deleteArticle(id) {
    state.userArticles = state.userArticles.filter(a => a.id !== id)
    persist()
  }

  function getUserArticles(userId) {
    return state.userArticles.filter(a => a.authorId === userId)
  }

  function getUserLikedArticles(userId) {
    const likedIds = state.likes[userId] || []
    return allArticles.value.filter(a => likedIds.includes(String(a.id)))
  }

  return {
    allArticles,
    getById,
    getLikeCount,
    isLikedBy,
    toggleLike,
    createArticle,
    updateArticle,
    deleteArticle,
    getUserArticles,
    getUserLikedArticles
  }
}
