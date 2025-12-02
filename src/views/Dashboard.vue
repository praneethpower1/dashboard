<template>
  <div class="space-y-6">
    <!-- Welcome Section -->
    <div class="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg p-6 text-white">
      <h1 class="text-2xl font-bold mb-2">Welcome back, {{ user?.name || 'Parent' }}!</h1>
      <p class="text-primary-100">Here's what's happening with your child's IEP/504 plan and progress.</p>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-green-100 text-green-600">
            <i class="pi pi-check-circle text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">IEP Goals Met</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.goalsMet }}</p>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-blue-100 text-blue-600">
            <i class="pi pi-calendar text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">IEP/504 Meetings</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.upcomingMeetings }}</p>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-yellow-100 text-yellow-600">
            <i class="pi pi-file text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">IEP/504 Documents</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.documents }}</p>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-purple-100 text-purple-600">
            <i class="pi pi-comments text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Teacher Messages</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.messages }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Student Progress -->
      <div class="lg:col-span-2">
        <div class="card">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-lg font-semibold text-gray-900">IEP/504 Progress</h2>
            <Button 
              label="View Details" 
              icon="pi pi-external-link" 
              class="p-button-text p-button-sm"
              @click="$router.push('/student-progress')"
            />
          </div>
          
          <div v-if="students.length === 0" class="text-center py-8">
            <i class="pi pi-user text-4xl text-gray-300 mb-4"></i>
            <p class="text-gray-500">No students found. Add a student to get started.</p>
            <Button 
              label="Add Student" 
              class="mt-4"
              @click="showAddStudentDialog = true"
            />
          </div>
          
          <div v-else class="space-y-4">
            <div 
              v-for="student in students" 
              :key="student.id"
              class="border border-gray-200 rounded-lg p-4"
            >
              <div class="flex items-center justify-between mb-3">
                <h3 class="font-medium text-gray-900">{{ student.name }}</h3>
                <Tag 
                  :value="student.grade" 
                  severity="info" 
                  class="text-xs"
                />
              </div>
              
              <div class="space-y-2">
                <div v-for="goal in student.goals" :key="goal.id" class="flex items-center justify-between">
                  <span class="text-sm text-gray-600">{{ goal.description }}</span>
                  <ProgressBar 
                    :value="goal.progress" 
                    :showValue="false"
                    class="w-24"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="card">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
        
        <div v-if="recentActivity.length === 0" class="text-center py-8">
          <i class="pi pi-clock text-4xl text-gray-300 mb-4"></i>
          <p class="text-gray-500">No recent activity</p>
        </div>
        
        <div v-else class="space-y-4">
          <div 
            v-for="activity in recentActivity" 
            :key="activity.id"
            class="flex items-start space-x-3"
          >
            <div class="flex-shrink-0">
              <div class="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                <i :class="activity.icon" class="text-primary-600 text-sm"></i>
              </div>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm text-gray-900">{{ activity.description }}</p>
              <p class="text-xs text-gray-500">{{ formatDate(activity.createdAt) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="card">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Button 
          label="Schedule IEP Meeting" 
          icon="pi pi-calendar-plus" 
          class="p-button-outlined w-full"
          @click="scheduleMeeting"
        />
        <Button 
          label="Upload IEP Document" 
          icon="pi pi-upload" 
          class="p-button-outlined w-full"
          @click="$router.push('/documents')"
        />
        <Button 
          label="Ask AI Assistant" 
          icon="pi pi-robot" 
          class="p-button-outlined w-full"
          @click="openChatbot"
        />
        <Button 
          label="IEP/504 Resources" 
          icon="pi pi-book" 
          class="p-button-outlined w-full"
          @click="$router.push('/resources')"
        />
      </div>
    </div>

    <!-- Add Student Dialog -->
    <Dialog 
      v-model:visible="showAddStudentDialog" 
      header="Add Student" 
      :modal="true"
      class="w-full max-w-md"
    >
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Student Name</label>
          <InputText 
            v-model="newStudent.name" 
            class="w-full"
            placeholder="Enter student name"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Grade Level</label>
          <Dropdown 
            v-model="newStudent.grade" 
            :options="gradeOptions"
            class="w-full"
            placeholder="Select grade"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">School</label>
          <InputText 
            v-model="newStudent.school" 
            class="w-full"
            placeholder="Enter school name"
          />
        </div>
      </div>
      
      <template #footer>
        <Button 
          label="Cancel" 
          class="p-button-text" 
          @click="showAddStudentDialog = false"
        />
        <Button 
          label="Add Student" 
          @click="addStudent"
          :loading="addingStudent"
        />
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useNotificationStore } from '../stores/notifications'
import { useToast } from 'primevue/usetoast'

// Components
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Dropdown from 'primevue/dropdown'
import ProgressBar from 'primevue/progressbar'
import Tag from 'primevue/tag'

const router = useRouter()
const authStore = useAuthStore()
const notificationStore = useNotificationStore()
const toast = useToast()

const showAddStudentDialog = ref(false)
const addingStudent = ref(false)
const newStudent = ref({
  name: '',
  grade: '',
  school: ''
})

const gradeOptions = [
  'Pre-K', 'Kindergarten', '1st Grade', '2nd Grade', '3rd Grade',
  '4th Grade', '5th Grade', '6th Grade', '7th Grade', '8th Grade',
  '9th Grade', '10th Grade', '11th Grade', '12th Grade'
]

const user = computed(() => authStore.user)

const stats = ref({
  goalsMet: 3,
  upcomingMeetings: 2,
  documents: 12,
  messages: 5
})

const students = ref([
  {
    id: '1',
    name: 'Alex Johnson',
    grade: '3rd Grade',
    goals: [
      { id: '1', description: 'Reading Comprehension', progress: 75 },
      { id: '2', description: 'Math Problem Solving', progress: 60 },
      { id: '3', description: 'Social Skills', progress: 85 }
    ]
  }
])

const recentActivity = ref([
  {
    id: '1',
    description: 'IEP meeting scheduled for next week',
    icon: 'pi pi-calendar',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
  },
  {
    id: '2',
    description: 'New document uploaded: Progress Report',
    icon: 'pi pi-file',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
  },
  {
    id: '3',
    description: 'Message from Ms. Smith about reading progress',
    icon: 'pi pi-comments',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  }
])

const formatDate = (date) => {
  return new Date(date).toLocaleDateString()
}

const scheduleMeeting = () => {
  // Navigate to meetings page
  router.push('/meetings')
}

const openChatbot = () => {
  // This will be handled by the chatbot component
  // The chatbot is always available via the floating button
  console.log('Chatbot should be opened via the floating button')
}

const addStudent = async () => {
  try {
    if (!newStudent.value.name || !newStudent.value.grade) {
      toast.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: 'Please fill in all required fields',
        life: 3000
      })
      return
    }
    
    addingStudent.value = true
    
    const studentData = {
      name: newStudent.value.name,
      grade: newStudent.value.grade,
      school: newStudent.value.school || '',
      parentId: authStore.user?.uid || 'demo-parent-1',
      goals: [],
      accommodations: [],
      createdAt: new Date().toISOString()
    }
    
    // TODO: Save to Firebase Firestore
    // if (!DEMO_MODE && db) {
    //   const docRef = doc(collection(db, 'students'))
    //   await setDoc(docRef, studentData)
    //   studentData.id = docRef.id
    // } else {
    //   studentData.id = `student-${Date.now()}`
    // }
    
    // For now, add to local state
    studentData.id = `student-${Date.now()}`
    students.value.push(studentData)
    
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: `${studentData.name} has been added successfully`,
      life: 3000
    })
    
    showAddStudentDialog.value = false
    newStudent.value = { name: '', grade: '', school: '' }
  } catch (error) {
    console.error('Error adding student:', error)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.message || 'Failed to add student',
      life: 3000
    })
  } finally {
    addingStudent.value = false
  }
}

onMounted(() => {
  // Load initial data
  if (authStore.isAuthenticated) {
    notificationStore.fetchNotifications()
  }
})
</script>

