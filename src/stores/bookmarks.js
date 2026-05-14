import { reactive } from 'vue'

const state = reactive({
  bookmarks: JSON.parse(localStorage.getItem('horizon_bookmarks') || '{}')
})

function persist() {
  localStorage.setItem('horizon_bookmarks', JSON.stringify(state.bookmarks))
}

export function useBookmarks() {
  function isBookmarked(articleId, userId) {
    if (!userId) return false
    return (state.bookmarks[userId] || []).includes(String(articleId))
  }

  function toggleBookmark(articleId, userId) {
    if (!userId) return
    const key = String(articleId)
    const current = state.bookmarks[userId] || []
    state.bookmarks[userId] = current.includes(key)
      ? current.filter(x => x !== key)
      : [...current, key]
    persist()
  }

  function getUserBookmarkIds(userId) {
    return state.bookmarks[userId] || []
  }

  function getBookmarkCount(userId) {
    return (state.bookmarks[userId] || []).length
  }

  return { isBookmarked, toggleBookmark, getUserBookmarkIds, getBookmarkCount }
}
