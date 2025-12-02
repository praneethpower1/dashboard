<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Documents</h1>
        <p class="text-gray-600">Manage IEP documents, reports, and meeting notes</p>
      </div>
      <div class="flex space-x-2 mt-4 sm:mt-0">
        <Button 
          label="Upload" 
          icon="pi pi-upload" 
          @click="showUploadDialog = true"
        />
        <Button 
          label="New Folder" 
          icon="pi pi-folder-plus" 
          class="p-button-outlined"
          @click="createFolder"
        />
      </div>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-blue-100 text-blue-600">
            <i class="pi pi-file text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Total Documents</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.totalDocuments }}</p>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-green-100 text-green-600">
            <i class="pi pi-check-circle text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Recent Uploads</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.recentUploads }}</p>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-yellow-100 text-yellow-600">
            <i class="pi pi-calendar text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Upcoming Reviews</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.upcomingReviews }}</p>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-purple-100 text-purple-600">
            <i class="pi pi-share text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Shared Files</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.sharedFiles }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="card">
      <div class="flex flex-col sm:flex-row gap-4">
        <div class="flex-1">
          <div class="relative">
            <i class="pi pi-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            <InputText 
              v-model="searchQuery" 
              placeholder="Search documents..."
              class="pl-10 w-full"
            />
          </div>
        </div>
        <div class="sm:w-48">
          <Dropdown 
            v-model="selectedType" 
            :options="typeOptions"
            placeholder="All Types"
            class="w-full"
          />
        </div>
        <div class="sm:w-48">
          <Dropdown 
            v-model="selectedDateRange" 
            :options="dateRangeOptions"
            placeholder="All Time"
            class="w-full"
          />
        </div>
        <div class="sm:w-32">
          <Button 
            icon="pi pi-filter" 
            class="p-button-outlined w-full"
            @click="showAdvancedFilters = !showAdvancedFilters"
          />
        </div>
      </div>
    </div>

    <!-- Document Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <div 
        v-for="document in filteredDocuments" 
        :key="document.id"
        class="card hover:shadow-md transition-shadow cursor-pointer"
        @click="openDocument(document)"
      >
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center space-x-2">
            <i :class="getDocumentIcon(document.type)" class="text-2xl text-gray-600"></i>
            <div>
              <h3 class="font-medium text-gray-900 truncate">{{ document.name }}</h3>
              <p class="text-sm text-gray-500">{{ formatFileSize(document.size) }}</p>
            </div>
          </div>
          <div class="flex items-center space-x-1">
            <Button 
              icon="pi pi-ellipsis-v" 
              class="p-button-text p-button-sm"
              @click.stop="showDocumentMenu(document)"
            />
          </div>
        </div>
        
        <div class="space-y-2">
          <div class="flex items-center justify-between text-sm">
            <span class="text-gray-500">Type:</span>
            <Tag :value="document.type" severity="info" class="text-xs" />
          </div>
          <div class="flex items-center justify-between text-sm">
            <span class="text-gray-500">Modified:</span>
            <span class="text-gray-700">{{ formatDate(document.modifiedAt) }}</span>
          </div>
          <div v-if="document.shared" class="flex items-center justify-between text-sm">
            <span class="text-gray-500">Shared:</span>
            <i class="pi pi-share text-green-600"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="filteredDocuments.length === 0" class="text-center py-12">
      <i class="pi pi-file text-4xl text-gray-300 mb-4"></i>
      <h3 class="text-lg font-medium text-gray-900 mb-2">No documents found</h3>
      <p class="text-gray-600 mb-4">Upload your first document to get started.</p>
      <Button 
        label="Upload Document" 
        icon="pi pi-upload"
        @click="showUploadDialog = true"
      />
    </div>

    <!-- Upload Dialog -->
    <Dialog 
      v-model:visible="showUploadDialog" 
      header="Upload Document" 
      :modal="true"
      class="w-full max-w-2xl"
    >
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Select Files</label>
          <FileUpload 
            mode="basic" 
            name="documents[]" 
            :multiple="true"
            accept=".pdf,.doc,.docx,.txt,.jpg,.png"
            :maxFileSize="10000000"
            @upload="handleFileUpload"
            chooseLabel="Choose Files"
            class="w-full"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Document Type</label>
          <Dropdown 
            v-model="uploadType" 
            :options="typeOptions"
            class="w-full"
            placeholder="Select document type"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
          <Textarea 
            v-model="uploadDescription" 
            class="w-full"
            rows="3"
            placeholder="Optional description..."
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Tags</label>
          <InputText 
            v-model="uploadTags" 
            class="w-full"
            placeholder="IEP, progress report, meeting notes (comma-separated)"
          />
        </div>
      </div>
      
      <template #footer>
        <Button 
          label="Cancel" 
          class="p-button-text" 
          @click="showUploadDialog = false"
        />
        <Button 
          label="Upload" 
          @click="uploadDocuments"
          :loading="uploading"
        />
      </template>
    </Dialog>

    <!-- Document Viewer -->
    <Dialog 
      v-model:visible="showDocumentViewer" 
      :header="selectedDocument?.name || 'Document Viewer'"
      :modal="true"
      class="w-full max-w-6xl"
    >
      <div v-if="selectedDocument" class="h-96">
        <iframe 
          :src="selectedDocument.url" 
          class="w-full h-full border-0"
          v-if="selectedDocument.type === 'pdf'"
        ></iframe>
        <div v-else class="flex items-center justify-center h-full bg-gray-100">
          <div class="text-center">
            <i :class="getDocumentIcon(selectedDocument.type)" class="text-6xl text-gray-400 mb-4"></i>
            <p class="text-gray-600">Preview not available for this file type</p>
            <Button 
              label="Download" 
              icon="pi pi-download"
              class="mt-4"
              @click="downloadDocument(selectedDocument)"
            />
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'

// Components
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Dropdown from 'primevue/dropdown'
import FileUpload from 'primevue/fileupload'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'

const toast = useToast()

const showUploadDialog = ref(false)
const showDocumentViewer = ref(false)
const showAdvancedFilters = ref(false)
const uploading = ref(false)
const searchQuery = ref('')
const selectedType = ref('all')
const selectedDateRange = ref('all')
const selectedDocument = ref(null)

const uploadType = ref('')
const uploadDescription = ref('')
const uploadTags = ref('')

const stats = ref({
  totalDocuments: 24,
  recentUploads: 3,
  upcomingReviews: 2,
  sharedFiles: 8
})

const documents = ref([
  {
    id: '1',
    name: 'IEP Annual Review - 2024',
    type: 'pdf',
    size: 2048576,
    modifiedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    url: '/documents/iep-annual-review-2024.pdf',
    shared: true,
    tags: ['IEP', 'annual review', '2024']
  },
  {
    id: '2',
    name: 'Progress Report - Q1',
    type: 'pdf',
    size: 1536000,
    modifiedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    url: '/documents/progress-report-q1.pdf',
    shared: false,
    tags: ['progress', 'quarterly', 'Q1']
  },
  {
    id: '3',
    name: 'Meeting Notes - March 15',
    type: 'docx',
    size: 512000,
    modifiedAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
    url: '/documents/meeting-notes-march-15.docx',
    shared: true,
    tags: ['meeting', 'notes', 'march']
  },
  {
    id: '4',
    name: 'Assessment Results',
    type: 'pdf',
    size: 3072000,
    modifiedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    url: '/documents/assessment-results.pdf',
    shared: false,
    tags: ['assessment', 'evaluation', 'results']
  }
])

const typeOptions = [
  { label: 'All Types', value: 'all' },
  { label: 'PDF', value: 'pdf' },
  { label: 'Word Document', value: 'docx' },
  { label: 'Text File', value: 'txt' },
  { label: 'Image', value: 'image' }
]

const dateRangeOptions = [
  { label: 'All Time', value: 'all' },
  { label: 'Last 7 Days', value: '7d' },
  { label: 'Last 30 Days', value: '30d' },
  { label: 'Last 3 Months', value: '3m' }
]

const filteredDocuments = computed(() => {
  let filtered = documents.value

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(doc =>
      doc.name.toLowerCase().includes(query) ||
      doc.tags.some(tag => tag.toLowerCase().includes(query))
    )
  }

  // Filter by type
  if (selectedType.value !== 'all') {
    filtered = filtered.filter(doc => doc.type === selectedType.value)
  }

  return filtered
})

const getDocumentIcon = (type) => {
  const iconMap = {
    'pdf': 'pi pi-file-pdf text-red-600',
    'docx': 'pi pi-file-word text-blue-600',
    'doc': 'pi pi-file-word text-blue-600',
    'txt': 'pi pi-file text-gray-600',
    'jpg': 'pi pi-image text-green-600',
    'png': 'pi pi-image text-green-600',
    'image': 'pi pi-image text-green-600'
  }
  return iconMap[type] || 'pi pi-file text-gray-600'
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString()
}

const openDocument = (document) => {
  selectedDocument.value = document
  showDocumentViewer.value = true
}

const downloadDocument = (document) => {
  // Implementation for downloading document
  console.log('Downloading document:', document.name)
  toast.add({
    severity: 'info',
    summary: 'Download',
    detail: `Downloading ${document.name}...`,
    life: 2000
  })
}

const showDocumentMenu = (document) => {
  // Implementation for document menu
  console.log('Showing menu for document:', document.name)
}

const createFolder = () => {
  toast.add({
    severity: 'info',
    summary: 'New Folder',
    detail: 'Creating new folder...',
    life: 2000
  })
}

const uploadedFiles = ref([])

const handleFileUpload = (event) => {
  console.log('Files selected:', event.files)
  if (event.files && event.files.length > 0) {
    uploadedFiles.value = Array.from(event.files)
  }
}

const uploadDocuments = async () => {
  try {
    if (uploadedFiles.value.length === 0) {
      toast.add({
        severity: 'warn',
        summary: 'No Files',
        detail: 'Please select at least one file to upload',
        life: 3000
      })
      return
    }
    
    uploading.value = true
    
    // Process each file
    const newDocuments = uploadedFiles.value.map((file, index) => {
      const fileExtension = file.name.split('.').pop().toLowerCase()
      const documentType = fileExtension === 'pdf' ? 'pdf' : 
                          ['doc', 'docx'].includes(fileExtension) ? 'docx' :
                          ['jpg', 'jpeg', 'png', 'gif'].includes(fileExtension) ? 'image' : 'txt'
      
      return {
        id: `doc-${Date.now()}-${index}`,
        name: file.name,
        type: documentType,
        size: file.size,
        modifiedAt: new Date(),
        url: URL.createObjectURL(file), // Temporary URL for preview
        shared: false,
        tags: uploadTags.value ? uploadTags.value.split(',').map(t => t.trim()) : []
      }
    })
    
    // Add to documents list
    documents.value.unshift(...newDocuments)
    
    // TODO: Implement actual file upload to Firebase Storage or backend
    // const storage = getStorage()
    // for (const file of uploadedFiles.value) {
    //   const storageRef = ref(storage, `documents/${user.uid}/${file.name}`)
    //   await uploadBytes(storageRef, file)
    // }
    
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: `${uploadedFiles.value.length} document(s) uploaded successfully`,
      life: 3000
    })
    
    showUploadDialog.value = false
    resetUploadForm()
    uploadedFiles.value = []
  } catch (error) {
    console.error('Error uploading documents:', error)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.message || 'Failed to upload documents',
      life: 3000
    })
  } finally {
    uploading.value = false
  }
}

const resetUploadForm = () => {
  uploadType.value = ''
  uploadDescription.value = ''
  uploadTags.value = ''
  uploadedFiles.value = []
}

onMounted(() => {
  // Load documents
  console.log('Loading documents...')
})
</script>

