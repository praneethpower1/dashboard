<template>
  <Dialog 
    :visible="visible" 
    :header="resource?.title || 'Resource Viewer'"
    :modal="true"
    class="w-full max-w-6xl"
    @update:visible="$emit('update:visible', $event)"
    @hide="$emit('close')"
  >
    <div v-if="resource" class="space-y-4">
      <!-- Resource Header -->
      <div class="flex items-start justify-between">
        <div class="flex-1">
          <h2 class="text-xl font-semibold text-gray-900 mb-2">{{ resource.title }}</h2>
          <p class="text-gray-600 mb-4">{{ resource.description }}</p>
          
          <div class="flex items-center space-x-4 text-sm text-gray-500 mb-4">
            <span><i class="pi pi-tag mr-1"></i>{{ resource.type.toUpperCase() }}</span>
            <span><i class="pi pi-user mr-1"></i>{{ getAudienceLabel(resource.audience) }}</span>
            <span><i class="pi pi-calendar mr-1"></i>{{ formatDate(resource.createdAt) }}</span>
          </div>
          
          <div class="flex flex-wrap gap-2">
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
            icon="pi pi-download" 
            label="Download"
            class="p-button-outlined"
            @click="downloadResource"
          />
          <Button 
            icon="pi pi-share" 
            label="Share"
            class="p-button-outlined"
            @click="shareResource"
          />
          <Button 
            icon="pi pi-heart" 
            :class="{ 'text-red-500': isFavorite }"
            class="p-button-text"
            @click="toggleFavorite"
          />
        </div>
      </div>
      
      <!-- Resource Content -->
      <div class="border border-gray-200 rounded-lg overflow-hidden">
        <div v-if="resource.type === 'pdf'" class="h-96">
          <iframe 
            :src="getResourceUrl(resource)" 
            class="w-full h-full border-0"
            title="Resource PDF"
          ></iframe>
        </div>
        
        <div v-else-if="resource.type === 'template'" class="p-6">
          <div class="text-center">
            <i class="pi pi-file text-6xl text-gray-400 mb-4"></i>
            <h3 class="text-lg font-medium text-gray-900 mb-2">Template Available</h3>
            <p class="text-gray-600 mb-4">This is a downloadable template for creating your own documents.</p>
            <Button 
              label="Download Template" 
              icon="pi pi-download"
              @click="downloadResource"
            />
          </div>
        </div>
        
        <div v-else class="p-6">
          <div class="text-center">
            <i class="pi pi-external-link text-6xl text-gray-400 mb-4"></i>
            <h3 class="text-lg font-medium text-gray-900 mb-2">External Resource</h3>
            <p class="text-gray-600 mb-4">This resource is available at an external link.</p>
            <Button 
              label="Open Resource" 
              icon="pi pi-external-link"
              @click="openExternalResource"
            />
          </div>
        </div>
      </div>
      
      <!-- Related Resources -->
      <div v-if="relatedResources.length > 0" class="mt-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Related Resources</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div 
            v-for="related in relatedResources" 
            :key="related.id"
            class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
            @click="openRelatedResource(related)"
          >
            <h4 class="font-medium text-gray-900 mb-2">{{ related.title }}</h4>
            <p class="text-sm text-gray-600 mb-2">{{ related.description }}</p>
            <div class="flex items-center justify-between">
              <Tag :value="related.category" severity="info" class="text-xs" />
              <span class="text-xs text-gray-500">{{ related.type.toUpperCase() }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else class="text-center py-8">
      <i class="pi pi-file text-4xl text-gray-300 mb-4"></i>
      <p class="text-gray-500">Resource not found</p>
    </div>
  </Dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useResourceStore } from '../stores/resources'
import { useToast } from 'primevue/usetoast'

// Components
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import Tag from 'primevue/tag'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  resource: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close'])

const resourceStore = useResourceStore()
const toast = useToast()

const isFavorite = ref(false)
const relatedResources = ref([])

const getAudienceLabel = (audience) => {
  const labels = {
    'parent': 'Parents',
    'educator': 'Educators', 
    'student': 'Students',
    'all': 'Everyone'
  }
  return labels[audience] || audience
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString()
}

const getResourceUrl = (resource) => {
  // Return the URL for the resource file in the public directory
  if (resource.id) {
    return `/resources/${resource.id}.pdf`
  }
  return resource.url || '#'
}

const downloadResource = () => {
  if (props.resource) {
    // In production, this would trigger a download
    toast.add({
      severity: 'info',
      summary: 'Download',
      detail: `Downloading ${props.resource.title}...`,
      life: 2000
    })
  }
}

const shareResource = () => {
  if (navigator.share && props.resource) {
    navigator.share({
      title: props.resource.title,
      text: props.resource.description,
      url: window.location.href
    })
  } else {
    navigator.clipboard.writeText(window.location.href)
    toast.add({
      severity: 'success',
      summary: 'Link Copied',
      detail: 'Resource link copied to clipboard',
      life: 2000
    })
  }
}

const toggleFavorite = () => {
  isFavorite.value = !isFavorite.value
  toast.add({
    severity: 'info',
    summary: isFavorite.value ? 'Added to Favorites' : 'Removed from Favorites',
    life: 2000
  })
}

const openExternalResource = () => {
  if (props.resource?.url) {
    window.open(props.resource.url, '_blank')
  }
}

const openRelatedResource = (relatedResource) => {
  emit('close')
  // Emit event to parent to open the related resource
  // This would be handled by the parent component
}

// Watch for resource changes to load related resources
watch(() => props.resource, async (newResource) => {
  if (newResource) {
    // Load related resources based on category and tags
    const related = resourceStore.getResourcesByCategory(newResource.category)
      .filter(r => r.id !== newResource.id)
      .slice(0, 4)
    relatedResources.value = related
  }
}, { immediate: true })
</script>
