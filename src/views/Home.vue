<template>
  <main class="page-wrapper">
    <!-- Hero -->
    <section class="hero">
      <div class="container hero__inner">
        <div class="hero__text">
          <span class="hero__eyebrow">Welcome to Horizon</span>
          <h1 class="hero__title">Stay Informed.<br><em>Stay Curious.</em></h1>
          <p class="hero__lead">
            Horizon is your trusted source for thoughtful news coverage across technology,
            science, health, and the environment. We cut through the noise so you
            can focus on what matters.
          </p>
          <div class="hero__actions">
            <RouterLink to="/news" class="btn btn--primary">Browse News</RouterLink>
            <RouterLink to="/about" class="btn btn--ghost">About Us</RouterLink>
          </div>
        </div>
        <div class="hero__visual">
          <div class="hero__img-card hero__img-card--main">
            <img
              src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=700&q=80"
              alt="Modern newsroom with journalists at work"
              class="hero__img"
            />
            <div class="hero__img-caption">Today's Top Story</div>
          </div>
          <div class="hero__img-card hero__img-card--secondary">
            <img
              src="https://images.unsplash.com/photo-1495020689067-958852a7765e?w=400&q=80"
              alt="Digital media and technology"
              class="hero__img"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Stats bar -->
    <section class="stats-bar">
      <div class="container stats-bar__inner">
        <div class="stat" v-for="s in stats" :key="s.label">
          <span class="stat__num">{{ s.num }}</span>
          <span class="stat__label">{{ s.label }}</span>
        </div>
      </div>
    </section>

    <!-- Featured categories -->
    <section class="categories">
      <div class="container">
        <div class="categories__header">
          <h2 class="section-title">Explore Topics</h2>
          <WeatherWidget class="home-weather" />
        </div>
        <div class="categories__grid">
          <RouterLink
            v-for="cat in categories"
            :key="cat.name"
            :to="'/category/' + cat.name"
            class="cat-card"
            :style="{ '--cat-clr': cat.color }"
          >
            <span class="cat-card__icon">{{ cat.icon }}</span>
            <span class="cat-card__name">{{ cat.name }}</span>
            <span class="cat-card__arrow">→</span>
          </RouterLink>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import WeatherWidget from '../components/WeatherWidget.vue'

const stats = [
  { num: '22+', label: 'News Articles' },
  { num: '4', label: 'Categories' },
  { num: 'Daily', label: 'Updates' },
  { num: '100%', label: 'Independent' },
]

const categories = [
  { name: 'Technology', icon: '💻', color: '#1A5C8A' },
  { name: 'Environment', icon: '🌿', color: '#1E6E2D' },
  { name: 'Health', icon: '🏥', color: '#7D6608' },
  { name: 'Science', icon: '🔬', color: '#6C3483' },
]
</script>

<style scoped>
/* ── Hero ── */
.hero {
  padding-top: 24px;
  padding-bottom: 64px;
}
.hero__inner {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 48px;
  align-items: center;
}
.hero__eyebrow {
  display: inline-block;
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--clr-accent);
  margin-bottom: 12px;
}
.hero__title {
  font-size: clamp(2.4rem, 5vw, 3.8rem);
  color: var(--clr-ink);
  margin-bottom: 20px;
  line-height: 1.1;
}
.hero__title em { color: var(--clr-accent); font-style: italic; }
.hero__lead {
  font-size: 1.05rem;
  color: var(--clr-muted);
  max-width: 480px;
  margin-bottom: 32px;
  line-height: 1.7;
}
.hero__actions { display: flex; gap: 12px; flex-wrap: wrap; }

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 12px 24px;
  border-radius: 99px;
  font-size: 0.9rem;
  font-weight: 600;
  transition: transform 0.15s, box-shadow 0.15s, background 0.2s;
}
.btn:hover { transform: translateY(-1px); }
.btn--primary {
  background: var(--clr-accent);
  color: #fff;
  box-shadow: 0 4px 14px rgba(192,57,43,0.3);
}
.btn--primary:hover { box-shadow: 0 6px 20px rgba(192,57,43,0.4); }
.btn--ghost {
  background: transparent;
  color: var(--clr-ink);
  border: 1.5px solid var(--clr-border);
}
.btn--ghost:hover { background: var(--clr-border); }

/* Hero images */
.hero__visual { position: relative; height: 420px; }
.hero__img-card {
  position: absolute;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-card);
}
.hero__img-card--main {
  width: 80%;
  top: 0; right: 0;
  z-index: 2;
}
.hero__img-card--secondary {
  width: 52%;
  bottom: 0; left: 0;
  z-index: 3;
  border: 4px solid var(--clr-bg);
}
.hero__img { width: 100%; height: 100%; object-fit: cover; }
.hero__img-card--main .hero__img { height: 280px; }
.hero__img-card--secondary .hero__img { height: 180px; }
.hero__img-caption {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  background: linear-gradient(to top, rgba(26,24,20,0.8) 0%, transparent 100%);
  color: #fff;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 20px 14px 10px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

/* ── Stats bar ── */
.stats-bar {
  background: var(--clr-accent2);
  padding: 28px 0;
}
.stats-bar__inner {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
  gap: 20px;
}
.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.stat__num {
  font-family: var(--font-display);
  font-size: 2rem;
  color: #fff;
}
.stat__label {
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.55);
}

/* ── Categories ── */
.categories { padding: 64px 0; }
.categories__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 32px;
  flex-wrap: wrap;
}
.section-title {
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  color: var(--clr-ink);
}
.home-weather { min-width: 220px; flex-shrink: 0; }
.categories__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.cat-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  padding: 28px 24px;
  background: var(--clr-surface);
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--clr-border);
  border-top: 4px solid var(--cat-clr);
  transition: transform 0.2s, box-shadow 0.2s;
}
.cat-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-card);
}
.cat-card__icon { font-size: 1.8rem; }
.cat-card__name {
  font-size: 1rem;
  font-weight: 600;
  color: var(--clr-ink);
  flex: 1;
}
.cat-card__arrow { font-size: 1.1rem; color: var(--cat-clr); align-self: flex-end; }

/* ── Responsive ── */

/* Tablet (641px – 1023px) */
@media (max-width: 1023px) {
  .hero__inner {
    grid-template-columns: 1fr;
    gap: 40px;
  }
  .hero__visual { height: 300px; }
  .hero__img-card--main .hero__img { height: 220px; }
  .hero__img-card--secondary .hero__img { height: 140px; }
  .categories__grid { grid-template-columns: repeat(2, 1fr); }
}

/* Mobile (≤ 640px) */
@media (max-width: 640px) {
  .hero__visual { height: 220px; }
  .hero__img-card--main { width: 90%; }
  .hero__img-card--main .hero__img { height: 160px; }
  .hero__img-card--secondary { width: 55%; }
  .hero__img-card--secondary .hero__img { height: 110px; }
  .categories__grid { grid-template-columns: 1fr 1fr; gap: 12px; }
  .categories__header { flex-direction: column; }
  .home-weather { width: 100%; }
  .cat-card { padding: 18px 16px; }
  .stats-bar__inner { gap: 14px; }
  .stat__num { font-size: 1.5rem; }
}
</style>
