<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Communication</h1>
        <p class="text-gray-600">Stay connected with your child's education team</p>
      </div>
      <Button 
        label="New Message" 
        icon="pi pi-plus" 
        @click="showNewMessageDialog = true"
        class="mt-4 sm:mt-0"
      />
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-blue-100 text-blue-600">
            <i class="pi pi-comments text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Total Messages</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.totalMessages }}</p>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-green-100 text-green-600">
            <i class="pi pi-check text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Unread</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.unreadMessages }}</p>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center">
          <div class="p-3 rounded-full bg-purple-100 text-purple-600">
            <i class="pi pi-users text-xl"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Contacts</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.contacts }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Conversations List -->
      <div class="lg:col-span-1">
        <div class="card">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold text-gray-900">Conversations</h2>
            <Button 
              icon="pi pi-search" 
              class="p-button-text p-button-sm"
              @click="showSearch = !showSearch"
            />
          </div>
          
          <div v-if="showSearch" class="mb-4">
            <InputText 
              v-model="searchQuery" 
              placeholder="Search conversations..."
              class="w-full"
            />
          </div>
          
          <div class="space-y-2">
            <div 
              v-for="conversation in filteredConversations" 
              :key="conversation.id"
              class="p-3 rounded-lg cursor-pointer transition-colors"
              :class="selectedConversation?.id === conversation.id ? 'bg-primary-50 border border-primary-200' : 'hover:bg-gray-50'"
              @click="selectConversation(conversation)"
            >
              <div class="flex items-center space-x-3">
                <Avatar 
                  :label="conversation.contact.name.charAt(0)" 
                  :class="conversation.unread ? 'bg-primary-600' : 'bg-gray-400'"
                />
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between">
                    <p class="font-medium text-gray-900 truncate">{{ conversation.contact.name }}</p>
                    <span class="text-xs text-gray-500">{{ formatTime(conversation.lastMessage.createdAt) }}</span>
                  </div>
                  <p class="text-sm text-gray-600 truncate">{{ conversation.lastMessage.content }}</p>
                  <div v-if="conversation.unread" class="flex items-center mt-1">
                    <Badge :value="conversation.unreadCount" severity="danger" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Chat Area -->
      <div class="lg:col-span-2">
        <div v-if="!selectedConversation" class="card h-96 flex items-center justify-center">
          <div class="text-center">
            <i class="pi pi-comments text-4xl text-gray-300 mb-4"></i>
            <p class="text-gray-500">Select a conversation to start messaging</p>
          </div>
        </div>
        
        <div v-else class="card h-96 flex flex-col">
          <!-- Chat Header -->
          <div class="flex items-center justify-between p-4 border-b border-gray-200">
            <div class="flex items-center space-x-3">
              <Avatar 
                :label="selectedConversation.contact.name.charAt(0)" 
                class="bg-primary-600"
              />
              <div>
                <h3 class="font-medium text-gray-900">{{ selectedConversation.contact.name }}</h3>
                <p class="text-sm text-gray-500">{{ selectedConversation.contact.role }}</p>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <Button 
                icon="pi pi-phone" 
                class="p-button-text p-button-sm"
                @click="startCall"
              />
              <Button 
                icon="pi pi-video" 
                class="p-button-text p-button-sm"
                @click="startVideoCall"
              />
              <Button 
                icon="pi pi-ellipsis-v" 
                class="p-button-text p-button-sm"
                @click="showContactMenu = !showContactMenu"
              />
            </div>
          </div>

          <!-- Messages -->
          <div class="flex-1 overflow-y-auto p-4 space-y-4">
            <div 
              v-for="message in selectedConversation.messages" 
              :key="message.id"
              class="flex"
              :class="message.sender === 'me' ? 'justify-end' : 'justify-start'"
            >
              <div 
                class="max-w-xs lg:max-w-md px-4 py-2 rounded-lg"
                :class="message.sender === 'me' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-900'"
              >
                <p class="text-sm">{{ message.content }}</p>
                <p 
                  class="text-xs mt-1"
                  :class="message.sender === 'me' ? 'text-primary-100' : 'text-gray-500'"
                >
                  {{ formatTime(message.createdAt) }}
                </p>
              </div>
            </div>
          </div>

          <!-- Message Input -->
          <div class="p-4 border-t border-gray-200">
            <div class="flex items-center space-x-2">
              <InputText 
                v-model="newMessage" 
                placeholder="Type your message..."
                class="flex-1"
                @keyup.enter="sendMessage"
              />
              <Button 
                icon="pi pi-send" 
                @click="sendMessage"
                :disabled="!newMessage.trim()"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- New Message Dialog -->
    <Dialog 
      v-model:visible="showNewMessageDialog" 
      header="New Message" 
      :modal="true"
      class="w-full max-w-md"
    >
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">To</label>
          <Dropdown 
            v-model="newMessageRecipient" 
            :options="contactOptions"
            class="w-full"
            placeholder="Select recipient"
            filter
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Subject</label>
          <InputText 
            v-model="newMessageSubject" 
            class="w-full"
            placeholder="Message subject"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Message</label>
          <Textarea 
            v-model="newMessageContent" 
            class="w-full"
            rows="4"
            placeholder="Type your message..."
          />
        </div>
      </div>
      
      <template #footer>
        <Button 
          label="Cancel" 
          class="p-button-text" 
          @click="showNewMessageDialog = false"
        />
        <Button 
          label="Send Message" 
          @click="sendNewMessage"
          :loading="sendingMessage"
        />
      </template>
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
import Avatar from 'primevue/avatar'
import Badge from 'primevue/badge'
import Dialog from 'primevue/dialog'

const toast = useToast()

const showNewMessageDialog = ref(false)
const showSearch = ref(false)
const showContactMenu = ref(false)
const searchQuery = ref('')
const selectedConversation = ref(null)
const newMessage = ref('')
const sendingMessage = ref(false)

const newMessageRecipient = ref('')
const newMessageSubject = ref('')
const newMessageContent = ref('')

const stats = ref({
  totalMessages: 24,
  unreadMessages: 3,
  contacts: 8
})

const conversations = ref([
  {
    id: '1',
    contact: {
      name: 'Ms. Sarah Johnson',
      role: 'Special Education Teacher',
      email: 'sarah.johnson@school.edu'
    },
    lastMessage: {
      content: 'Alex has been making great progress with reading comprehension!',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
    },
    unread: true,
    unreadCount: 2,
    messages: [
      {
        id: '1',
        content: 'Hi! I wanted to update you on Alex\'s progress this week.',
        sender: 'them',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
      },
      {
        id: '2',
        content: 'Alex has been making great progress with reading comprehension!',
        sender: 'them',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
      }
    ]
  },
  {
    id: '2',
    contact: {
      name: 'Dr. Michael Chen',
      role: 'School Psychologist',
      email: 'michael.chen@school.edu'
    },
    lastMessage: {
      content: 'The assessment results are ready for review.',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
    },
    unread: false,
    unreadCount: 0,
    messages: [
      {
        id: '1',
        content: 'The assessment results are ready for review.',
        sender: 'them',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
      }
    ]
  }
])

const contactOptions = [
  { label: 'Ms. Sarah Johnson - Special Education Teacher', value: 'sarah' },
  { label: 'Dr. Michael Chen - School Psychologist', value: 'michael' },
  { label: 'Ms. Lisa Brown - Principal', value: 'lisa' },
  { label: 'Mr. David Wilson - Speech Therapist', value: 'david' }
]

const filteredConversations = computed(() => {
  if (!searchQuery.value) return conversations.value
  
  return conversations.value.filter(conversation =>
    conversation.contact.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    conversation.lastMessage.content.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

const selectConversation = (conversation) => {
  selectedConversation.value = conversation
  // Mark as read
  conversation.unread = false
  conversation.unreadCount = 0
}

const sendMessage = () => {
  if (!newMessage.value.trim() || !selectedConversation.value) return
  
  const message = {
    id: Date.now().toString(),
    content: newMessage.value,
    sender: 'me',
    createdAt: new Date()
  }
  
  selectedConversation.value.messages.push(message)
  selectedConversation.value.lastMessage = message
  newMessage.value = ''
}

const sendNewMessage = async () => {
  try {
    sendingMessage.value = true
    
    // Implementation for sending new message
    console.log('Sending message:', {
      recipient: newMessageRecipient.value,
      subject: newMessageSubject.value,
      content: newMessageContent.value
    })
    
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Message sent successfully',
      life: 3000
    })
    
    showNewMessageDialog.value = false
    resetNewMessageForm()
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to send message',
      life: 3000
    })
  } finally {
    sendingMessage.value = false
  }
}

const resetNewMessageForm = () => {
  newMessageRecipient.value = ''
  newMessageSubject.value = ''
  newMessageContent.value = ''
}

const startCall = () => {
  toast.add({
    severity: 'info',
    summary: 'Call',
    detail: 'Starting voice call...',
    life: 2000
  })
}

const startVideoCall = () => {
  toast.add({
    severity: 'info',
    summary: 'Video Call',
    detail: 'Starting video call...',
    life: 2000
  })
}

const formatTime = (date) => {
  const now = new Date()
  const messageDate = new Date(date)
  const diffInHours = (now - messageDate) / (1000 * 60 * 60)
  
  if (diffInHours < 1) {
    return 'Just now'
  } else if (diffInHours < 24) {
    return `${Math.floor(diffInHours)}h ago`
  } else {
    return messageDate.toLocaleDateString()
  }
}

onMounted(() => {
  // Load conversations
  console.log('Loading conversations...')
})
</script>

