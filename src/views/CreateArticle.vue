<template>
  <main class="page-wrapper">
    <div class="container">
      <div class="form-card">
        <div class="form-card__header">
          <RouterLink to="/news" class="back-link">← Back to News</RouterLink>
          <h1 class="form-card__title">Write an Article</h1>
          <p class="form-card__sub">Share your insights with the Horizon community</p>
        </div>

        <form @submit.prevent="submit" class="article-form" novalidate>
          <!-- Title -->
          <div class="field" :class="{ 'field--error': errors.title }">
            <label for="title" class="field__label">Title</label>
            <input
              id="title"
              v-model="form.title"
              v-focus
              type="text"
              class="field__input"
              placeholder="An interesting headline…"
              maxlength="120"
              :aria-describedby="errors.title ? 'title-error' : 'title-hint'"
              aria-required="true"
            />
            <span v-if="errors.title" id="title-error" class="field__error" role="alert">{{ errors.title }}</span>
            <span v-else id="title-hint" class="field__hint">{{ form.title.length }}/120</span>
          </div>

          <!-- Category -->
          <div class="field" :class="{ 'field--error': errors.category }">
            <label for="category" class="field__label">Category</label>
            <select
              id="category"
              v-model="form.category"
              class="field__select"
              :aria-describedby="errors.category ? 'category-error' : undefined"
              aria-required="true"
            >
              <option value="" disabled>Select a category…</option>
              <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
            <span v-if="errors.category" id="category-error" class="field__error" role="alert">{{ errors.category }}</span>
          </div>

          <!-- Content -->
          <div class="field" :class="{ 'field--error': errors.content }">
            <label for="content" class="field__label">Content</label>
            <textarea
              id="content"
              v-model="form.content"
              class="field__textarea"
              placeholder="Write your article here…"
              rows="10"
              maxlength="3000"
              :aria-describedby="errors.content ? 'content-error' : 'content-hint'"
              aria-required="true"
            ></textarea>
            <span v-if="errors.content" id="content-error" class="field__error" role="alert">{{ errors.content }}</span>
            <span v-else id="content-hint" class="field__hint">{{ form.content.length }}/3000</span>
          </div>

          <p v-if="serverError" class="server-error" role="alert">{{ serverError }}</p>

          <div class="form-actions">
            <RouterLink to="/news" class="btn-secondary" style="width:auto;">Cancel</RouterLink>
            <button type="submit" class="btn-primary" style="width:auto;" :disabled="submitting">
              {{ submitting ? 'Publishing…' : 'Publish Article' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../stores/auth.js'
import { useArticles } from '../stores/articles.js'
import { useToast } from '../plugins/toast.js'

const router = useRouter()
const { user } = useAuth()
const { createArticle } = useArticles()
const { success, error: toastError } = useToast()

const categories = ['Technology', 'Environment', 'Health', 'Science']

const form = reactive({ title: '', category: '', content: '' })
const errors = reactive({ title: '', category: '', content: '' })
const serverError = ref('')
const submitting = ref(false)

function validate() {
  errors.title = ''
  errors.category = ''
  errors.content = ''
  let valid = true

  if (!form.title.trim()) {
    errors.title = 'Title is required.'
    valid = false
  } else if (form.title.trim().length < 5) {
    errors.title = 'Title must be at least 5 characters.'
    valid = false
  }

  if (!form.category) {
    errors.category = 'Please select a category.'
    valid = false
  }

  if (!form.content.trim()) {
    errors.content = 'Content is required.'
    valid = false
  } else if (form.content.trim().length < 20) {
    errors.content = 'Content must be at least 20 characters.'
    valid = false
  }

  return valid
}

async function submit() {
  serverError.value = ''
  if (!validate()) return
  submitting.value = true
  try {
    const article = createArticle(
      { title: form.title.trim(), content: form.content.trim(), category: form.category },
      user.value.id,
      user.value.username
    )
    success('Article published successfully!')
    router.push({ name: 'ArticleDetail', params: { id: article.id } })
  } catch (e) {
    toastError('Something went wrong. Please try again.')
    serverError.value = 'Something went wrong. Please try again.'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.form-card {
  max-width: 680px;
  margin: 0 auto;
}
.form-card__header { margin-bottom: 32px; }
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--clr-muted);
  font-size: 0.9rem;
  font-weight: 500;
  margin-bottom: 20px;
  transition: color 0.2s;
}
.back-link:hover { color: var(--clr-accent); }
.form-card__title { font-size: clamp(1.75rem, 3vw, 2.25rem); color: var(--clr-ink); margin-bottom: 6px; }
.form-card__sub { color: var(--clr-muted); font-size: 0.9rem; }

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  flex-wrap: wrap;
}

@media (max-width: 640px) {
  .form-actions { flex-direction: column-reverse; }
  .form-actions .btn-secondary,
  .form-actions .btn-primary { width: 100% !important; }
}
</style>
