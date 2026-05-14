<template>
  <main class="page-wrapper">
    <div class="container">
      <div class="about-grid">

        <!-- Left: About the app -->
        <section class="about-app card">
          <h1 class="card__title">About Horizon</h1>
          <p class="card__body">
            Horizon is a modern news aggregation platform designed to help readers stay
            informed on the topics that matter most. Our platform curates articles across
            four key areas — Technology, Environment, Health, and Science — presenting
            them in a clean, accessible format.
          </p>
          <p class="card__body">
            Built with Vue 3 and Vite, Horizon is a demonstration of a responsive,
            single-page application with client-side routing, dynamic search, and
            paginated content. It serves as the foundation for a full-featured
            web application to be developed in Stage 2.
          </p>
          <div class="about-tags">
            <span class="pill" v-for="t in techTags" :key="t">{{ t }}</span>
          </div>
        </section>

        <!-- Right: User interaction panels -->
        <div class="side-panels">

          <!-- Name panel -->
          <section class="card name-panel">
            <h2 class="card__title card__title--sm">Who are you?</h2>
            <p class="card__hint">Enter your name to personalise your experience.</p>
            <div class="name-fields">
              <div class="field">
                <label for="firstName" class="field__label">First Name</label>
                <input
                  id="firstName"
                  v-model.trim="firstName"
                  type="text"
                  class="field__input"
                  placeholder="e.g. Alex"
                  maxlength="40"
                />
              </div>
              <div class="field">
                <label for="lastName" class="field__label">Last Name</label>
                <input
                  id="lastName"
                  v-model.trim="lastName"
                  type="text"
                  class="field__input"
                  placeholder="e.g. Johnson"
                  maxlength="40"
                />
              </div>
            </div>
            <Transition name="welcome">
              <div v-if="welcomeMessage" class="welcome-box">
                <span class="welcome-box__wave">👋</span>
                <p class="welcome-box__msg">{{ welcomeMessage }}</p>
              </div>
            </Transition>
          </section>

          <!-- Scene selector -->
          <section class="card scene-panel">
            <h2 class="card__title card__title--sm">Choose your view</h2>
            <div class="radio-group" role="radiogroup" aria-label="Scene selection">
              <label
                v-for="opt in sceneOptions"
                :key="opt.value"
                class="radio-option"
                :class="{ 'radio-option--selected': selectedScene === opt.value }"
              >
                <input
                  type="radio"
                  :value="opt.value"
                  v-model="selectedScene"
                  class="visually-hidden"
                />
                <span class="radio-option__icon">{{ opt.icon }}</span>
                <span class="radio-option__label">{{ opt.label }}</span>
              </label>
            </div>

            <Transition name="scene" mode="out-in">
              <div class="scene-img-wrap" :key="selectedScene">
                <img
                  :src="currentScene.src"
                  :alt="currentScene.alt"
                  class="scene-img"
                />
                <div class="scene-img__overlay">
                  <span>{{ currentScene.label }}</span>
                </div>
              </div>
            </Transition>
          </section>

        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, computed } from 'vue'

const firstName = ref('')
const lastName = ref('')

const welcomeMessage = computed(() => {
  const fn = firstName.value
  const ln = lastName.value
  if (!fn && !ln) return ''
  const name = [fn, ln].filter(Boolean).join(' ')
  return `Welcome, ${name}! We're glad you're here.`
})

const selectedScene = ref('mountain')

const sceneOptions = [
  { value: 'mountain', label: 'Mountain', icon: '⛰️' },
  { value: 'ocean', label: 'Ocean', icon: '🌊' },
]

const scenes = {
  mountain: {
    src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
    alt: 'Majestic mountain landscape with snow-capped peaks',
    label: 'Mountain',
  },
  ocean: {
    src: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=800&q=80',
    alt: 'Serene ocean view with calm blue waters',
    label: 'Ocean',
  },
}

const currentScene = computed(() => scenes[selectedScene.value])

const techTags = ['Vue 3', 'Vite', 'Vue Router', 'JavaScript', 'Responsive Design', 'JSON']
</script>

<style scoped>
.about-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  align-items: start;
}
.side-panels { display: flex; flex-direction: column; gap: 24px; }

/* Card */
.card {
  background: var(--clr-surface);
  border: 1.5px solid var(--clr-border);
  border-radius: var(--radius-lg);
  padding: 32px;
}
.card__title {
  font-size: 1.9rem;
  color: var(--clr-ink);
  margin-bottom: 20px;
}
.card__title--sm { font-size: 1.3rem; margin-bottom: 6px; }
.card__hint { font-size: 0.85rem; color: var(--clr-muted); margin-bottom: 20px; }
.card__body {
  font-size: 0.95rem;
  color: var(--clr-muted);
  line-height: 1.75;
  margin-bottom: 16px;
}

/* Tech tags */
.about-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.pill {
  background: var(--clr-bg);
  border: 1px solid var(--clr-border);
  border-radius: 99px;
  padding: 4px 12px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--clr-accent2);
  letter-spacing: 0.04em;
}

/* Name form */
.name-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
.field { display: flex; flex-direction: column; gap: 5px; }
.field__label { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.07em; text-transform: uppercase; color: var(--clr-muted); }
.field__input {
  padding: 10px 14px;
  border: 1.5px solid var(--clr-border);
  border-radius: var(--radius-md);
  font-size: 0.9rem;
  color: var(--clr-ink);
  background: var(--clr-bg);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.field__input:focus {
  border-color: var(--clr-accent);
  box-shadow: 0 0 0 3px rgba(192,57,43,0.12);
}
.field__input::placeholder { color: var(--clr-border); }

/* Welcome box */
.welcome-box {
  display: flex;
  align-items: center;
  gap: 10px;
  background: linear-gradient(135deg, #fff8f7, #fef2f1);
  border: 1.5px solid rgba(192,57,43,0.2);
  border-radius: var(--radius-md);
  padding: 14px 18px;
  margin-top: 4px;
}
.welcome-box__wave { font-size: 1.3rem; }
.welcome-box__msg { font-size: 0.92rem; font-weight: 500; color: var(--clr-accent); }
.welcome-enter-active, .welcome-leave-active { transition: all 0.3s ease; }
.welcome-enter-from, .welcome-leave-to { opacity: 0; transform: translateY(-6px); }

/* Radio group */
.radio-group { display: flex; gap: 10px; margin-bottom: 20px; }
.radio-option {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 16px;
  border: 1.5px solid var(--clr-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
  user-select: none;
}
.radio-option:hover { background: var(--clr-bg); }
.radio-option--selected {
  border-color: var(--clr-accent);
  background: rgba(192,57,43,0.06);
}
.radio-option__icon { font-size: 1.1rem; }
.radio-option__label { font-size: 0.9rem; font-weight: 600; color: var(--clr-ink); }

/* Scene image */
.scene-img-wrap {
  position: relative;
  border-radius: var(--radius-md);
  overflow: hidden;
  height: 200px;
}
.scene-img { width: 100%; height: 100%; object-fit: cover; }
.scene-img__overlay {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.55), transparent);
  color: #fff;
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 16px 14px 10px;
}
.scene-enter-active, .scene-leave-active { transition: all 0.35s ease; }
.scene-enter-from { opacity: 0; transform: scale(0.97); }
.scene-leave-to { opacity: 0; transform: scale(1.03); }

/* Responsive */
@media (max-width: 1023px) {
  .about-grid { grid-template-columns: 1fr; }
}
@media (max-width: 640px) {
  .card { padding: 22px 18px; }
  .name-fields { grid-template-columns: 1fr; }
  .card__title { font-size: 1.5rem; }
}
</style>
