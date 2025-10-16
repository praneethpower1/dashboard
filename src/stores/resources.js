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
import { parentResources, parentCategories, generateMeetingQuestions, detectDiscrepancies } from '../data/parentResources.js'

export const useResourceStore = defineStore('resources', () => {
  const resources = ref([])
  const categories = ref([])
  const loading = ref(false)
  const error = ref(null)
  const searchQuery = ref('')
  const selectedCategory = ref('all')
  const selectedAudience = ref('all')

  const filteredResources = computed(() => {
    let filtered = resources.value

    // Filter by category
    if (selectedCategory.value !== 'all') {
      filtered = filtered.filter(resource => 
        resource.category === selectedCategory.value
      )
    }

    // Filter by audience
    if (selectedAudience.value !== 'all') {
      filtered = filtered.filter(resource => 
        resource.audience === selectedAudience.value || resource.audience === 'all'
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
      
      // Use parent-focused resources
      resources.value = parentResources
      categories.value = parentCategories
      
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

  const getRecommendedResources = async (userProfile) => {
    try {
      const authStore = useAuthStore()
      const userRole = authStore.user?.role || 'parent'
      
      // Get recommended resources based on user role and profile
      let recommendations = parentResources.filter(resource => 
        resource.audience === userRole || resource.audience === 'all'
      )
      
      // If user profile is provided, filter by relevant criteria
      if (userProfile) {
        if (userProfile.gradeLevel) {
          recommendations = recommendations.filter(resource => 
            resource.gradeLevels.includes(userProfile.gradeLevel) || resource.gradeLevels.includes('all')
          )
        }
        
        if (userProfile.language) {
          recommendations = recommendations.filter(resource => 
            resource.languages.includes(userProfile.language)
          )
        }
        
        if (userProfile.interests) {
          const interests = userProfile.interests || []
          recommendations = recommendations.filter(resource => 
            resource.tags.some(tag => 
              interests.some(interest => 
                tag.toLowerCase().includes(interest.toLowerCase())
              )
            )
          )
        }
      }
      
      // Sort by priority
      return recommendations.sort((a, b) => {
        const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 }
        return priorityOrder[b.priority] - priorityOrder[a.priority]
      })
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

  const setSelectedAudience = (audience) => {
    selectedAudience.value = audience
  }

  // Parent-specific functions
  const generateMeetingQuestionsForChild = (childProfile) => {
    return generateMeetingQuestions(childProfile)
  }

  const analyzePlanDiscrepancies = (plan) => {
    return detectDiscrepancies(plan)
  }

  const getResourcesByPainPoint = (painPoint) => {
    return resources.value.filter(resource => resource.painPoint === painPoint)
  }

  const getResourcesBySolution = (solution) => {
    return resources.value.filter(resource => resource.solution === solution)
  }

  return {
    resources,
    categories,
    loading,
    error,
    searchQuery,
    selectedCategory,
    selectedAudience,
    filteredResources,
    fetchResources,
    addResource,
    updateResource,
    deleteResource,
    getResourcesByCategory,
    getRecommendedResources,
    setSearchQuery,
    setSelectedCategory,
    setSelectedAudience,
    generateMeetingQuestionsForChild,
    analyzePlanDiscrepancies,
    getResourcesByPainPoint,
    getResourcesBySolution
  }
})
