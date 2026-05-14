import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../views/Home.vue'
import News from '../views/News.vue'
import About from '../views/About.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import ArticleDetail from '../views/ArticleDetail.vue'
import CreateArticle from '../views/CreateArticle.vue'
import EditArticle from '../views/EditArticle.vue'
import UserProfile from '../views/UserProfile.vue'
import AdminDashboard from '../views/AdminDashboard.vue'
import BookmarksView from '../views/BookmarksView.vue'
import CategoryView from '../views/CategoryView.vue'

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/news', name: 'News', component: News },
  { path: '/about', name: 'About', component: About },
  { path: '/login', name: 'Login', component: LoginView, meta: { guestOnly: true } },
  { path: '/register', name: 'Register', component: RegisterView, meta: { guestOnly: true } },
  { path: '/article/:id', name: 'ArticleDetail', component: ArticleDetail },
  { path: '/create', name: 'CreateArticle', component: CreateArticle, meta: { requiresAuth: true } },
  { path: '/edit/:id', name: 'EditArticle', component: EditArticle, meta: { requiresAuth: true } },
  { path: '/profile', name: 'UserProfile', component: UserProfile, meta: { requiresAuth: true } },
  { path: '/admin', name: 'AdminDashboard', component: AdminDashboard, meta: { requiresAuth: true } },
  { path: '/bookmarks', name: 'Bookmarks', component: BookmarksView, meta: { requiresAuth: true } },
  { path: '/category/:slug', name: 'CategoryView', component: CategoryView },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to, from, next) => {
  const isLoggedIn = !!localStorage.getItem('horizon_session')
  if (to.meta.requiresAuth && !isLoggedIn) {
    return next({ name: 'Login', query: { redirect: to.fullPath } })
  }
  if (to.meta.guestOnly && isLoggedIn) {
    return next({ name: 'Home' })
  }
  next()
})

export default router
