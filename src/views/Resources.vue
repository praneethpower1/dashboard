<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Resources</h1>
        <p class="text-gray-600">Find helpful resources for IEP support and advocacy</p>
      </div>
      <Button 
        label="Add Resource" 
        icon="pi pi-plus" 
        @click="showAddResourceDialog = true"
        class="mt-4 sm:mt-0"
      />
    </div>

    <!-- Search and Filters -->
    <div class="card">
      <div class="flex flex-col sm:flex-row gap-4">
        <div class="flex-1">
          <div class="relative">
            <i class="pi pi-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            <InputText 
              v-model="searchQuery" 
              placeholder="Search resources..."
              class="pl-10 w-full"
              @input="handleSearch"
            />
          </div>
        </div>
        <div class="sm:w-64">
          <Dropdown 
            v-model="selectedCategory" 
            :options="categoryOptions"
            placeholder="All Categories"
            class="w-full"
            @change="handleCategoryChange"
          />
        </div>
        <div class="sm:w-48">
          <Dropdown 
            v-model="selectedAudience" 
            :options="audienceOptions"
            placeholder="All Audiences"
            class="w-full"
            @change="handleAudienceChange"
          />
        </div>
      </div>
    </div>

    <!-- Resource Categories -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div 
        v-for="category in categories" 
        :key="category.id"
        class="card hover:shadow-md transition-shadow cursor-pointer"
        @click="filterByCategory(category.id)"
      >
        <div class="flex items-center mb-4">
          <div class="p-3 rounded-full" :class="category.color">
            <i :class="category.icon" class="text-xl"></i>
          </div>
          <div class="ml-4">
            <h3 class="font-semibold text-gray-900">{{ category.name }}</h3>
            <p class="text-sm text-gray-600">{{ category.count }} resources</p>
          </div>
        </div>
        <p class="text-gray-600 text-sm">{{ category.description }}</p>
      </div>
    </div>

    <!-- Resources List -->
    <div class="space-y-4">
      <div 
        v-for="resource in filteredResources" 
        :key="resource.id"
        class="card hover:shadow-md transition-shadow"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center mb-2">
              <h3 class="font-semibold text-gray-900 mr-3">{{ resource.title }}</h3>
              <Tag 
                :value="resource.category" 
                :severity="getCategorySeverity(resource.category)"
                class="text-xs"
              />
            </div>
            <p class="text-gray-600 mb-3">{{ resource.description }}</p>
            <div class="flex items-center space-x-4 text-sm text-gray-500">
              <span><i class="pi pi-user mr-1"></i>{{ resource.audience }}</span>
              <span><i class="pi pi-tag mr-1"></i>{{ resource.type }}</span>
              <span><i class="pi pi-clock mr-1"></i>{{ formatDate(resource.createdAt) }}</span>
            </div>
            <div class="flex flex-wrap gap-2 mt-3">
              <Tag 
                v-for="tag in resource.tags" 
                :key="tag"
                :value="tag"
                severity="secondary"
                class="text-xs"
              />
            </div>
          </div>
          <div class="flex items-center space-x-2 ml-4">
            <Button 
              icon="pi pi-external-link" 
              class="p-button-text p-button-sm"
              @click="openResource(resource)"
            />
            <Button 
              icon="pi pi-heart" 
              class="p-button-text p-button-sm"
              :class="{ 'text-red-500': resource.isFavorite }"
              @click="toggleFavorite(resource)"
            />
            <Button 
              icon="pi pi-share" 
              class="p-button-text p-button-sm"
              @click="shareResource(resource)"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="filteredResources.length === 0" class="text-center py-12">
      <i class="pi pi-search text-4xl text-gray-300 mb-4"></i>
      <h3 class="text-lg font-medium text-gray-900 mb-2">No resources found</h3>
      <p class="text-gray-600 mb-4">Try adjusting your search criteria or browse all resources.</p>
      <Button 
        label="Clear Filters" 
        class="p-button-outlined"
        @click="clearFilters"
      />
    </div>

    <!-- Add Resource Dialog -->
    <Dialog 
      v-model:visible="showAddResourceDialog" 
      header="Add New Resource" 
      :modal="true"
      class="w-full max-w-2xl"
    >
      <form @submit.prevent="addResource" class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Title</label>
            <InputText 
              v-model="newResource.title" 
              class="w-full"
              placeholder="Resource title"
              required
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <Dropdown 
              v-model="newResource.category" 
              :options="categoryOptions"
              class="w-full"
              placeholder="Select category"
              required
            />
          </div>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
          <Textarea 
            v-model="newResource.description" 
            class="w-full"
            rows="3"
            placeholder="Resource description"
            required
          />
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Type</label>
            <Dropdown 
              v-model="newResource.type" 
              :options="typeOptions"
              class="w-full"
              placeholder="Select type"
              required
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Audience</label>
            <Dropdown 
              v-model="newResource.audience" 
              :options="audienceOptions"
              class="w-full"
              placeholder="Select audience"
              required
            />
          </div>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">URL</label>
          <InputText 
            v-model="newResource.url" 
            type="url"
            class="w-full"
            placeholder="https://example.com"
            required
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Tags (comma-separated)</label>
          <InputText 
            v-model="newResource.tagsInput" 
            class="w-full"
            placeholder="IEP, advocacy, accommodations"
          />
        </div>
      </form>
      
      <template #footer>
        <Button 
          label="Cancel" 
          class="p-button-text" 
          @click="showAddResourceDialog = false"
        />
        <Button 
          label="Add Resource" 
          @click="addResource"
          :loading="addingResource"
        />
      </template>
    </Dialog>

    <!-- Resource Viewer temporarily disabled -->
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useResourceStore } from '../stores/resources'
import { useToast } from 'primevue/usetoast'

// Components
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Dropdown from 'primevue/dropdown'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'

const resourceStore = useResourceStore()
const toast = useToast()

const showAddResourceDialog = ref(false)
const addingResource = ref(false)
const searchQuery = ref('')
const selectedCategory = ref('all')
const selectedAudience = ref('all')
const showResourceViewer = ref(false)
const selectedResource = ref(null)

const newResource = reactive({
  title: '',
  description: '',
  category: '',
  type: '',
  audience: '',
  url: '',
  tagsInput: ''
})

const categoryOptions = [
  { label: 'All Categories', value: 'all' },
  { label: 'General Reference', value: 'general-reference' },
  { label: 'Assessment & Eligibility', value: 'assessment-eligibility' },
  { label: 'Goal Setting & Progress', value: 'goals-progress' },
  { label: 'Parent Advocacy', value: 'parent-advocacy' },
  { label: 'Assistive Technology', value: 'assistive-technology' },
  { label: 'Transition Planning', value: 'transition-planning' },
  { label: 'Communication & Collaboration', value: 'communication-collaboration' },
  { label: 'Legal & Rights', value: 'legal-rights' }
]

const audienceOptions = [
  { label: 'All Audiences', value: 'all' },
  { label: 'Parents', value: 'parent' },
  { label: 'Educators', value: 'educator' },
  { label: 'Students', value: 'student' }
]

const typeOptions = [
  { label: 'Article', value: 'article' },
  { label: 'Video', value: 'video' },
  { label: 'PDF Document', value: 'pdf' },
  { label: 'Tool/App', value: 'tool' },
  { label: 'Template', value: 'template' }
]

const categories = ref([
  {
    id: 'general-reference',
    name: 'General Reference',
    description: 'IEP vs 504 differences, parent guides, and process overview',
    icon: 'pi pi-book',
    color: 'bg-blue-100 text-blue-600',
    count: 8
  },
  {
    id: 'assessment-eligibility',
    name: 'Assessment & Eligibility',
    description: 'Evaluation processes, documentation, and eligibility criteria',
    icon: 'pi pi-clipboard',
    color: 'bg-green-100 text-green-600',
    count: 6
  },
  {
    id: 'goals-progress',
    name: 'Goal Setting & Progress',
    description: 'SMART goals, progress tracking, and monitoring tools',
    icon: 'pi pi-chart-line',
    color: 'bg-purple-100 text-purple-600',
    count: 5
  },
  {
    id: 'parent-advocacy',
    name: 'Parent Advocacy',
    description: 'Communication templates, rights, and advocacy strategies',
    icon: 'pi pi-users',
    color: 'bg-orange-100 text-orange-600',
    count: 7
  },
  {
    id: 'assistive-technology',
    name: 'Assistive Technology',
    description: 'Tools, accommodations, and technology support',
    icon: 'pi pi-cog',
    color: 'bg-teal-100 text-teal-600',
    count: 4
  },
  {
    id: 'transition-planning',
    name: 'Transition Planning',
    description: 'High school to college/career transition support',
    icon: 'pi pi-arrow-right',
    color: 'bg-pink-100 text-pink-600',
    count: 3
  },
  {
    id: 'communication-collaboration',
    name: 'Communication & Collaboration',
    description: 'Building partnerships with schools and educators',
    icon: 'pi pi-comments',
    color: 'bg-indigo-100 text-indigo-600',
    count: 4
  },
  {
    id: 'legal-rights',
    name: 'Legal & Rights',
    description: 'Procedural safeguards, due process, and legal rights',
    icon: 'pi pi-shield',
    color: 'bg-red-100 text-red-600',
    count: 3
  }
])

const filteredResources = computed(() => resourceStore.filteredResources)

const handleSearch = () => {
  resourceStore.setSearchQuery(searchQuery.value)
}

const handleCategoryChange = () => {
  resourceStore.setSelectedCategory(selectedCategory.value)
}

const handleAudienceChange = () => {
  resourceStore.setSelectedAudience(selectedAudience.value)
}

const filterByCategory = (categoryId) => {
  selectedCategory.value = categoryId
  resourceStore.setSelectedCategory(categoryId)
}

const getCategorySeverity = (category) => {
  const severityMap = {
    'general-reference': 'info',
    'assessment-eligibility': 'success',
    'goals-progress': 'warning',
    'parent-advocacy': 'danger',
    'assistive-technology': 'info',
    'transition-planning': 'secondary',
    'communication-collaboration': 'info',
    'legal-rights': 'danger'
  }
  return severityMap[category] || 'info'
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString()
}

const openResource = (resource) => {
  // Open resource in new tab for now
  const resourceUrl = `/resources/${resource.id}.pdf`
  window.open(resourceUrl, '_blank')
}

const toggleFavorite = (resource) => {
  resource.isFavorite = !resource.isFavorite
  toast.add({
    severity: 'info',
    summary: resource.isFavorite ? 'Added to favorites' : 'Removed from favorites',
    life: 2000
  })
}

const shareResource = (resource) => {
  if (navigator.share) {
    navigator.share({
      title: resource.title,
      text: resource.description,
      url: resource.url
    })
  } else {
    navigator.clipboard.writeText(resource.url)
    toast.add({
      severity: 'success',
      summary: 'Link copied to clipboard',
      life: 2000
    })
  }
}

const clearFilters = () => {
  searchQuery.value = ''
  selectedCategory.value = 'all'
  selectedAudience.value = 'all'
  resourceStore.setSearchQuery('')
  resourceStore.setSelectedCategory('all')
  resourceStore.setSelectedAudience('all')
}

const addResource = async () => {
  try {
    addingResource.value = true
    
    const resourceData = {
      ...newResource,
      tags: newResource.tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag),
      createdBy: 'current-user-id' // This would come from auth store
    }
    
    await resourceStore.addResource(resourceData)
    
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Resource added successfully',
      life: 3000
    })
    
    showAddResourceDialog.value = false
    resetForm()
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to add resource',
      life: 3000
    })
  } finally {
    addingResource.value = false
  }
}

const resetForm = () => {
  Object.keys(newResource).forEach(key => {
    newResource[key] = ''
  })
}

onMounted(() => {
  resourceStore.fetchResources()
})
</script>
