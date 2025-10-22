import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'

import App from './App.vue'
import './style.css'

// Import PrimeVue styles
import 'primevue/resources/themes/lara-light-blue/theme.css'
import 'primevue/resources/primevue.min.css'
import 'primeicons/primeicons.css'

// Import components
import Dashboard from './views/Dashboard.vue'
import Resources from './views/Resources.vue'
import Communication from './views/Communication.vue'
import Documents from './views/Documents.vue'
import Meetings from './views/Meetings.vue'
import StudentProgress from './views/StudentProgress.vue'
import Profile from './views/Profile.vue'
import Login from './views/Login.vue'

// Router configuration
const routes = [
  { path: '/', redirect: '/dashboard' },
  { path: '/login', component: Login },
  { path: '/dashboard', component: Dashboard, meta: { requiresAuth: true } },
  { path: '/resources', component: Resources, meta: { requiresAuth: true } },
  { path: '/communication', component: Communication, meta: { requiresAuth: true } },
  { path: '/documents', component: Documents, meta: { requiresAuth: true } },
  { path: '/meetings', component: Meetings, meta: { requiresAuth: true } },
  { path: '/student-progress', component: StudentProgress, meta: { requiresAuth: true } },
  { path: '/profile', component: Profile, meta: { requiresAuth: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guard
router.beforeEach((to, from, next) => {
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const isAuthenticated = localStorage.getItem('user')
  
  if (requiresAuth && !isAuthenticated) {
    next('/login')
  } else {
    next()
  }
})

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(PrimeVue)
app.use(ToastService)
app.use(ConfirmationService)

// Safari compatibility fix with error handling
try {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      app.mount('#app')
    })
  } else {
    app.mount('#app')
  }
} catch (error) {
  console.error('Vue app mounting error:', error)
  // Fallback: show error message
  document.getElementById('app').innerHTML = `
    <div style="display: flex; justify-content: center; align-items: center; height: 100vh; font-family: system-ui; text-align: center;">
      <div>
        <h2>Education Resource Hub</h2>
        <p>Loading error. Please refresh the page.</p>
        <button onclick="window.location.reload()" style="padding: 10px 20px; margin-top: 10px;">Refresh</button>
      </div>
    </div>
  `
}

