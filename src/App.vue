<template>
  <div id="app" class="min-h-screen bg-gray-50">
    <Toast />
    <ConfirmDialog />
    
    <!-- Navigation Header -->
    <header v-if="isAuthenticated" class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <div class="flex items-center">
            <h1 class="text-xl font-bold text-gray-900">Education Resource Hub</h1>
          </div>
          
          <nav class="hidden md:flex space-x-8">
            <router-link 
              v-for="item in navigation" 
              :key="item.name"
              :to="item.href"
              class="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              :class="{ 'text-primary-600 bg-primary-50': $route.path === item.href }"
            >
              <i :class="item.icon" class="mr-2"></i>
              {{ item.name }}
            </router-link>
          </nav>
          
          <div class="flex items-center space-x-4">
            <Button 
              icon="pi pi-bell" 
              class="p-button-text p-button-rounded"
              v-badge="notificationCount"
              @click="showNotifications = true"
            />
            <Button 
              icon="pi pi-user" 
              class="p-button-text p-button-rounded"
              @click="showUserMenu = !showUserMenu"
            />
          </div>
        </div>
      </div>
    </header>

    <!-- Mobile Navigation -->
    <div v-if="isAuthenticated" class="md:hidden bg-white border-b border-gray-200">
      <div class="px-2 pt-2 pb-3 space-y-1">
        <router-link 
          v-for="item in navigation" 
          :key="item.name"
          :to="item.href"
          class="text-gray-500 hover:text-gray-900 block px-3 py-2 rounded-md text-base font-medium"
          :class="{ 'text-primary-600 bg-primary-50': $route.path === item.href }"
        >
          <i :class="item.icon" class="mr-2"></i>
          {{ item.name }}
        </router-link>
      </div>
    </div>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <router-view />
    </main>

    <!-- User Menu Dropdown -->
    <OverlayPanel ref="userMenu" class="w-64">
      <div class="p-4">
        <div class="flex items-center mb-4">
          <Avatar 
            :label="user?.name?.charAt(0) || 'U'" 
            class="mr-3"
            size="large"
          />
          <div>
            <div class="font-medium">{{ user?.name || 'User' }}</div>
            <div class="text-sm text-gray-500">{{ user?.role || 'Parent' }}</div>
          </div>
        </div>
        <Button 
          label="Profile Settings" 
          icon="pi pi-cog" 
          class="p-button-text w-full justify-start mb-2"
          @click="$router.push('/profile')"
        />
        <Button 
          label="Sign Out" 
          icon="pi pi-sign-out" 
          class="p-button-text w-full justify-start"
          @click="signOut"
        />
      </div>
    </OverlayPanel>

    <!-- Notifications Panel -->
    <OverlayPanel ref="notifications" class="w-80">
      <div class="p-4">
        <h3 class="font-medium mb-4">Notifications</h3>
        <div v-if="notifications.length === 0" class="text-gray-500 text-center py-4">
          No notifications
        </div>
        <div v-else>
          <div 
            v-for="notification in notifications" 
            :key="notification.id"
            class="border-b border-gray-100 py-3 last:border-b-0"
          >
            <div class="font-medium text-sm">{{ notification.title }}</div>
            <div class="text-gray-500 text-xs mt-1">{{ notification.message }}</div>
            <div class="text-gray-400 text-xs mt-1">{{ formatDate(notification.createdAt) }}</div>
          </div>
        </div>
      </div>
    </OverlayPanel>
    
    <!-- Parent Chatbot -->
    <ParentChatbot v-if="isAuthenticated" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'
import { useNotificationStore } from './stores/notifications'
import ParentChatbot from './components/ParentChatbot.vue'

// Components
import Button from 'primevue/button'
import Toast from 'primevue/toast'
import ConfirmDialog from 'primevue/confirmdialog'
import OverlayPanel from 'primevue/overlaypanel'
import Avatar from 'primevue/avatar'

const router = useRouter()
const authStore = useAuthStore()
const notificationStore = useNotificationStore()

const showUserMenu = ref(false)
const showNotifications = ref(false)
const userMenu = ref()
const notifications = ref()

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: 'pi pi-home' },
  { name: 'Resources', href: '/resources', icon: 'pi pi-book' },
  { name: 'Communication', href: '/communication', icon: 'pi pi-comments' },
  { name: 'Documents', href: '/documents', icon: 'pi pi-file' },
  { name: 'Meetings', href: '/meetings', icon: 'pi pi-calendar' },
  { name: 'Profile', href: '/profile', icon: 'pi pi-user' }
]

const isAuthenticated = computed(() => authStore.isAuthenticated)
const user = computed(() => authStore.user)
const notificationCount = computed(() => notificationStore.unreadCount)

const signOut = () => {
  authStore.signOut()
  router.push('/login')
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString()
}

onMounted(() => {
  if (isAuthenticated.value) {
    notificationStore.fetchNotifications()
  }
})
</script>

