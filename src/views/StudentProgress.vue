<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">IEP/504 Progress Details</h1>
        <p class="text-gray-600">Track your child's educational progress and goal achievements</p>
      </div>
      <Button 
        label="Export Report" 
        icon="pi pi-download" 
        severity="secondary"
        class="mt-4 sm:mt-0"
      />
    </div>

    <!-- Student Information Card -->
    <div class="card">
      <div class="flex items-center space-x-4 mb-6">
        <Avatar 
          :label="studentInfo.name.charAt(0)" 
          size="large" 
          class="bg-primary-100 text-primary-600"
        />
        <div>
          <h2 class="text-xl font-semibold text-gray-900">{{ studentInfo.name }}</h2>
          <p class="text-gray-600">{{ studentInfo.grade }} • {{ studentInfo.school }}</p>
          <p class="text-sm text-gray-500">Plan Type: {{ studentInfo.planType }}</p>
        </div>
      </div>
    </div>

    <!-- Progress Overview -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div class="card">
        <div class="flex items-center">
          <div class="p-3 bg-green-100 rounded-lg">
            <i class="pi pi-check-circle text-green-600 text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Goals Achieved</p>
            <p class="text-2xl font-bold text-gray-900">{{ progressStats.achieved }}</p>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="flex items-center">
          <div class="p-3 bg-blue-100 rounded-lg">
            <i class="pi pi-clock text-blue-600 text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">In Progress</p>
            <p class="text-2xl font-bold text-gray-900">{{ progressStats.inProgress }}</p>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="flex items-center">
          <div class="p-3 bg-yellow-100 rounded-lg">
            <i class="pi pi-exclamation-triangle text-yellow-600 text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Needs Attention</p>
            <p class="text-2xl font-bold text-gray-900">{{ progressStats.needsAttention }}</p>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="flex items-center">
          <div class="p-3 bg-purple-100 rounded-lg">
            <i class="pi pi-percentage text-purple-600 text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Overall Progress</p>
            <p class="text-2xl font-bold text-gray-900">{{ progressStats.overallProgress }}%</p>
          </div>
        </div>
      </div>
    </div>

    <!-- IEP/504 Goals and Progress -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Academic Goals -->
      <div class="card">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900">Academic Goals</h3>
          <Tag value="3 Goals" severity="info" />
        </div>
        
        <div class="space-y-4">
          <div v-for="goal in academicGoals" :key="goal.id" class="border-l-4 border-blue-500 pl-4">
            <div class="flex items-center justify-between mb-2">
              <h4 class="font-medium text-gray-900">{{ goal.title }}</h4>
              <Tag :value="goal.status" :severity="getStatusSeverity(goal.status)" />
            </div>
            <p class="text-sm text-gray-600 mb-2">{{ goal.description }}</p>
            <div class="flex items-center space-x-2">
              <ProgressBar :value="goal.progress" :showValue="false" class="flex-1" />
              <span class="text-sm font-medium text-gray-700">{{ goal.progress }}%</span>
            </div>
            <p class="text-xs text-gray-500 mt-1">Last updated: {{ goal.lastUpdated }}</p>
          </div>
        </div>
      </div>

      <!-- Behavioral Goals -->
      <div class="card">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900">Behavioral Goals</h3>
          <Tag value="2 Goals" severity="success" />
        </div>
        
        <div class="space-y-4">
          <div v-for="goal in behavioralGoals" :key="goal.id" class="border-l-4 border-green-500 pl-4">
            <div class="flex items-center justify-between mb-2">
              <h4 class="font-medium text-gray-900">{{ goal.title }}</h4>
              <Tag :value="goal.status" :severity="getStatusSeverity(goal.status)" />
            </div>
            <p class="text-sm text-gray-600 mb-2">{{ goal.description }}</p>
            <div class="flex items-center space-x-2">
              <ProgressBar :value="goal.progress" :showValue="false" class="flex-1" />
              <span class="text-sm font-medium text-gray-700">{{ goal.progress }}%</span>
            </div>
            <p class="text-xs text-gray-500 mt-1">Last updated: {{ goal.lastUpdated }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Accommodations and Services -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Current Accommodations -->
      <div class="card">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Current Accommodations</h3>
        <div class="space-y-3">
          <div v-for="accommodation in accommodations" :key="accommodation.id" 
               class="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <i :class="accommodation.icon" class="text-primary-600"></i>
            <div class="flex-1">
              <p class="font-medium text-gray-900">{{ accommodation.name }}</p>
              <p class="text-sm text-gray-600">{{ accommodation.description }}</p>
            </div>
            <Tag :value="accommodation.status" :severity="accommodation.status === 'Active' ? 'success' : 'warning'" />
          </div>
        </div>
      </div>

      <!-- Support Services -->
      <div class="card">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Support Services</h3>
        <div class="space-y-3">
          <div v-for="service in supportServices" :key="service.id" 
               class="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <i :class="service.icon" class="text-primary-600"></i>
            <div class="flex-1">
              <p class="font-medium text-gray-900">{{ service.name }}</p>
              <p class="text-sm text-gray-600">{{ service.frequency }}</p>
            </div>
            <Tag :value="service.provider" severity="info" />
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Progress Notes -->
    <div class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">Recent Progress Notes</h3>
      <div class="space-y-4">
        <div v-for="note in progressNotes" :key="note.id" 
             class="border-l-4 border-gray-200 pl-4 py-2">
          <div class="flex items-center justify-between mb-1">
            <p class="font-medium text-gray-900">{{ note.title }}</p>
            <span class="text-sm text-gray-500">{{ note.date }}</span>
          </div>
          <p class="text-sm text-gray-600">{{ note.content }}</p>
          <p class="text-xs text-gray-500 mt-1">By: {{ note.author }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'

// Components
import Button from 'primevue/button'
import Avatar from 'primevue/avatar'
import Tag from 'primevue/tag'
import ProgressBar from 'primevue/progressbar'

const authStore = useAuthStore()

// Student Information
const studentInfo = ref({
  name: 'Alex Johnson',
  grade: '5th Grade',
  school: 'Riverside Elementary School',
  planType: 'IEP'
})

// Progress Statistics
const progressStats = ref({
  achieved: 2,
  inProgress: 3,
  needsAttention: 1,
  overallProgress: 75
})

// Academic Goals
const academicGoals = ref([
  {
    id: 1,
    title: 'Reading Comprehension',
    description: 'Improve reading comprehension skills by answering questions about grade-level texts with 80% accuracy',
    progress: 85,
    status: 'On Track',
    lastUpdated: 'Oct 15, 2024'
  },
  {
    id: 2,
    title: 'Math Problem Solving',
    description: 'Solve multi-step word problems using appropriate strategies with 75% accuracy',
    progress: 60,
    status: 'In Progress',
    lastUpdated: 'Oct 12, 2024'
  },
  {
    id: 3,
    title: 'Written Expression',
    description: 'Write organized paragraphs with clear topic sentences and supporting details',
    progress: 70,
    status: 'On Track',
    lastUpdated: 'Oct 14, 2024'
  }
])

// Behavioral Goals
const behavioralGoals = ref([
  {
    id: 1,
    title: 'Self-Regulation',
    description: 'Use appropriate coping strategies when feeling frustrated or overwhelmed',
    progress: 90,
    status: 'Achieved',
    lastUpdated: 'Oct 16, 2024'
  },
  {
    id: 2,
    title: 'Social Interaction',
    description: 'Initiate and maintain appropriate conversations with peers during group activities',
    progress: 65,
    status: 'In Progress',
    lastUpdated: 'Oct 13, 2024'
  }
])

// Accommodations
const accommodations = ref([
  {
    id: 1,
    name: 'Extended Time',
    description: '1.5x time for tests and assignments',
    icon: 'pi pi-clock',
    status: 'Active'
  },
  {
    id: 2,
    name: 'Preferential Seating',
    description: 'Seat near teacher and away from distractions',
    icon: 'pi pi-map-marker',
    status: 'Active'
  },
  {
    id: 3,
    name: 'Break Opportunities',
    description: 'Request breaks when needed during long tasks',
    icon: 'pi pi-pause',
    status: 'Active'
  },
  {
    id: 4,
    name: 'Assistive Technology',
    description: 'Access to text-to-speech software',
    icon: 'pi pi-desktop',
    status: 'Active'
  }
])

// Support Services
const supportServices = ref([
  {
    id: 1,
    name: 'Resource Room Support',
    frequency: '3x per week, 45 minutes',
    provider: 'Ms. Smith',
    icon: 'pi pi-users'
  },
  {
    id: 2,
    name: 'Speech Therapy',
    frequency: '2x per week, 30 minutes',
    provider: 'Ms. Johnson',
    icon: 'pi pi-microphone'
  },
  {
    id: 3,
    name: 'Occupational Therapy',
    frequency: '1x per week, 30 minutes',
    provider: 'Mr. Davis',
    icon: 'pi pi-cog'
  }
])

// Progress Notes
const progressNotes = ref([
  {
    id: 1,
    title: 'Reading Progress Update',
    content: 'Alex has shown significant improvement in reading comprehension. He is now able to answer inferential questions with 85% accuracy, exceeding the goal of 80%.',
    date: 'Oct 15, 2024',
    author: 'Ms. Rodriguez (Reading Teacher)'
  },
  {
    id: 2,
    title: 'Behavioral Observation',
    content: 'Alex used his self-regulation strategies effectively during a challenging math lesson. He requested a break and returned ready to continue working.',
    date: 'Oct 14, 2024',
    author: 'Ms. Smith (Resource Teacher)'
  },
  {
    id: 3,
    title: 'Math Assessment Results',
    content: 'Recent math assessment shows Alex is making steady progress on multi-step problems. He needs additional practice with word problems involving fractions.',
    date: 'Oct 12, 2024',
    author: 'Mr. Thompson (Math Teacher)'
  }
])

// Helper function to get status severity
const getStatusSeverity = (status) => {
  switch (status) {
    case 'Achieved': return 'success'
    case 'On Track': return 'info'
    case 'In Progress': return 'warning'
    case 'Needs Attention': return 'danger'
    default: return 'secondary'
  }
}
</script>
