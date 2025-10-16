<template>
  <div id="app" class="min-h-screen bg-gray-50">
    <Toast />
    <ConfirmDialog />
    
    <!-- Navigation Header -->
    <header v-if="isAuthenticated" class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <!-- Logo and Title -->
          <div class="flex items-center">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <i class="pi pi-graduation-cap text-white text-sm"></i>
              </div>
              <h1 class="text-xl font-bold text-gray-900">Education Resource Hub</h1>
            </div>
          </div>
          
          <!-- Navigation Menu -->
          <nav class="hidden md:flex items-center space-x-1">
            <router-link 
              v-for="item in navigation" 
              :key="item.name"
              :to="item.href"
              class="text-gray-600 hover:text-primary-600 hover:bg-primary-50 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2"
              :class="{ 'text-primary-600 bg-primary-50 shadow-sm': $route.path === item.href }"
            >
              <i :class="item.icon" class="text-sm"></i>
              <span>{{ item.name }}</span>
            </router-link>
          </nav>
          
          <!-- Sign Out Button -->
          <div class="flex items-center">
            <Button 
              label="Sign Out" 
              icon="pi pi-sign-out"
              class="p-button-text p-button-sm text-gray-600 hover:text-gray-900"
              @click="signOut"
            />
          </div>
        </div>
      </div>
    </header>

    <!-- Mobile Navigation -->
    <div v-if="isAuthenticated" class="md:hidden bg-white border-b border-gray-200">
      <div class="px-4 pt-2 pb-3 space-y-1">
        <router-link 
          v-for="item in navigation" 
          :key="item.name"
          :to="item.href"
          class="text-gray-600 hover:text-primary-600 hover:bg-primary-50 block px-4 py-3 rounded-lg text-base font-medium flex items-center space-x-3 transition-all duration-200"
          :class="{ 'text-primary-600 bg-primary-50 shadow-sm': $route.path === item.href }"
        >
          <i :class="item.icon" class="text-sm"></i>
          <span>{{ item.name }}</span>
        </router-link>
      </div>
    </div>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <router-view />
    </main>

    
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


const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: 'pi pi-home' },
  { name: 'Resources', href: '/resources', icon: 'pi pi-book' },
  { name: 'Communication', href: '/communication', icon: 'pi pi-comments' },
  { name: 'Documents', href: '/documents', icon: 'pi pi-file' },
  { name: 'Meetings', href: '/meetings', icon: 'pi pi-calendar' },
  { name: 'Profile', href: '/profile', icon: 'pi pi-cog' }
]

const isAuthenticated = computed(() => authStore.isAuthenticated)
const user = computed(() => authStore.user)

const signOut = () => {
  authStore.signOut()
  router.push('/login')
}

onMounted(() => {
  // Initialize any required data
})
</script>

