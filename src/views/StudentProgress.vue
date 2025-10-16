<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Student Progress</h1>
        <p class="text-gray-600">Track IEP/504 goals and accommodations</p>
      </div>
      <Button 
        label="Back to Dashboard" 
        icon="pi pi-arrow-left" 
        class="p-button-outlined"
        @click="$router.push('/dashboard')"
      />
    </div>

    <!-- Student Selection -->
    <div class="card">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-semibold text-gray-900">Select Student</h2>
        <Button 
          label="Add Student" 
          icon="pi pi-plus" 
          class="p-button-sm"
          @click="showAddStudentDialog = true"
        />
      </div>
      
      <div v-if="students.length === 0" class="text-center py-8">
        <i class="pi pi-user text-4xl text-gray-300 mb-4"></i>
        <p class="text-gray-500 mb-4">No students found. Add a student to track progress.</p>
        <Button 
          label="Add Student" 
          @click="showAddStudentDialog = true"
        />
      </div>
      
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div 
          v-for="student in students" 
          :key="student.id"
          :class="['p-4 border rounded-lg cursor-pointer transition-all', 
                   selectedStudent?.id === student.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300']"
          @click="selectStudent(student)"
        >
          <div class="flex items-center space-x-3">
            <Avatar 
              :label="student.name.charAt(0)" 
              size="large"
              class="bg-primary-600 text-white"
            />
            <div class="flex-1">
              <h3 class="font-medium text-gray-900">{{ student.name }}</h3>
              <p class="text-sm text-gray-600">{{ student.grade }} • {{ student.school }}</p>
              <Tag 
                :value="student.planType" 
                :severity="student.planType === 'IEP' ? 'info' : 'success'"
                class="mt-1"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Student Details -->
    <div v-if="selectedStudent" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Student Information -->
      <div class="lg:col-span-1">
        <div class="card">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Student Information</h3>
          <div class="space-y-4">
            <div>
              <label class="text-sm font-medium text-gray-700">Name</label>
              <p class="text-gray-900">{{ selectedStudent.name }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-700">Grade</label>
              <p class="text-gray-900">{{ selectedStudent.grade }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-700">School</label>
              <p class="text-gray-900">{{ selectedStudent.school }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-700">Plan Type</label>
              <Tag 
                :value="selectedStudent.planType" 
                :severity="selectedStudent.planType === 'IEP' ? 'info' : 'success'"
              />
            </div>
            <div>
              <label class="text-sm font-medium text-gray-700">Plan Date</label>
              <p class="text-gray-900">{{ formatDate(selectedStudent.planDate) }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-700">Next Review</label>
              <p class="text-gray-900">{{ formatDate(selectedStudent.nextReview) }}</p>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="card mt-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div class="space-y-2">
            <Button 
              label="Schedule Meeting" 
              icon="pi pi-calendar-plus" 
              class="p-button-outlined w-full justify-start"
              @click="scheduleMeeting"
            />
            <Button 
              label="View Documents" 
              icon="pi pi-file" 
              class="p-button-outlined w-full justify-start"
              @click="$router.push('/documents')"
            />
            <Button 
              label="Message Teacher" 
              icon="pi pi-send" 
              class="p-button-outlined w-full justify-start"
              @click="$router.push('/communication')"
            />
          </div>
        </div>
      </div>

      <!-- Progress Tracking -->
      <div class="lg:col-span-2 space-y-6">
        <!-- IEP/504 Goals -->
        <div class="card">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900">{{ selectedStudent.planType }} Goals</h3>
            <Button 
              label="Add Goal" 
              icon="pi pi-plus" 
              class="p-button-sm"
              @click="showAddGoalDialog = true"
            />
          </div>
          
          <div v-if="selectedStudent.goals.length === 0" class="text-center py-8">
            <i class="pi pi-target text-4xl text-gray-300 mb-4"></i>
            <p class="text-gray-500">No goals set yet. Add goals to track progress.</p>
          </div>
          
          <div v-else class="space-y-4">
            <div 
              v-for="goal in selectedStudent.goals" 
              :key="goal.id"
              class="border border-gray-200 rounded-lg p-4"
            >
              <div class="flex items-start justify-between mb-3">
                <div class="flex-1">
                  <h4 class="font-medium text-gray-900">{{ goal.title }}</h4>
                  <p class="text-sm text-gray-600 mt-1">{{ goal.description }}</p>
                  <div class="flex items-center space-x-4 mt-2">
                    <span class="text-xs text-gray-500">Area: {{ goal.area }}</span>
                    <span class="text-xs text-gray-500">Target: {{ goal.targetDate }}</span>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-2xl font-bold text-primary-600">{{ goal.progress }}%</div>
                  <div class="text-xs text-gray-500">Progress</div>
                </div>
              </div>
              
              <ProgressBar 
                :value="goal.progress" 
                :showValue="false"
                class="mb-3"
              />
              
              <div class="flex items-center justify-between">
                <div class="flex space-x-2">
                  <Tag 
                    :value="goal.status" 
                    :severity="getStatusSeverity(goal.status)"
                    class="text-xs"
                  />
                  <Tag 
                    :value="goal.priority" 
                    severity="info"
                    class="text-xs"
                  />
                </div>
                <div class="flex space-x-2">
                  <Button 
                    icon="pi pi-pencil" 
                    class="p-button-text p-button-sm"
                    @click="editGoal(goal)"
                  />
                  <Button 
                    icon="pi pi-trash" 
                    class="p-button-text p-button-sm text-red-600"
                    @click="deleteGoal(goal.id)"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Accommodations & Services -->
        <div class="card">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900">Accommodations & Services</h3>
            <Button 
              label="Add Accommodation" 
              icon="pi pi-plus" 
              class="p-button-sm"
              @click="showAddAccommodationDialog = true"
            />
          </div>
          
          <div v-if="selectedStudent.accommodations.length === 0" class="text-center py-8">
            <i class="pi pi-cog text-4xl text-gray-300 mb-4"></i>
            <p class="text-gray-500">No accommodations set yet. Add accommodations to track implementation.</p>
          </div>
          
          <div v-else class="space-y-3">
            <div 
              v-for="accommodation in selectedStudent.accommodations" 
              :key="accommodation.id"
              class="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
            >
              <div class="flex-1">
                <h4 class="font-medium text-gray-900">{{ accommodation.title }}</h4>
                <p class="text-sm text-gray-600">{{ accommodation.description }}</p>
                <div class="flex items-center space-x-4 mt-1">
                  <span class="text-xs text-gray-500">Type: {{ accommodation.type }}</span>
                  <span class="text-xs text-gray-500">Frequency: {{ accommodation.frequency }}</span>
                </div>
              </div>
              <div class="flex items-center space-x-2">
                <Tag 
                  :value="accommodation.status" 
                  :severity="getAccommodationStatusSeverity(accommodation.status)"
                  class="text-xs"
                />
                <Button 
                  icon="pi pi-pencil" 
                  class="p-button-text p-button-sm"
                  @click="editAccommodation(accommodation)"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Progress Notes -->
        <div class="card">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Progress Notes</h3>
          <div class="space-y-4">
            <div 
              v-for="note in selectedStudent.progressNotes" 
              :key="note.id"
              class="border-l-4 border-primary-500 pl-4 py-2"
            >
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-900">{{ note.title }}</span>
                <span class="text-xs text-gray-500">{{ formatDate(note.date) }}</span>
              </div>
              <p class="text-sm text-gray-600 mt-1">{{ note.content }}</p>
              <div class="flex items-center space-x-2 mt-2">
                <Tag 
                  :value="note.author" 
                  severity="info"
                  class="text-xs"
                />
                <Tag 
                  :value="note.category" 
                  severity="success"
                  class="text-xs"
                />
              </div>
            </div>
          </div>
        </div>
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
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Plan Type</label>
          <Dropdown 
            v-model="newStudent.planType" 
            :options="planTypeOptions"
            class="w-full"
            placeholder="Select plan type"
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
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'

// Components
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Dropdown from 'primevue/dropdown'
import ProgressBar from 'primevue/progressbar'
import Tag from 'primevue/tag'
import Avatar from 'primevue/avatar'

const router = useRouter()
const toast = useToast()

const selectedStudent = ref(null)
const showAddStudentDialog = ref(false)
const showAddGoalDialog = ref(false)
const showAddAccommodationDialog = ref(false)
const addingStudent = ref(false)

const newStudent = reactive({
  name: '',
  grade: '',
  school: '',
  planType: ''
})

const gradeOptions = [
  'Pre-K', 'Kindergarten', '1st Grade', '2nd Grade', '3rd Grade',
  '4th Grade', '5th Grade', '6th Grade', '7th Grade', '8th Grade',
  '9th Grade', '10th Grade', '11th Grade', '12th Grade'
]

const planTypeOptions = [
  'IEP',
  '504 Plan'
]

// Sample student data
const students = ref([
  {
    id: '1',
    name: 'Alex Johnson',
    grade: '3rd Grade',
    school: 'Lincoln Elementary',
    planType: 'IEP',
    planDate: new Date('2024-01-15'),
    nextReview: new Date('2024-07-15'),
    goals: [
      {
        id: '1',
        title: 'Reading Comprehension',
        description: 'Improve reading comprehension skills by answering questions about grade-level texts',
        area: 'Reading',
        progress: 75,
        status: 'On Track',
        priority: 'High',
        targetDate: '2024-06-15'
      },
      {
        id: '2',
        title: 'Math Problem Solving',
        description: 'Solve multi-step word problems with 80% accuracy',
        area: 'Mathematics',
        progress: 60,
        status: 'Needs Support',
        priority: 'High',
        targetDate: '2024-06-15'
      },
      {
        id: '3',
        title: 'Social Skills',
        description: 'Participate in group activities and follow classroom rules',
        area: 'Social/Emotional',
        progress: 85,
        status: 'Exceeding',
        priority: 'Medium',
        targetDate: '2024-06-15'
      }
    ],
    accommodations: [
      {
        id: '1',
        title: 'Extended Time',
        description: 'Extended time on tests and assignments (1.5x)',
        type: 'Testing',
        frequency: 'All assessments',
        status: 'Implemented'
      },
      {
        id: '2',
        title: 'Preferential Seating',
        description: 'Seat near teacher and away from distractions',
        type: 'Environmental',
        frequency: 'Daily',
        status: 'Implemented'
      },
      {
        id: '3',
        title: 'Visual Aids',
        description: 'Use of graphic organizers and visual supports',
        type: 'Instructional',
        frequency: 'As needed',
        status: 'Partially Implemented'
      }
    ],
    progressNotes: [
      {
        id: '1',
        title: 'Reading Progress Update',
        content: 'Alex has shown significant improvement in reading comprehension. He can now answer 3 out of 4 questions correctly on grade-level texts.',
        author: 'Ms. Smith',
        category: 'Academic',
        date: new Date('2024-01-20')
      },
      {
        id: '2',
        title: 'Math Support Needed',
        content: 'Alex continues to struggle with multi-step word problems. Additional visual supports and step-by-step instruction are being provided.',
        author: 'Mr. Johnson',
        category: 'Academic',
        date: new Date('2024-01-18')
      }
    ]
  }
])

const selectStudent = (student) => {
  selectedStudent.value = student
}

const addStudent = async () => {
  try {
    addingStudent.value = true
    
    const student = {
      id: Date.now().toString(),
      name: newStudent.name,
      grade: newStudent.grade,
      school: newStudent.school,
      planType: newStudent.planType,
      planDate: new Date(),
      nextReview: new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000), // 6 months from now
      goals: [],
      accommodations: [],
      progressNotes: []
    }
    
    students.value.push(student)
    selectedStudent.value = student
    
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Student added successfully',
      life: 3000
    })
    
    showAddStudentDialog.value = false
    resetNewStudent()
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to add student',
      life: 3000
    })
  } finally {
    addingStudent.value = false
  }
}

const resetNewStudent = () => {
  newStudent.name = ''
  newStudent.grade = ''
  newStudent.school = ''
  newStudent.planType = ''
}

const scheduleMeeting = () => {
  router.push('/meetings')
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString()
}

const getStatusSeverity = (status) => {
  switch (status) {
    case 'Exceeding': return 'success'
    case 'On Track': return 'info'
    case 'Needs Support': return 'warn'
    case 'Not Met': return 'danger'
    default: return 'info'
  }
}

const getAccommodationStatusSeverity = (status) => {
  switch (status) {
    case 'Implemented': return 'success'
    case 'Partially Implemented': return 'warn'
    case 'Not Implemented': return 'danger'
    default: return 'info'
  }
}

const editGoal = (goal) => {
  // Implementation for editing goal
  console.log('Edit goal:', goal)
}

const deleteGoal = (goalId) => {
  if (selectedStudent.value) {
    selectedStudent.value.goals = selectedStudent.value.goals.filter(g => g.id !== goalId)
  }
}

const editAccommodation = (accommodation) => {
  // Implementation for editing accommodation
  console.log('Edit accommodation:', accommodation)
}

onMounted(() => {
  // Load student data
  if (students.value.length > 0) {
    selectedStudent.value = students.value[0]
  }
})
</script>
