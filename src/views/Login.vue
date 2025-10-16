<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <div class="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary-100">
          <i class="pi pi-graduation-cap text-primary-600 text-xl"></i>
        </div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Education Resource Hub
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Universal learning platform for students, parents, and educators
        </p>
      </div>
      
      <form class="mt-8 space-y-6" @submit.prevent="handleLogin">
        <div class="space-y-4">
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700">
              Email address
            </label>
            <div class="mt-1">
              <InputText
                id="email"
                v-model="form.email"
                type="email"
                autocomplete="email"
                required
                class="w-full"
                placeholder="Enter your email"
              />
            </div>
          </div>
          
          <div>
            <label for="password" class="block text-sm font-medium text-gray-700">
              Password
            </label>
            <div class="mt-1">
              <Password
                v-model="form.password"
                :feedback="false"
                toggleMask
                class="w-full"
                placeholder="Enter your password"
              />
            </div>
          </div>
        </div>

        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <Checkbox 
              v-model="form.rememberMe" 
              binary
              inputId="remember-me"
            />
            <label for="remember-me" class="ml-2 block text-sm text-gray-900">
              Remember me
            </label>
          </div>

          <div class="text-sm">
            <a href="#" class="font-medium text-primary-600 hover:text-primary-500">
              Forgot your password?
            </a>
          </div>
        </div>

        <div>
          <Button
            type="submit"
            :loading="loading"
            class="w-full"
            label="Sign in"
          />
        </div>

        <!-- Demo Credentials -->
        <div class="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 class="text-sm font-medium text-blue-900 mb-2">
            <i class="pi pi-users mr-1"></i>
            IEP/504 Demo Access
          </h3>
          <div class="text-xs text-blue-700 space-y-1">
            <p><strong>Parent/Guardian:</strong> demo@parent.com / demo123</p>
            <p><strong>Teacher/Educator:</strong> teacher@school.edu / demo123</p>
            <p><strong>Student:</strong> alex@student.com / demo123</p>
            <p><strong>School Counselor:</strong> counselor@school.edu / demo123</p>
            <p><strong>Administrator:</strong> admin@school.edu / demo123</p>
          </div>
          <div class="mt-2 text-xs text-blue-600">
            <i class="pi pi-info-circle mr-1"></i>
            Each role has access to relevant IEP/504 resources and features
          </div>
        </div>

        <div class="text-center">
          <span class="text-sm text-gray-600">
            Don't have an account?
            <a 
              href="#" 
              class="font-medium text-primary-600 hover:text-primary-500"
              @click="showSignUp = true"
            >
              Sign up
            </a>
          </span>
        </div>
      </form>
    </div>

    <!-- Sign Up Dialog -->
    <Dialog 
      v-model:visible="showSignUp" 
      header="Create Account" 
      :modal="true"
      class="w-full max-w-md"
    >
      <form @submit.prevent="handleSignUp" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
          <InputText 
            v-model="signUpForm.name" 
            class="w-full"
            placeholder="Enter your full name"
            required
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
          <InputText 
            v-model="signUpForm.email" 
            type="email"
            class="w-full"
            placeholder="Enter your email"
            required
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
          <Password
            v-model="signUpForm.password"
            :feedback="true"
            toggleMask
            class="w-full"
            placeholder="Create a password"
            required
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Role</label>
          <Dropdown 
            v-model="signUpForm.role" 
            :options="roleOptions"
            class="w-full"
            placeholder="Select your role"
            required
          />
        </div>
        
        <div v-if="signUpForm.role === 'parent'">
          <label class="block text-sm font-medium text-gray-700 mb-2">Student ID (Optional)</label>
          <InputText 
            v-model="signUpForm.studentId" 
            class="w-full"
            placeholder="Enter student ID if available"
          />
        </div>
      </form>
      
      <template #footer>
        <Button 
          label="Cancel" 
          class="p-button-text" 
          @click="showSignUp = false"
        />
        <Button 
          label="Create Account" 
          @click="handleSignUp"
          :loading="loading"
        />
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useToast } from 'primevue/usetoast'

// Components
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Checkbox from 'primevue/checkbox'
import Dialog from 'primevue/dialog'
import Dropdown from 'primevue/dropdown'

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const loading = ref(false)
const showSignUp = ref(false)

const form = reactive({
  email: '',
  password: '',
  rememberMe: false
})

const signUpForm = reactive({
  name: '',
  email: '',
  password: '',
  role: '',
  studentId: ''
})

const roleOptions = [
  { 
    label: 'Parent/Guardian', 
    value: 'parent',
    description: 'Advocate for your child\'s IEP/504 needs'
  },
  { 
    label: 'Teacher/Educator', 
    value: 'educator',
    description: 'Implement IEP/504 accommodations'
  },
  { 
    label: 'Student', 
    value: 'student',
    description: 'Understand your accommodations'
  },
  { 
    label: 'School Counselor', 
    value: 'counselor',
    description: 'Support IEP/504 process'
  },
  { 
    label: 'Administrator', 
    value: 'admin',
    description: 'Oversee IEP/504 compliance'
  },
  { 
    label: 'Tutor', 
    value: 'tutor',
    description: 'Provide additional support'
  },
  { 
    label: 'Community Member', 
    value: 'community',
    description: 'Support families and students'
  }
]

const handleLogin = async () => {
  try {
    loading.value = true
    await authStore.signIn(form.email, form.password)
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Welcome back!',
      life: 3000
    })
    router.push('/dashboard')
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.message || 'Login failed',
      life: 3000
    })
  } finally {
    loading.value = false
  }
}

const handleSignUp = async () => {
  try {
    loading.value = true
    await authStore.signUp(signUpForm.email, signUpForm.password, {
      name: signUpForm.name,
      role: signUpForm.role,
      studentId: signUpForm.studentId
    })
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Account created successfully!',
      life: 3000
    })
    showSignUp.value = false
    router.push('/dashboard')
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.message || 'Sign up failed',
      life: 3000
    })
  } finally {
    loading.value = false
  }
}
</script>
