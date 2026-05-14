<template>
  <main class="page-wrapper">
    <div class="container">
      <div class="auth-card">
        <div class="auth-card__header">
          <span class="auth-card__icon" aria-hidden="true">✍️</span>
          <h1 class="auth-card__title">Create account</h1>
          <p class="auth-card__sub">Join Horizon and start writing</p>
        </div>

        <form @submit.prevent="submit" class="auth-form" novalidate>
          <div class="field" :class="{ 'field--error': errors.username }">
            <label for="username" class="field__label">Username</label>
            <input
              id="username"
              v-model="form.username"
              v-focus
              type="text"
              autocomplete="username"
              class="field__input"
              placeholder="john_doe"
              :aria-describedby="errors.username ? 'username-error' : undefined"
              aria-required="true"
            />
            <span v-if="errors.username" id="username-error" class="field__error" role="alert">{{ errors.username }}</span>
          </div>

          <div class="field" :class="{ 'field--error': errors.email }">
            <label for="email" class="field__label">Email address</label>
            <input
              id="email"
              v-model="form.email"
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
              autocomplete="new-password"
              class="field__input"
              placeholder="Min. 8 characters"
              :aria-describedby="errors.password ? 'password-error' : 'password-hint'"
              aria-required="true"
            />
            <span id="password-hint" class="field__hint" v-if="!errors.password">{{ form.password.length }}/8 minimum</span>
            <span v-if="errors.password" id="password-error" class="field__error" role="alert">{{ errors.password }}</span>
          </div>

          <div class="field" :class="{ 'field--error': errors.confirm }">
            <label for="confirm" class="field__label">Confirm password</label>
            <input
              id="confirm"
              v-model="form.confirm"
              type="password"
              autocomplete="new-password"
              class="field__input"
              placeholder="Repeat your password"
              :aria-describedby="errors.confirm ? 'confirm-error' : undefined"
              aria-required="true"
            />
            <span v-if="errors.confirm" id="confirm-error" class="field__error" role="alert">{{ errors.confirm }}</span>
          </div>

          <p v-if="serverError" class="server-error" role="alert">{{ serverError }}</p>

          <button type="submit" class="btn-primary" :disabled="submitting">
            {{ submitting ? 'Creating account…' : 'Create account' }}
          </button>
        </form>

        <p class="auth-card__footer">
          Already have an account?
          <RouterLink to="/login" class="auth-link">Sign in</RouterLink>
        </p>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../stores/auth.js'

const router = useRouter()
const { register } = useAuth()

const form = reactive({ username: '', email: '', password: '', confirm: '' })
const errors = reactive({ username: '', email: '', password: '', confirm: '' })
const serverError = ref('')
const submitting = ref(false)

function validate() {
  errors.username = ''
  errors.email = ''
  errors.password = ''
  errors.confirm = ''
  let valid = true

  if (!form.username.trim()) {
    errors.username = 'Username is required.'
    valid = false
  } else if (form.username.trim().length < 3) {
    errors.username = 'Username must be at least 3 characters.'
    valid = false
  } else if (!/^[a-zA-Z0-9_]+$/.test(form.username.trim())) {
    errors.username = 'Username can only contain letters, numbers, and underscores.'
    valid = false
  }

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
  } else if (form.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.'
    valid = false
  }

  if (!form.confirm) {
    errors.confirm = 'Please confirm your password.'
    valid = false
  } else if (form.confirm !== form.password) {
    errors.confirm = 'Passwords do not match.'
    valid = false
  }

  return valid
}

async function submit() {
  serverError.value = ''
  if (!validate()) return
  submitting.value = true
  try {
    register(form.username.trim(), form.email.trim(), form.password)
    router.push('/news')
  } catch (e) {
    serverError.value = e.message
  } finally {
    submitting.value = false
  }
}
</script>
