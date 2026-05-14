import { reactive, computed } from 'vue'

const state = reactive({
  user: JSON.parse(localStorage.getItem('horizon_session') || 'null')
})

export function useAuth() {
  const user = computed(() => state.user)
  const isLoggedIn = computed(() => state.user !== null)

  function register(username, email, password) {
    const users = JSON.parse(localStorage.getItem('horizon_users') || '[]')
    if (users.find(u => u.email === email)) throw new Error('Email is already registered.')
    if (users.find(u => u.username === username)) throw new Error('Username is already taken.')
    const newUser = {
      id: crypto.randomUUID(),
      username,
      email,
      password,
      createdAt: new Date().toISOString().split('T')[0],
      role: users.length === 0 ? 'admin' : 'user'
    }
    users.push(newUser)
    localStorage.setItem('horizon_users', JSON.stringify(users))
    const session = { id: newUser.id, username: newUser.username, email: newUser.email, role: newUser.role }
    localStorage.setItem('horizon_session', JSON.stringify(session))
    state.user = session
    return session
  }

  function login(email, password) {
    const users = JSON.parse(localStorage.getItem('horizon_users') || '[]')
    const found = users.find(u => u.email === email && u.password === password)
    if (!found) throw new Error('Invalid email or password.')
    const session = { id: found.id, username: found.username, email: found.email, role: found.role }
    localStorage.setItem('horizon_session', JSON.stringify(session))
    state.user = session
    return session
  }

  function logout() {
    localStorage.removeItem('horizon_session')
    state.user = null
  }

  return { user, isLoggedIn, register, login, logout }
}
