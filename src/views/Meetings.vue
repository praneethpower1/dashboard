<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Meetings</h1>
        <p class="text-gray-600">Schedule and manage IEP meetings, conferences, and consultations</p>
      </div>
      <Button 
        label="Schedule Meeting" 
        icon="pi pi-calendar-plus" 
        @click="showScheduleDialog = true"
        class="mt-4 sm:mt-0"
      />
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-blue-100 text-blue-600">
            <i class="pi pi-calendar text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Upcoming</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.upcoming }}</p>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-green-100 text-green-600">
            <i class="pi pi-check-circle text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Completed</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.completed }}</p>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-yellow-100 text-yellow-600">
            <i class="pi pi-clock text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">This Week</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.thisWeek }}</p>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-purple-100 text-purple-600">
            <i class="pi pi-users text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Participants</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.participants }}</p>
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
              placeholder="Search meetings..."
              class="pl-10 w-full"
            />
          </div>
        </div>
        <div class="sm:w-48">
          <Dropdown 
            v-model="selectedType" 
            :options="meetingTypeOptions"
            placeholder="All Types"
            class="w-full"
          />
        </div>
        <div class="sm:w-48">
          <Dropdown 
            v-model="selectedStatus" 
            :options="statusOptions"
            placeholder="All Status"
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

    <!-- Meetings List -->
    <div class="space-y-4">
      <div 
        v-for="meeting in filteredMeetings" 
        :key="meeting.id"
        class="card hover:shadow-md transition-shadow"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center mb-2">
              <h3 class="font-semibold text-gray-900 mr-3">{{ meeting.title }}</h3>
              <Tag 
                :value="meeting.type" 
                :severity="getTypeSeverity(meeting.type)"
                class="text-xs"
              />
              <Tag 
                :value="meeting.status" 
                :severity="getStatusSeverity(meeting.status)"
                class="text-xs ml-2"
              />
            </div>
            
            <p class="text-gray-600 mb-3">{{ meeting.description }}</p>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div class="flex items-center text-gray-500">
                <i class="pi pi-calendar mr-2"></i>
                <span>{{ formatDate(meeting.date) }}</span>
              </div>
              <div class="flex items-center text-gray-500">
                <i class="pi pi-clock mr-2"></i>
                <span>{{ meeting.time }}</span>
              </div>
              <div class="flex items-center text-gray-500">
                <i class="pi pi-map-marker mr-2"></i>
                <span>{{ meeting.location }}</span>
              </div>
            </div>
            
            <div class="mt-3">
              <div class="flex items-center text-sm text-gray-500 mb-2">
                <i class="pi pi-users mr-2"></i>
                <span>Participants:</span>
              </div>
              <div class="flex flex-wrap gap-2">
                <Tag 
                  v-for="participant in meeting.participants" 
                  :key="participant"
                  :value="participant"
                  severity="secondary"
                  class="text-xs"
                />
              </div>
            </div>
          </div>
          
          <div class="flex items-center space-x-2 ml-4">
            <Button 
              icon="pi pi-eye" 
              class="p-button-text p-button-sm"
              @click="viewMeeting(meeting)"
            />
            <Button 
              icon="pi pi-edit" 
              class="p-button-text p-button-sm"
              @click="editMeeting(meeting)"
            />
            <Button 
              icon="pi pi-trash" 
              class="p-button-text p-button-sm text-red-600"
              @click="deleteMeeting(meeting)"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="filteredMeetings.length === 0" class="text-center py-12">
      <i class="pi pi-calendar text-4xl text-gray-300 mb-4"></i>
      <h3 class="text-lg font-medium text-gray-900 mb-2">No meetings found</h3>
      <p class="text-gray-600 mb-4">Schedule your first IEP meeting to get started.</p>
      <Button 
        label="Schedule Meeting" 
        icon="pi pi-calendar-plus"
        @click="showScheduleDialog = true"
      />
    </div>

    <!-- Schedule Meeting Dialog -->
    <Dialog 
      v-model:visible="showScheduleDialog" 
      header="Schedule New Meeting" 
      :modal="true"
      class="w-full max-w-2xl"
    >
      <form @submit.prevent="scheduleMeeting" class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Meeting Title</label>
            <InputText 
              v-model="newMeeting.title" 
              class="w-full"
              placeholder="e.g., Annual IEP Review"
              required
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Meeting Type</label>
            <Dropdown 
              v-model="newMeeting.type" 
              :options="meetingTypeOptions"
              class="w-full"
              placeholder="Select type"
              required
            />
          </div>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
          <Textarea 
            v-model="newMeeting.description" 
            class="w-full"
            rows="3"
            placeholder="Meeting agenda and objectives..."
          />
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <Calendar 
              v-model="newMeeting.date" 
              class="w-full"
              :minDate="new Date()"
              required
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Time</label>
            <InputText 
              v-model="newMeeting.time" 
              class="w-full"
              placeholder="e.g., 2:00 PM"
              required
            />
          </div>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Location</label>
          <InputText 
            v-model="newMeeting.location" 
            class="w-full"
            placeholder="e.g., School Conference Room A"
            required
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Participants</label>
          <MultiSelect 
            v-model="newMeeting.participants" 
            :options="participantOptions"
            class="w-full"
            placeholder="Select participants"
            :maxSelectedLabels="3"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Reminder</label>
          <Dropdown 
            v-model="newMeeting.reminder" 
            :options="reminderOptions"
            class="w-full"
            placeholder="Select reminder time"
          />
        </div>
      </form>
      
      <template #footer>
        <Button 
          label="Cancel" 
          class="p-button-text" 
          @click="showScheduleDialog = false"
        />
        <Button 
          label="Schedule Meeting" 
          @click="scheduleMeeting"
          :loading="scheduling"
        />
      </template>
    </Dialog>

    <!-- Meeting Details Dialog -->
    <Dialog 
      v-model:visible="showMeetingDetails" 
      :header="selectedMeeting?.title || 'Meeting Details'"
      :modal="true"
      class="w-full max-w-2xl"
    >
      <div v-if="selectedMeeting" class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
            <p class="text-gray-900">{{ formatDate(selectedMeeting.date) }} at {{ selectedMeeting.time }}</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <p class="text-gray-900">{{ selectedMeeting.location }}</p>
          </div>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <p class="text-gray-900">{{ selectedMeeting.description }}</p>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Participants</label>
          <div class="flex flex-wrap gap-2">
            <Tag 
              v-for="participant in selectedMeeting.participants" 
              :key="participant"
              :value="participant"
              severity="info"
              class="text-xs"
            />
          </div>
        </div>
        
        <div class="flex items-center justify-between pt-4 border-t border-gray-200">
          <div class="flex items-center space-x-2">
            <Button 
              label="Edit" 
              icon="pi pi-edit" 
              class="p-button-outlined"
              @click="editMeeting(selectedMeeting)"
            />
            <Button 
              label="Join Meeting" 
              icon="pi pi-video" 
              @click="joinMeeting(selectedMeeting)"
            />
          </div>
          <div class="flex items-center space-x-2">
            <Button 
              label="Send Reminder" 
              icon="pi pi-send" 
              class="p-button-outlined"
              @click="sendReminder(selectedMeeting)"
            />
            <Button 
              label="Cancel Meeting" 
              icon="pi pi-times" 
              class="p-button-danger p-button-outlined"
              @click="cancelMeeting(selectedMeeting)"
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
import { useAuthStore } from '../stores/auth'

// Components
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Dropdown from 'primevue/dropdown'
import Calendar from 'primevue/calendar'
import MultiSelect from 'primevue/multiselect'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'

const toast = useToast()
const authStore = useAuthStore()

const showScheduleDialog = ref(false)
const showMeetingDetails = ref(false)
const showAdvancedFilters = ref(false)
const scheduling = ref(false)
const searchQuery = ref('')
const selectedType = ref('All Types')
const selectedStatus = ref('All Status')
const selectedMeeting = ref(null)

const newMeeting = reactive({
  title: '',
  type: '',
  description: '',
  date: null,
  time: '',
  location: '',
  participants: [],
  reminder: ''
})

const stats = ref({
  upcoming: 3,
  completed: 12,
  thisWeek: 2,
  participants: 8
})

const meetings = ref([
  {
    id: '1',
    title: 'Annual IEP Review - Alex Johnson',
    type: 'IEP Review',
    description: 'Annual review of Alex\'s IEP goals and progress. Discussion of new accommodations and modifications.',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    time: '2:00 PM',
    location: 'School Conference Room A',
    status: 'scheduled',
    participants: ['Ms. Sarah Johnson (Teacher)', 'Dr. Michael Chen (Psychologist)', 'Ms. Lisa Brown (Principal)'],
    reminder: '1 day before'
  },
  {
    id: '2',
    title: 'Progress Review Meeting',
    type: 'Progress Review',
    description: 'Quarterly progress review to assess current goals and make adjustments.',
    date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    time: '10:00 AM',
    location: 'Virtual Meeting',
    status: 'scheduled',
    participants: ['Ms. Sarah Johnson (Teacher)', 'Parent'],
    reminder: '2 hours before'
  },
  {
    id: '3',
    title: 'Initial Evaluation Meeting',
    type: 'Evaluation',
    description: 'Initial evaluation to determine eligibility for special education services.',
    date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    time: '1:00 PM',
    location: 'School Conference Room B',
    status: 'completed',
    participants: ['Dr. Michael Chen (Psychologist)', 'Ms. Sarah Johnson (Teacher)', 'Parent'],
    reminder: '1 day before'
  }
])

const meetingTypeOptions = [
  'All Types',
  'IEP Review',
  'Progress Review',
  'Evaluation',
  'Transition Planning',
  'Parent Conference'
]

const statusOptions = [
  'All Status',
  'Scheduled',
  'Completed',
  'Cancelled'
]

const participantOptions = [
  'Ms. Sarah Johnson (Special Education Teacher)',
  'Dr. Michael Chen (School Psychologist)',
  'Ms. Lisa Brown (Principal)',
  'Mr. David Wilson (Speech Therapist)',
  'Ms. Jennifer Davis (Occupational Therapist)',
  'Parent/Guardian',
  'Student (if appropriate)',
  'Advocate',
  'Other Service Provider'
]

const reminderOptions = [
  'No Reminder',
  '15 minutes before',
  '1 hour before',
  '2 hours before',
  '1 day before',
  '1 week before'
]

const filteredMeetings = computed(() => {
  let filtered = meetings.value

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(meeting =>
      meeting.title.toLowerCase().includes(query) ||
      meeting.description.toLowerCase().includes(query) ||
      meeting.participants.some(p => p.toLowerCase().includes(query))
    )
  }

  // Filter by type
  if (selectedType.value !== 'All Types') {
    filtered = filtered.filter(meeting => meeting.type === selectedType.value)
  }

  // Filter by status
  if (selectedStatus.value !== 'All Status') {
    filtered = filtered.filter(meeting => meeting.status === selectedStatus.value)
  }

  return filtered
})

const getTypeSeverity = (type) => {
  const severityMap = {
    'IEP Review': 'danger',
    'Progress Review': 'info',
    'Evaluation': 'warning',
    'Transition Planning': 'success',
    'Parent Conference': 'secondary'
  }
  return severityMap[type] || 'info'
}

const getStatusSeverity = (status) => {
  const severityMap = {
    'scheduled': 'info',
    'completed': 'success',
    'cancelled': 'danger'
  }
  return severityMap[status] || 'info'
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const viewMeeting = (meeting) => {
  selectedMeeting.value = meeting
  showMeetingDetails.value = true
}

const editMeeting = (meeting) => {
  // Implementation for editing meeting
  toast.add({
    severity: 'info',
    summary: 'Edit Meeting',
    detail: 'Meeting editing feature coming soon',
    life: 2000
  })
}

const deleteMeeting = (meeting) => {
  const index = meetings.value.findIndex(m => m.id === meeting.id)
  if (index !== -1) {
    meetings.value.splice(index, 1)
    toast.add({
      severity: 'success',
      summary: 'Meeting Deleted',
      detail: 'Meeting has been removed from your schedule',
      life: 3000
    })
  }
}

const scheduleMeeting = async () => {
  try {
    scheduling.value = true
    
    const meeting = {
      id: Date.now().toString(),
      ...newMeeting,
      status: 'scheduled',
      createdAt: new Date().toISOString()
    }
    
    meetings.value.unshift(meeting)
    
    // Send notifications
    await sendMeetingNotifications(meeting)
    
    toast.add({
      severity: 'success',
      summary: 'Meeting Scheduled',
      detail: `${meeting.title} has been scheduled for ${formatDate(meeting.date)}. Notifications sent!`,
      life: 3000
    })
    
    showScheduleDialog.value = false
    resetForm()
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to schedule meeting',
      life: 3000
    })
  } finally {
    scheduling.value = false
  }
}

const resetForm = () => {
  newMeeting.title = ''
  newMeeting.type = ''
  newMeeting.description = ''
  newMeeting.date = null
  newMeeting.time = ''
  newMeeting.location = ''
  newMeeting.participants = []
  newMeeting.reminder = ''
}

const joinMeeting = (meeting) => {
  toast.add({
    severity: 'info',
    summary: 'Join Meeting',
    detail: `Joining ${meeting.title}...`,
    life: 2000
  })
}

const sendMeetingNotifications = async (meeting) => {
  try {
    const user = authStore.user
    const student = { name: 'Alex Johnson' } // In real app, get from student data
    
    const meetingData = {
      student,
      meetingType: meeting.type,
      date: meeting.date,
      time: meeting.time,
      location: meeting.location,
      attendees: meeting.participants.map(p => ({
        name: p.split(' (')[0],
        role: p.split(' (')[1]?.replace(')', '') || 'Participant'
      })),
      agenda: meeting.description ? [meeting.description] : ['General discussion']
    }
    
    const recipientEmail = user?.email || 'demo@parent.com'
    const recipientPhone = user?.phone || '+1234567890'
    
    // Simulate sending notifications
    console.log('📧 Email notification sent to:', recipientEmail)
    console.log('📱 SMS notification sent to:', recipientPhone)
    
    // TODO: Implement actual notification service integration
    // await notificationService.sendEmail(recipientEmail, meetingData)
    // await notificationService.sendSMS(recipientPhone, meetingData)
    
  } catch (error) {
    console.error('Failed to send notifications:', error)
    toast.add({
      severity: 'error',
      summary: 'Notification Error',
      detail: 'Failed to send meeting notifications',
      life: 3000
    })
  }
}

const sendReminder = async (meeting) => {
  try {
    const user = authStore.user
    const student = { name: 'Alex Johnson' } // In real app, get from student data
    
    const meetingData = {
      student,
      meetingType: meeting.type,
      date: meeting.date,
      time: meeting.time,
      location: meeting.location,
      attendees: meeting.participants.map(p => ({
        name: p.split(' (')[0],
        role: p.split(' (')[1]?.replace(')', '') || 'Participant'
      })),
      agenda: meeting.description ? [meeting.description] : ['General discussion']
    }
    
    const recipientEmail = user?.email || 'demo@parent.com'
    const recipientPhone = user?.phone || '+1234567890'
    
    // Simulate sending reminder
    console.log('📧 Reminder sent to:', recipientEmail)
    console.log('📱 SMS reminder sent to:', recipientPhone)
    
    // TODO: Implement actual reminder service integration
    // await notificationService.sendReminder(recipientEmail, meetingData)
    
    toast.add({
      severity: 'success',
      summary: 'Reminder Sent',
      detail: `Reminder sent for ${meeting.title}`,
      life: 2000
    })
  } catch (error) {
    console.error('Failed to send reminder:', error)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to send reminder',
      life: 3000
    })
  }
}

const cancelMeeting = (meeting) => {
  meeting.status = 'cancelled'
  toast.add({
    severity: 'warning',
    summary: 'Meeting Cancelled',
    detail: `${meeting.title} has been cancelled`,
    life: 3000
  })
}

onMounted(() => {
  // Load meetings
  console.log('Loading meetings...')
})
</script>
