<template>
  <section class="comments" aria-label="Comments section">
    <h2 class="comments__title">
      Comments
      <span class="comments__count" aria-label="{{ commentList.length }} comments">{{ commentList.length }}</span>
    </h2>

    <!-- Add comment (logged in) -->
    <div v-if="isLoggedIn" class="comment-form">
      <div class="comment-form__avatar" aria-hidden="true">{{ avatarInitial }}</div>
      <form @submit.prevent="handleSubmit" class="comment-form__inner" novalidate>
        <div :class="['field', { 'field--error': !!commentError }]">
          <label class="visually-hidden" :for="'comment-input-' + articleId">Write a comment</label>
          <textarea
            :id="'comment-input-' + articleId"
            v-model="commentText"
            class="field__textarea comment-textarea"
            placeholder="Share your thoughts…"
            rows="3"
            maxlength="1000"
            v-focus
            aria-required="true"
            :aria-describedby="commentError ? 'comment-err-' + articleId : null"
            :aria-invalid="!!commentError"
          ></textarea>
          <div class="field-foot">
            <span
              v-if="commentError"
              :id="'comment-err-' + articleId"
              class="field__error"
              role="alert"
            >{{ commentError }}</span>
            <span class="field__hint">{{ commentText.length }}/1000</span>
          </div>
        </div>
        <div class="comment-form__actions">
          <button
            type="submit"
            class="btn-primary comment-submit"
            :disabled="submitting"
            :aria-busy="submitting"
          >{{ submitting ? 'Posting…' : 'Post Comment' }}</button>
        </div>
      </form>
    </div>

    <!-- Login prompt -->
    <div v-else class="comment-login-prompt">
      <RouterLink to="/login" class="auth-link">Sign in</RouterLink> to join the discussion.
    </div>

    <!-- Empty state -->
    <div v-if="commentList.length === 0" class="comments__empty" aria-live="polite">
      No comments yet. Be the first to share your thoughts!
    </div>

    <!-- Comment list -->
    <TransitionGroup v-else name="comment-list" tag="ul" class="comment-list" aria-label="Comment list">
      <li v-for="comment in commentList" :key="comment.id" class="comment">
        <div class="comment__avatar" aria-hidden="true">{{ comment.authorName[0].toUpperCase() }}</div>
        <div class="comment__body">
          <div class="comment__header">
            <span class="comment__author">@{{ comment.authorName }}</span>
            <time class="comment__date" :datetime="comment.createdAt">{{ formatDate(comment.createdAt) }}</time>
          </div>
          <p class="comment__text">{{ comment.text }}</p>
          <button
            v-if="isLoggedIn && (user?.id === comment.authorId || user?.role === 'admin')"
            class="comment__delete"
            @click="handleDelete(comment.id)"
            :aria-label="'Delete comment by @' + comment.authorName"
          >Delete</button>
        </div>
      </li>
    </TransitionGroup>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuth } from '../stores/auth.js'
import { useComments } from '../stores/comments.js'
import { useToast } from '../plugins/toast.js'

const props = defineProps({
  articleId: { type: [String, Number], required: true }
})

const { user, isLoggedIn } = useAuth()
const { getArticleComments, addComment, deleteComment } = useComments()
const { success } = useToast()

const commentText = ref('')
const commentError = ref('')
const submitting = ref(false)

const commentList = computed(() => getArticleComments(props.articleId))

const avatarInitial = computed(() => (user.value?.username || '?')[0].toUpperCase())

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-AU', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

function validate() {
  const text = commentText.value.trim()
  if (!text) { commentError.value = 'Comment cannot be empty.'; return false }
  if (text.length < 3) { commentError.value = 'Comment must be at least 3 characters.'; return false }
  commentError.value = ''
  return true
}

async function handleSubmit() {
  if (!validate()) return
  submitting.value = true
  await new Promise(r => setTimeout(r, 250))
  addComment(props.articleId, commentText.value, user.value)
  commentText.value = ''
  submitting.value = false
  success('Comment posted!')
}

function handleDelete(commentId) {
  if (!confirm('Delete this comment?')) return
  deleteComment(props.articleId, commentId, user.value?.id, user.value?.role)
}
</script>

<style scoped>
.comments {
  margin-top: 56px;
  padding-top: 40px;
  border-top: 1.5px solid var(--clr-border);
}

.comments__title {
  font-size: 1.3rem;
  color: var(--clr-ink);
  margin-bottom: 28px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.comments__count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 24px;
  padding: 0 8px;
  border-radius: 99px;
  background: var(--clr-border);
  color: var(--clr-muted);
  font-family: var(--font-body);
  font-size: 0.8rem;
  font-weight: 600;
}

.comment-form {
  display: flex;
  gap: 14px;
  margin-bottom: 36px;
  align-items: flex-start;
}

.comment-form__avatar {
  width: 40px; height: 40px;
  border-radius: 50%;
  background: var(--clr-accent2);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 1rem;
  flex-shrink: 0;
  margin-top: 2px;
}

.comment-form__inner { flex: 1; }
.comment-textarea { min-height: 80px; resize: vertical; }

.field-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4px;
  min-height: 20px;
}

.comment-form__actions {
  margin-top: 10px;
  display: flex;
  justify-content: flex-end;
}

.comment-submit { width: auto !important; padding: 9px 20px !important; }

.comment-login-prompt {
  background: var(--clr-surface);
  border: 1.5px solid var(--clr-border);
  border-radius: var(--radius-md);
  padding: 16px 20px;
  font-size: 0.9rem;
  color: var(--clr-muted);
  margin-bottom: 28px;
}

.comments__empty {
  color: var(--clr-muted);
  font-size: 0.9rem;
  padding: 24px 0;
  text-align: center;
}

.comment-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  list-style: none;
  padding: 0;
}

.comment {
  display: flex;
  gap: 14px;
}

.comment__avatar {
  width: 36px; height: 36px;
  border-radius: 50%;
  background: var(--clr-border);
  color: var(--clr-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.9rem;
  flex-shrink: 0;
  margin-top: 2px;
}

.comment__body { flex: 1; }

.comment__header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
  flex-wrap: wrap;
}

.comment__author { font-weight: 600; font-size: 0.88rem; color: var(--clr-accent2); }
.comment__date { font-size: 0.78rem; color: var(--clr-muted); }

.comment__text {
  font-size: 0.92rem;
  color: var(--clr-ink);
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.comment__delete {
  margin-top: 8px;
  font-size: 0.75rem;
  color: var(--clr-muted);
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  text-decoration: underline;
  transition: color 0.2s;
}
.comment__delete:hover { color: #e74c3c; }

.comment-list-enter-active { transition: opacity 0.3s ease, transform 0.3s ease; }
.comment-list-enter-from { opacity: 0; transform: translateY(-8px); }
.comment-list-leave-active { transition: opacity 0.2s ease; }
.comment-list-leave-to { opacity: 0; }
</style>
