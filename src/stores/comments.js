import { reactive } from 'vue'

const state = reactive({
  comments: JSON.parse(localStorage.getItem('horizon_comments') || '{}')
})

function persist() {
  localStorage.setItem('horizon_comments', JSON.stringify(state.comments))
}

export function useComments() {
  function getArticleComments(articleId) {
    return [...(state.comments[String(articleId)] || [])].reverse()
  }

  function addComment(articleId, text, author) {
    const key = String(articleId)
    if (!state.comments[key]) state.comments[key] = []
    state.comments[key].push({
      id: crypto.randomUUID(),
      text: text.trim(),
      authorId: author.id,
      authorName: author.username,
      createdAt: new Date().toISOString()
    })
    persist()
  }

  function deleteComment(articleId, commentId, userId, userRole) {
    const key = String(articleId)
    const list = state.comments[key] || []
    const comment = list.find(c => c.id === commentId)
    if (!comment) return
    if (comment.authorId !== userId && userRole !== 'admin') return
    state.comments[key] = list.filter(c => c.id !== commentId)
    persist()
  }

  function getCommentCount(articleId) {
    return (state.comments[String(articleId)] || []).length
  }

  function getAllComments() {
    return Object.entries(state.comments).flatMap(([articleId, comments]) =>
      comments.map(c => ({ ...c, articleId }))
    )
  }

  return { getArticleComments, addComment, deleteComment, getCommentCount, getAllComments }
}
