<template>
  <header class="nav" :class="{ 'nav--scrolled': scrolled }">
    <div class="container nav__inner">
      <RouterLink to="/" class="nav__brand">
        <span class="nav__brand-icon">📰</span>
        <span class="nav__brand-name">Horizon</span>
      </RouterLink>

      <!-- Desktop navigation -->
      <nav class="nav__links" aria-label="Main navigation">
        <RouterLink to="/" exact-active-class="nav__link--active" class="nav__link">Home</RouterLink>
        <RouterLink to="/news" active-class="nav__link--active" class="nav__link">News</RouterLink>
        <RouterLink to="/about" active-class="nav__link--active" class="nav__link">About</RouterLink>

        <template v-if="isLoggedIn">
          <RouterLink to="/create" active-class="nav__link--active" class="nav__link nav__link--write">+ Write</RouterLink>
          <RouterLink
            to="/bookmarks"
            active-class="nav__link--active"
            class="nav__link nav__link--bookmarks"
            :aria-label="'Bookmarks (' + bookmarkCount + ')'"
            title="Bookmarks"
          >
            🔖
            <span v-if="bookmarkCount > 0" class="nav__badge">{{ bookmarkCount }}</span>
          </RouterLink>
          <RouterLink
            v-if="user?.role === 'admin'"
            to="/admin"
            active-class="nav__link--active"
            class="nav__link nav__link--admin"
          >Admin</RouterLink>
          <RouterLink to="/profile" active-class="nav__link--active" class="nav__link nav__link--user">@{{ user?.username }}</RouterLink>
          <button class="nav__btn-logout" @click="handleLogout">Logout</button>
        </template>
        <template v-else>
          <RouterLink to="/login" active-class="nav__link--active" class="nav__link">Login</RouterLink>
          <RouterLink to="/register" class="nav__btn-register">Register</RouterLink>
        </template>

        <!-- Dark mode toggle -->
        <button
          class="theme-toggle"
          @click="toggleTheme"
          :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          :title="isDark ? 'Light mode' : 'Dark mode'"
        >{{ isDark ? '☀️' : '🌙' }}</button>
      </nav>

      <div class="nav__right-mobile">
        <!-- Dark mode toggle (mobile) -->
        <button
          class="theme-toggle"
          @click="toggleTheme"
          :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        >{{ isDark ? '☀️' : '🌙' }}</button>

        <button
          class="nav__hamburger"
          @click="mobileOpen = !mobileOpen"
          :aria-expanded="mobileOpen"
          aria-label="Toggle menu"
        >
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>

    <!-- Mobile drawer -->
    <Transition name="drawer">
      <div v-if="mobileOpen" class="nav__drawer" v-click-outside="() => mobileOpen = false">
        <RouterLink to="/" class="nav__drawer-link" @click="mobileOpen = false">Home</RouterLink>
        <RouterLink to="/news" class="nav__drawer-link" @click="mobileOpen = false">News</RouterLink>
        <RouterLink to="/about" class="nav__drawer-link" @click="mobileOpen = false">About</RouterLink>

        <div class="nav__drawer-divider"></div>

        <template v-if="isLoggedIn">
          <RouterLink to="/create" class="nav__drawer-link" @click="mobileOpen = false">+ Write Article</RouterLink>
          <RouterLink to="/bookmarks" class="nav__drawer-link" @click="mobileOpen = false">
            🔖 Bookmarks
            <span v-if="bookmarkCount > 0" class="nav__badge nav__badge--drawer">{{ bookmarkCount }}</span>
          </RouterLink>
          <RouterLink v-if="user?.role === 'admin'" to="/admin" class="nav__drawer-link" @click="mobileOpen = false">⭐ Admin Dashboard</RouterLink>
          <RouterLink to="/profile" class="nav__drawer-link" @click="mobileOpen = false">@{{ user?.username }}</RouterLink>
          <button class="nav__drawer-link nav__drawer-logout" @click="handleLogout">Logout</button>
        </template>
        <template v-else>
          <RouterLink to="/login" class="nav__drawer-link" @click="mobileOpen = false">Login</RouterLink>
          <RouterLink to="/register" class="nav__drawer-link" @click="mobileOpen = false">Register</RouterLink>
        </template>
      </div>
    </Transition>
  </header>

  <Transition name="fade" mode="out-in">
    <RouterView :key="$route.path" />
  </Transition>

  <!-- ToastContainer uses Teleport internally — renders to <body> -->
  <ToastContainer />

  <footer class="footer">
    <div class="container footer__inner">
      <p class="footer__copy">© 2025 Horizon News. Built with Vue 3 + Vite.</p>
    </div>
  </footer>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuth } from './stores/auth.js'
import { useBookmarks } from './stores/bookmarks.js'
import { useTheme } from './stores/theme.js'
import { useToast } from './plugins/toast.js'
import ToastContainer from './components/ToastContainer.vue'

const { user, isLoggedIn, logout } = useAuth()
const { getBookmarkCount } = useBookmarks()
const { isDark, toggleTheme } = useTheme()
const { success } = useToast()
const router = useRouter()

const scrolled = ref(false)
const mobileOpen = ref(false)

const bookmarkCount = computed(() => getBookmarkCount(user.value?.id))

function onScroll() { scrolled.value = window.scrollY > 10 }
onMounted(() => window.addEventListener('scroll', onScroll))
onUnmounted(() => window.removeEventListener('scroll', onScroll))

function handleLogout() {
  const username = user.value?.username
  logout()
  mobileOpen.value = false
  router.push('/')
  success(`Goodbye, @${username}! You've been signed out.`)
}
</script>

<style scoped>
.nav {
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 100;
  height: var(--nav-h);
  background: rgba(247,244,239,0.92);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid transparent;
  transition: border-color 0.3s, box-shadow 0.3s, background 0.3s;
}
[data-theme="dark"] .nav {
  background: rgba(26,24,20,0.92);
}
.nav--scrolled {
  border-color: var(--clr-border);
  box-shadow: 0 2px 16px rgba(26,24,20,0.06);
}
.nav__inner {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}
.nav__brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-display);
  font-size: 1.35rem;
  color: var(--clr-ink);
  flex-shrink: 0;
}
.nav__brand-icon { font-size: 1.2rem; }
.nav__brand-name { letter-spacing: -0.02em; }
.nav__links { display: flex; gap: 4px; align-items: center; }
.nav__link {
  position: relative;
  padding: 6px 14px;
  border-radius: 99px;
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--clr-muted);
  transition: color 0.2s, background 0.2s;
  white-space: nowrap;
}
.nav__link:hover { color: var(--clr-ink); background: var(--clr-border); }
.nav__link--active { color: var(--clr-accent); background: rgba(192,57,43,0.08); }
.nav__link--write { color: var(--clr-accent); font-weight: 600; }
.nav__link--user { color: var(--clr-accent2); }
.nav__link--admin { color: var(--clr-accent); font-weight: 600; }
.nav__link--bookmarks { padding: 6px 10px; }

.nav__badge {
  position: absolute;
  top: 1px; right: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px; height: 16px;
  padding: 0 4px;
  border-radius: 99px;
  background: var(--clr-accent);
  color: #fff;
  font-size: 0.6rem;
  font-weight: 700;
  line-height: 1;
}
.nav__badge--drawer {
  position: static;
  margin-left: 8px;
  min-width: 20px; height: 18px;
  font-size: 0.68rem;
}

.nav__btn-logout {
  padding: 6px 14px;
  border-radius: 99px;
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--clr-muted);
  background: transparent;
  border: none;
  cursor: pointer;
  transition: color 0.2s, background 0.2s;
  font-family: var(--font-body);
}
.nav__btn-logout:hover { color: var(--clr-ink); background: var(--clr-border); }

.nav__btn-register {
  padding: 7px 16px;
  border-radius: 99px;
  font-size: 0.9rem;
  font-weight: 600;
  color: #fff;
  background: var(--clr-accent);
  transition: background 0.2s;
  white-space: nowrap;
}
.nav__btn-register:hover { background: #a93226; }

.nav__right-mobile {
  display: none;
  align-items: center;
  gap: 8px;
}

.nav__hamburger {
  display: flex;
  flex-direction: column;
  gap: 5px;
  background: transparent;
  padding: 4px;
  border: none;
  cursor: pointer;
}
.nav__hamburger span {
  display: block; width: 22px; height: 2px;
  background: var(--clr-ink); border-radius: 2px;
}

.nav__drawer {
  position: absolute;
  top: var(--nav-h); left: 0; right: 0;
  background: var(--clr-surface);
  border-bottom: 1px solid var(--clr-border);
  display: flex; flex-direction: column;
  padding: 8px 0;
  box-shadow: 0 8px 24px rgba(26,24,20,0.1);
}
.nav__drawer-link {
  padding: 14px 24px;
  font-size: 1rem; font-weight: 500;
  color: var(--clr-ink);
  border-left: 3px solid transparent;
  transition: background 0.15s, border-color 0.15s;
  text-align: left;
  background: none;
  border-right: none;
  border-top: none;
  border-bottom: none;
  cursor: pointer;
  font-family: var(--font-body);
  width: 100%;
  display: flex;
  align-items: center;
}
.nav__drawer-link:hover { background: var(--clr-bg); border-left-color: var(--clr-accent); }
.nav__drawer-divider {
  height: 1px;
  background: var(--clr-border);
  margin: 6px 24px;
}
.nav__drawer-logout { color: var(--clr-muted); }

.drawer-enter-active, .drawer-leave-active { transition: opacity 0.2s, transform 0.2s; }
.drawer-enter-from, .drawer-leave-to { opacity: 0; transform: translateY(-8px); }

.footer {
  background: var(--clr-accent2);
  color: rgba(255,255,255,0.6);
  padding: 24px 0;
}
.footer__inner { text-align: center; }
.footer__copy { font-size: 0.85rem; }

@media (max-width: 768px) {
  .nav__links { display: none; }
  .nav__right-mobile { display: flex; }
}
@media (min-width: 769px) {
  .nav__drawer { display: none !important; }
  .nav__right-mobile { display: none !important; }
}
</style>
