<template>
  <div class="parent-chatbot">
    <!-- Chat Toggle Button -->
    <Button
      v-if="!isOpen"
      @click="openChat"
      icon="pi pi-comments"
      class="p-button-rounded p-button-success chatbot-toggle"
      :label="unreadCount > 0 ? `(${unreadCount})` : ''"
      v-tooltip.top="'Ask questions about IEP/504 processes'"
    />

    <!-- Chat Window -->
    <div v-if="isOpen" class="chatbot-window">
      <div class="chatbot-header">
        <h3 class="chatbot-title">
          <i class="pi pi-robot mr-2"></i>
          IEP/504 Assistant
        </h3>
        <Button
          @click="closeChat"
          icon="pi pi-times"
          class="p-button-text p-button-sm"
        />
      </div>

      <!-- Chat Messages -->
      <div class="chatbot-messages" ref="messagesContainer">
        <div
          v-for="message in messages"
          :key="message.id"
          :class="['message', message.type]"
        >
          <div class="message-content">
            <div v-if="message.type === 'bot'" class="message-avatar">
              <i class="pi pi-robot"></i>
            </div>
            <div class="message-bubble">
              <div v-html="message.content"></div>
              <div v-if="message.followUp" class="follow-up">
                <Button
                  @click="handleFollowUp(message.followUp)"
                  :label="message.followUp"
                  class="p-button-sm p-button-outlined"
                />
              </div>
            </div>
          </div>
          <div class="message-time">{{ formatTime(message.timestamp) }}</div>
        </div>

        <!-- Typing Indicator -->
        <div v-if="isTyping" class="message bot">
          <div class="message-content">
            <div class="message-avatar">
              <i class="pi pi-robot"></i>
            </div>
            <div class="message-bubble">
              <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Questions -->
      <div v-if="messages.length === 0" class="quick-questions">
        <h4>Common Questions:</h4>
        <div class="question-chips">
          <Chip
            v-for="question in quickQuestions"
            :key="question.id"
            :label="question.text"
            @click="askQuestion(question.text)"
            class="question-chip"
          />
        </div>
      </div>

      <!-- Input Area -->
      <div class="chatbot-input">
        <div class="input-group">
          <InputText
            v-model="currentMessage"
            @keyup.enter="sendMessage"
            placeholder="Ask about IEP/504 processes..."
            class="message-input"
            :disabled="isTyping"
          />
          <Button
            @click="sendMessage"
            icon="pi pi-send"
            class="p-button-success send-button"
            :disabled="!currentMessage.trim() || isTyping"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, watch } from 'vue'
import { useAuthStore } from '../stores/auth'
import { chatbotResponses, generateMeetingQuestions, detectDiscrepancies } from '../data/parentResources'

const authStore = useAuthStore()

// Chat state
const isOpen = ref(false)
const isTyping = ref(false)
const currentMessage = ref('')
const messages = ref([])
const unreadCount = ref(0)
const messagesContainer = ref(null)

// Quick questions for new users
const quickQuestions = ref([
  { id: 1, text: 'What\'s the difference between IEP and 504?' },
  { id: 2, text: 'How do I prepare for an IEP meeting?' },
  { id: 3, text: 'What accommodations are available?' },
  { id: 4, text: 'What are my rights as a parent?' },
  { id: 5, text: 'How do I know if my child needs an IEP?' },
  { id: 6, text: 'What should I do if I disagree with the school?' }
])

// Initialize with welcome message
onMounted(() => {
  if (messages.value.length === 0) {
    addMessage('bot', 'Hello! I\'m your IEP/504 assistant. I can help you understand processes, prepare for meetings, and answer questions about your child\'s education plan. What would you like to know?')
  }
})

// Watch for new messages to scroll to bottom
watch(messages, () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}, { deep: true })

const openChat = () => {
  isOpen.value = true
  unreadCount.value = 0
}

const closeChat = () => {
  isOpen.value = false
}

const addMessage = (type, content, followUp = null) => {
  const message = {
    id: Date.now(),
    type,
    content,
    followUp,
    timestamp: new Date()
  }
  messages.value.push(message)
  
  if (type === 'bot' && !isOpen.value) {
    unreadCount.value++
  }
}

const sendMessage = async () => {
  if (!currentMessage.value.trim() || isTyping.value) return

  const userMessage = currentMessage.value.trim()
  addMessage('user', userMessage)
  currentMessage.value = ''

  // Show typing indicator
  isTyping.value = true
  
  // Simulate AI processing time
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))

  // Generate response
  const response = await generateResponse(userMessage)
  addMessage('bot', response.content, response.followUp)
  
  isTyping.value = false
}

const askQuestion = (question) => {
  currentMessage.value = question
  sendMessage()
}

const generateResponse = async (userMessage) => {
  const message = userMessage.toLowerCase()
  
  // Check for specific question patterns
  if (message.includes('iep') && (message.includes('504') || message.includes('difference'))) {
    return chatbotResponses['iep-vs-504']
  }
  
  if (message.includes('meeting') || message.includes('prepare')) {
    return chatbotResponses['meeting-preparation']
  }
  
  if (message.includes('accommodation') || message.includes('support')) {
    return chatbotResponses['accommodations']
  }
  
  if (message.includes('right') || message.includes('legal')) {
    return chatbotResponses['rights']
  }
  
  if (message.includes('goal') && message.includes('service')) {
    return {
      content: 'I can help you check if your child\'s IEP goals align with their services. This is a common concern - goals should have corresponding services to support them. Would you like me to analyze your child\'s current plan?',
      followUp: 'Yes, analyze my child\'s plan'
    }
  }
  
  if (message.includes('stress') || message.includes('overwhelmed') || message.includes('difficult')) {
    return {
      content: 'I understand this process can be overwhelming. You\'re doing great by seeking help! Remember: you\'re your child\'s best advocate, and it\'s okay to ask questions. Here are some stress management tips: take breaks, connect with other parents, and celebrate small wins.',
      followUp: 'Connect me with parent support groups'
    }
  }
  
  // Default response for unrecognized questions
  return {
    content: 'That\'s a great question! I can help with IEP/504 processes, meeting preparation, accommodations, and parent rights. Could you be more specific about what you\'d like to know?',
    followUp: null
  }
}

const handleFollowUp = (followUp) => {
  if (followUp === 'Yes, analyze my child\'s plan') {
    addMessage('user', 'Please analyze my child\'s current IEP/504 plan')
    // Simulate plan analysis
    setTimeout(() => {
      addMessage('bot', 'I\'d be happy to help analyze your child\'s plan! To do this effectively, I would need to see the current IEP or 504 document. You can upload it or share the key details like goals, services, and accommodations. What would you prefer?')
    }, 1000)
  } else if (followUp === 'Connect me with parent support groups') {
    addMessage('user', 'I need support from other parents')
    setTimeout(() => {
      addMessage('bot', 'Connecting with other parents is so valuable! Here are some resources: 1) Local parent support groups through your school district, 2) Online communities like Understood.org, 3) State parent training centers, 4) Facebook groups for parents of children with similar needs. Would you like specific contact information for any of these?')
    }, 1000)
  } else {
    addMessage('user', followUp)
    setTimeout(() => {
      const response = generateResponse(followUp)
      addMessage('bot', response.content, response.followUp)
    }, 1000)
  }
}

const formatTime = (timestamp) => {
  return new Date(timestamp).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

// Expose methods for external use
defineExpose({
  openChat,
  closeChat,
  addMessage
})
</script>

<style scoped>
.parent-chatbot {
  position: relative;
}

.chatbot-toggle {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.chatbot-window {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 400px;
  height: 600px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  z-index: 1001;
}

.chatbot-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
  background: #f8fafc;
  border-radius: 12px 12px 0 0;
}

.chatbot-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.chatbot-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.message.user {
  align-items: flex-end;
}

.message.bot {
  align-items: flex-start;
}

.message-content {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  max-width: 80%;
}

.message.user .message-content {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #3b82f6;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 14px;
  flex-shrink: 0;
}

.message.user .message-avatar {
  background: #10b981;
}

.message-bubble {
  background: #f3f4f6;
  padding: 12px 16px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.4;
}

.message.user .message-bubble {
  background: #3b82f6;
  color: white;
}

.follow-up {
  margin-top: 8px;
}

.message-time {
  font-size: 11px;
  color: #6b7280;
  margin: 0 8px;
}

.typing-indicator {
  display: flex;
  gap: 4px;
  align-items: center;
}

.typing-indicator span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #6b7280;
  animation: typing 1.4s infinite ease-in-out;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
    opacity: 0.5;
  }
  30% {
    transform: translateY(-10px);
    opacity: 1;
  }
}

.quick-questions {
  padding: 16px;
  border-top: 1px solid #e5e7eb;
}

.quick-questions h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #374151;
}

.question-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.question-chip {
  cursor: pointer;
  transition: all 0.2s;
}

.question-chip:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.chatbot-input {
  padding: 16px;
  border-top: 1px solid #e5e7eb;
  background: #f8fafc;
  border-radius: 0 0 12px 12px;
}

.input-group {
  display: flex;
  gap: 8px;
  align-items: center;
}

.message-input {
  flex: 1;
  border-radius: 20px;
  border: 1px solid #d1d5db;
  padding: 8px 16px;
  font-size: 14px;
}

.message-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.send-button {
  border-radius: 50%;
  width: 40px;
  height: 40px;
  padding: 0;
}

/* Mobile responsiveness */
@media (max-width: 480px) {
  .chatbot-window {
    width: calc(100vw - 40px);
    height: calc(100vh - 40px);
    bottom: 20px;
    right: 20px;
    left: 20px;
  }
}
</style>
