<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Profile Settings</h1>
        <p class="text-gray-600">Manage your account and preferences</p>
      </div>
      <Button 
        label="Save Changes" 
        @click="saveProfile"
        :loading="saving"
      />
    </div>

    <!-- Profile Overview -->
    <div class="card">
      <div class="flex items-center space-x-6">
        <div class="relative">
          <Avatar 
            :label="user?.name?.charAt(0) || 'U'" 
            size="xlarge"
            class="bg-primary-600 text-white"
          />
          <Button 
            icon="pi pi-camera" 
            class="p-button-rounded p-button-sm absolute bottom-0 right-0"
            @click="changeProfilePicture"
          />
        </div>
        <div class="flex-1">
          <h2 class="text-xl font-semibold text-gray-900">{{ user?.name || 'User' }}</h2>
          <p class="text-gray-600">{{ user?.email || 'user@example.com' }}</p>
          <div class="mt-2">
            <Tag 
              :value="getCurrentRoleLabel()" 
              severity="info" 
              class="mr-2"
            />
            <span class="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              IEP/504 {{ getCurrentRoleLabel().split('/')[0] }}
            </span>
          </div>
        </div>
        <div class="text-right">
          <p class="text-sm text-gray-500">Member since</p>
          <p class="font-medium text-gray-900">{{ formatDate(user?.createdAt) }}</p>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Personal Information -->
      <div class="lg:col-span-2">
        <div class="card">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <InputText 
                v-model="profileForm.name" 
                class="w-full"
                placeholder="Enter your full name"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <InputText 
                v-model="profileForm.email" 
                type="email"
                class="w-full"
                placeholder="Enter your email"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
              <InputText 
                v-model="profileForm.phone" 
                class="w-full"
                placeholder="Enter your phone number"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                <i class="pi pi-user mr-1"></i>
                Your Role in IEP/504 Process
              </label>
              <Dropdown 
                v-model="profileForm.role" 
                :options="roleOptions"
                class="w-full"
                placeholder="Select your role"
                optionLabel="label"
                optionValue="value"
              />
              <div class="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div class="flex items-start">
                  <i class="pi pi-info-circle text-blue-600 mt-0.5 mr-2"></i>
                  <div class="text-sm text-blue-800">
                    <p class="font-medium mb-1">Current Role: {{ getCurrentRoleLabel() }}</p>
                    <p class="text-xs">{{ getCurrentRoleDescription() }}</p>
                  </div>
                </div>
              </div>
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <Textarea 
                v-model="profileForm.address" 
                class="w-full"
                rows="3"
                placeholder="Enter your address"
              />
            </div>
          </div>
        </div>

        <!-- Notification Preferences -->
        <div class="card mt-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Notification Preferences</h3>
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-gray-900">Email Notifications</p>
                <p class="text-sm text-gray-600">Receive updates via email</p>
              </div>
              <InputSwitch v-model="notifications.email" />
            </div>
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-gray-900">SMS Notifications</p>
                <p class="text-sm text-gray-600">Receive updates via SMS</p>
              </div>
              <InputSwitch v-model="notifications.sms" />
            </div>
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-gray-900">Meeting Reminders</p>
                <p class="text-sm text-gray-600">Get reminded about upcoming meetings</p>
              </div>
              <InputSwitch v-model="notifications.meetings" />
            </div>
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-gray-900">Progress Updates</p>
                <p class="text-sm text-gray-600">Receive progress reports</p>
              </div>
              <InputSwitch v-model="notifications.progress" />
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="space-y-6">
        <!-- Quick Actions -->
        <div class="card">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div class="space-y-2">
            <Button 
              label="Change Password" 
              icon="pi pi-key" 
              class="p-button-text w-full justify-start"
              @click="showChangePasswordDialog = true"
            />
            <Button 
              label="Download Data" 
              icon="pi pi-download" 
              class="p-button-text w-full justify-start"
              @click="downloadData"
            />
            <Button 
              label="Privacy Settings" 
              icon="pi pi-shield" 
              class="p-button-text w-full justify-start"
              @click="showPrivacySettings = true"
            />
            <Button 
              label="Delete Account" 
              icon="pi pi-trash" 
              class="p-button-text w-full justify-start text-red-600"
              @click="showDeleteAccountDialog = true"
            />
          </div>
        </div>

        <!-- Account Stats -->
        <div class="card">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Account Statistics</h3>
          <div class="space-y-3">
            <div class="flex justify-between">
              <span class="text-gray-600">Documents</span>
              <span class="font-medium">{{ stats.documents }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">Messages</span>
              <span class="font-medium">{{ stats.messages }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">Resources</span>
              <span class="font-medium">{{ stats.resources }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">Last Login</span>
              <span class="font-medium">{{ formatDate(stats.lastLogin) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Change Password Dialog -->
    <Dialog 
      v-model:visible="showChangePasswordDialog" 
      header="Change Password" 
      :modal="true"
      class="w-full max-w-md"
    >
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
          <Password 
            v-model="passwordForm.currentPassword" 
            class="w-full"
            placeholder="Enter current password"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">New Password</label>
          <Password 
            v-model="passwordForm.newPassword" 
            class="w-full"
            placeholder="Enter new password"
            :feedback="true"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
          <Password 
            v-model="passwordForm.confirmPassword" 
            class="w-full"
            placeholder="Confirm new password"
          />
        </div>
      </div>
      
      <template #footer>
        <Button 
          label="Cancel" 
          class="p-button-text" 
          @click="showChangePasswordDialog = false"
        />
        <Button 
          label="Change Password" 
          @click="changePassword"
          :loading="changingPassword"
        />
      </template>
    </Dialog>

    <!-- Privacy Settings Dialog -->
    <Dialog 
      v-model:visible="showPrivacySettings" 
      header="Privacy Settings" 
      :modal="true"
      class="w-full max-w-2xl"
    >
      <div class="space-y-6">
        <div>
          <h4 class="font-medium text-gray-900 mb-3">Data Sharing</h4>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-gray-900">Share with Educators</p>
                <p class="text-sm text-gray-600">Allow educators to view your child's progress</p>
              </div>
              <InputSwitch v-model="privacy.shareWithEducators" />
            </div>
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-gray-900">Share with School</p>
                <p class="text-sm text-gray-600">Allow school to access relevant information</p>
              </div>
              <InputSwitch v-model="privacy.shareWithSchool" />
            </div>
          </div>
        </div>
        
        <div>
          <h4 class="font-medium text-gray-900 mb-3">Data Retention</h4>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Data Retention Period</label>
            <Dropdown 
              v-model="privacy.retentionPeriod" 
              :options="retentionOptions"
              class="w-full"
              placeholder="Select retention period"
            />
          </div>
        </div>
      </div>
      
      <template #footer>
        <Button 
          label="Cancel" 
          class="p-button-text" 
          @click="showPrivacySettings = false"
        />
        <Button 
          label="Save Settings" 
          @click="savePrivacySettings"
        />
      </template>
    </Dialog>

    <!-- Delete Account Dialog -->
    <Dialog 
      v-model:visible="showDeleteAccountDialog" 
      header="Delete Account" 
      :modal="true"
      class="w-full max-w-md"
    >
      <div class="space-y-4">
        <div class="bg-red-50 border border-red-200 rounded-lg p-4">
          <div class="flex">
            <i class="pi pi-exclamation-triangle text-red-600 mt-1 mr-3"></i>
            <div>
              <h4 class="font-medium text-red-900">Warning</h4>
              <p class="text-sm text-red-700 mt-1">
                This action cannot be undone. All your data will be permanently deleted.
              </p>
            </div>
          </div>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Type "DELETE" to confirm</label>
          <InputText 
            v-model="deleteConfirmation" 
            class="w-full"
            placeholder="Type DELETE to confirm"
          />
        </div>
      </div>
      
      <template #footer>
        <Button 
          label="Cancel" 
          class="p-button-text" 
          @click="showDeleteAccountDialog = false"
        />
        <Button 
          label="Delete Account" 
          class="p-button-danger"
          @click="deleteAccount"
          :disabled="deleteConfirmation !== 'DELETE'"
          :loading="deletingAccount"
        />
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useToast } from 'primevue/usetoast'

// Components
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Password from 'primevue/password'
import Dropdown from 'primevue/dropdown'
import InputSwitch from 'primevue/inputswitch'
import Tag from 'primevue/tag'
import Avatar from 'primevue/avatar'
import Dialog from 'primevue/dialog'

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const saving = ref(false)
const changingPassword = ref(false)
const deletingAccount = ref(false)
const showChangePasswordDialog = ref(false)
const showPrivacySettings = ref(false)
const showDeleteAccountDialog = ref(false)
const deleteConfirmation = ref('')

const user = computed(() => authStore.user)

const profileForm = reactive({
  name: user.value?.name || '',
  email: user.value?.email || '',
  phone: '',
  role: user.value?.role || 'parent',
  address: ''
})

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const notifications = reactive({
  email: true,
  sms: false,
  meetings: true,
  progress: true
})

const privacy = reactive({
  shareWithEducators: true,
  shareWithSchool: true,
  retentionPeriod: '2 years'
})

const roleOptions = [
  { 
    label: 'Parent/Guardian', 
    value: 'parent',
    description: 'Advocate for your child\'s IEP/504 needs and participate in meetings'
  },
  { 
    label: 'Teacher/Educator', 
    value: 'educator',
    description: 'Implement IEP/504 accommodations and track student progress'
  },
  { 
    label: 'Student', 
    value: 'student',
    description: 'Understand your accommodations and participate in your education plan'
  },
  { 
    label: 'School Counselor', 
    value: 'counselor',
    description: 'Support students and families through the IEP/504 process'
  },
  { 
    label: 'Administrator', 
    value: 'admin',
    description: 'Oversee IEP/504 compliance and school-wide special education services'
  },
  { 
    label: 'Tutor', 
    value: 'tutor',
    description: 'Provide additional support aligned with IEP/504 accommodations'
  },
  { 
    label: 'Community Member', 
    value: 'community',
    description: 'Support families and students in the community'
  }
]

const retentionOptions = [
  { label: '1 Year', value: '1 year' },
  { label: '2 Years', value: '2 years' },
  { label: '5 Years', value: '5 years' },
  { label: 'Indefinitely', value: 'indefinitely' }
]

const stats = ref({
  documents: 24,
  messages: 48,
  resources: 12,
  lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000)
})

const formatDate = (date) => {
  return new Date(date).toLocaleDateString()
}

const getCurrentRoleLabel = () => {
  const role = roleOptions.find(r => r.value === profileForm.role)
  return role ? role.label : 'Parent/Guardian'
}

const getCurrentRoleDescription = () => {
  const role = roleOptions.find(r => r.value === profileForm.role)
  return role ? role.description : 'Advocate for your child\'s IEP/504 needs and participate in meetings'
}

const saveProfile = async () => {
  try {
    saving.value = true
    await authStore.updateProfile(profileForm)
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Profile updated successfully',
      life: 3000
    })
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to update profile',
      life: 3000
    })
  } finally {
    saving.value = false
  }
}

const changePassword = async () => {
  try {
    changingPassword.value = true
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Passwords do not match',
        life: 3000
      })
      return
    }
    
    // Implementation for changing password
    console.log('Changing password...')
    
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Password changed successfully',
      life: 3000
    })
    
    showChangePasswordDialog.value = false
    resetPasswordForm()
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to change password',
      life: 3000
    })
  } finally {
    changingPassword.value = false
  }
}

const resetPasswordForm = () => {
  passwordForm.currentPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
}

const savePrivacySettings = () => {
  toast.add({
    severity: 'success',
    summary: 'Success',
    detail: 'Privacy settings saved',
    life: 3000
  })
  showPrivacySettings.value = false
}

const downloadData = () => {
  toast.add({
    severity: 'info',
    summary: 'Download',
    detail: 'Preparing your data download...',
    life: 3000
  })
}

const deleteAccount = async () => {
  try {
    deletingAccount.value = true
    
    // Implementation for deleting account
    console.log('Deleting account...')
    
    toast.add({
      severity: 'success',
      summary: 'Account Deleted',
      detail: 'Your account has been deleted',
      life: 3000
    })
    
    await authStore.signOut()
    router.push('/login')
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to delete account',
      life: 3000
    })
  } finally {
    deletingAccount.value = false
  }
}

const changeProfilePicture = () => {
  toast.add({
    severity: 'info',
    summary: 'Profile Picture',
    detail: 'Profile picture change feature coming soon',
    life: 2000
  })
}

onMounted(() => {
  // Load user profile data
  if (user.value) {
    profileForm.name = user.value.name || ''
    profileForm.email = user.value.email || ''
    profileForm.role = user.value.role || 'parent'
  }
})
</script>

