import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { 
  getFirestore, 
  collection, 
  query, 
  where, 
  orderBy, 
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore'
import { useAuthStore } from './auth'
import { iepResources, resourceCategories, getRecommendedResources, searchResources } from '../data/iepResources.js'

export const useResourceStore = defineStore('resources', () => {
  const resources = ref([])
  const categories = ref([])
  const loading = ref(false)
  const error = ref(null)
  const searchQuery = ref('')
  const selectedCategory = ref('all')

  const filteredResources = computed(() => {
    let filtered = resources.value

    // Filter by category
    if (selectedCategory.value !== 'all') {
      filtered = filtered.filter(resource => 
        resource.category === selectedCategory.value
      )
    }

    // Filter by search query
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase()
      filtered = filtered.filter(resource =>
        resource.title.toLowerCase().includes(query) ||
        resource.description.toLowerCase().includes(query) ||
        resource.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    return filtered
  })

  const fetchResources = async () => {
    try {
      loading.value = true
      
      // Use demo resources from IEP data
      resources.value = iepResources
      categories.value = resourceCategories
      
      // If Firebase is configured, also fetch from database
      // This allows for dynamic resources while keeping the core IEP resources
      
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const addResource = async (resourceData) => {
    try {
      const db = getFirestore()
      const authStore = useAuthStore()
      
      const newResource = {
        ...resourceData,
        createdBy: authStore.user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }
      
      const docRef = await addDoc(collection(db, 'resources'), newResource)
      return docRef.id
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  const updateResource = async (resourceId, updates) => {
    try {
      const db = getFirestore()
      await updateDoc(doc(db, 'resources', resourceId), {
        ...updates,
        updatedAt: serverTimestamp()
      })
      
      // Update local state
      const index = resources.value.findIndex(r => r.id === resourceId)
      if (index !== -1) {
        resources.value[index] = { ...resources.value[index], ...updates }
      }
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  const deleteResource = async (resourceId) => {
    try {
      const db = getFirestore()
      await deleteDoc(doc(db, 'resources', resourceId))
      
      // Remove from local state
      resources.value = resources.value.filter(r => r.id !== resourceId)
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  const getResourcesByCategory = (category) => {
    return resources.value.filter(resource => resource.category === category)
  }

  const getRecommendedResources = async (studentProfile) => {
    try {
      const authStore = useAuthStore()
      const userRole = authStore.user?.role || 'parent'
      
      // Get recommended resources based on user role and student profile
      let recommendations = getRecommendedResources(userRole, studentProfile)
      
      // If student profile is provided, filter by relevant tags
      if (studentProfile && studentProfile.challenges) {
        const challenges = studentProfile.challenges || []
        recommendations = recommendations.filter(resource => 
          resource.tags.some(tag => 
            challenges.some(challenge => 
              tag.toLowerCase().includes(challenge.toLowerCase())
            )
          )
        )
      }
      
      return recommendations
    } catch (err) {
      error.value = err.message
      return []
    }
  }

  const setSearchQuery = (query) => {
    searchQuery.value = query
  }

  const setSelectedCategory = (category) => {
    selectedCategory.value = category
  }

  return {
    resources,
    categories,
    loading,
    error,
    searchQuery,
    selectedCategory,
    filteredResources,
    fetchResources,
    addResource,
    updateResource,
    deleteResource,
    getResourcesByCategory,
    getRecommendedResources,
    setSearchQuery,
    setSelectedCategory
  }
})
