<template>
  <main class="page-wrapper">
    <div class="container">
      <div class="auth-card">
        <div class="auth-card__header">
          <span class="auth-card__icon" aria-hidden="true">🔑</span>
          <h1 class="auth-card__title">Welcome back</h1>
          <p class="auth-card__sub">Sign in to your Horizon account</p>
        </div>

        <form @submit.prevent="submit" class="auth-form" novalidate>
          <div class="field" :class="{ 'field--error': errors.email }">
            <label for="email" class="field__label">Email address</label>
            <input
              id="email"
              v-model="form.email"
              v-focus
              type="email"
              autocomplete="email"
              class="field__input"
              placeholder="you@example.com"
              :aria-describedby="errors.email ? 'email-error' : undefined"
              aria-required="true"
            />
            <span v-if="errors.email" id="email-error" class="field__error" role="alert">{{ errors.email }}</span>
          </div>

          <div class="field" :class="{ 'field--error': errors.password }">
            <label for="password" class="field__label">Password</label>
            <input
              id="password"
              v-model="form.password"
              type="password"
              autocomplete="current-password"
              class="field__input"
              placeholder="••••••••"
              :aria-describedby="errors.password ? 'password-error' : undefined"
              aria-required="true"
            />
            <span v-if="errors.password" id="password-error" class="field__error" role="alert">{{ errors.password }}</span>
          </div>

          <p v-if="serverError" class="server-error" role="alert">{{ serverError }}</p>

          <button type="submit" class="btn-primary" :disabled="submitting">
            {{ submitting ? 'Signing in…' : 'Sign in' }}
          </button>
        </form>

        <p class="auth-card__footer">
          Don't have an account?
          <RouterLink to="/register" class="auth-link">Create one</RouterLink>
        </p>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from '../stores/auth.js'
import { useToast } from '../plugins/toast.js'

const router = useRouter()
const route = useRoute()
const { login } = useAuth()
const { success } = useToast()

const form = reactive({ email: '', password: '' })
const errors = reactive({ email: '', password: '' })
const serverError = ref('')
const submitting = ref(false)

function validate() {
  errors.email = ''
  errors.password = ''
  let valid = true
  if (!form.email.trim()) {
    errors.email = 'Email is required.'
    valid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Please enter a valid email address.'
    valid = false
  }
  if (!form.password) {
    errors.password = 'Password is required.'
    valid = false
  }
  return valid
}

async function submit() {
  serverError.value = ''
  if (!validate()) return
  submitting.value = true
  try {
    const session = login(form.email, form.password)
    success(`Welcome back, @${session.username}!`)
    const redirect = route.query.redirect || '/news'
    router.push(redirect)
  } catch (e) {
    serverError.value = e.message
  } finally {
    submitting.value = false
  }
}
</script>
