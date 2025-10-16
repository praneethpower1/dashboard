// Demo authentication system for development
export const demoUsers = [
  {
    uid: 'demo-parent-1',
    email: 'demo@parent.com',
    name: 'Sarah Johnson',
    role: 'parent',
    studentId: 'student-1',
    language: 'en',
    gradeLevel: 'all',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'demo-educator-1',
    email: 'teacher@school.edu',
    name: 'Ms. Sarah Johnson',
    role: 'educator',
    language: 'en',
    gradeLevel: 'elementary',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'demo-student-1',
    email: 'alex@student.com',
    name: 'Alex Johnson',
    role: 'student',
    parentId: 'demo-parent-1',
    language: 'en',
    gradeLevel: 'elementary',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'demo-counselor-1',
    email: 'counselor@school.edu',
    name: 'Dr. Michael Chen',
    role: 'counselor',
    language: 'en',
    gradeLevel: 'all',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'demo-admin-1',
    email: 'admin@school.edu',
    name: 'Ms. Lisa Brown',
    role: 'admin',
    language: 'en',
    gradeLevel: 'all',
    createdAt: new Date().toISOString()
  }
]

export const demoStudents = [
  {
    id: 'student-1',
    name: 'Alex Johnson',
    grade: '3rd Grade',
    school: 'Lincoln Elementary',
    parentId: 'demo-parent-1',
    goals: [
      {
        id: '1',
        description: 'Improve reading comprehension by 80%',
        progress: 75,
        targetDate: '2024-06-15',
        status: 'in-progress'
      },
      {
        id: '2',
        description: 'Complete math problems with 90% accuracy',
        progress: 60,
        targetDate: '2024-05-30',
        status: 'in-progress'
      },
      {
        id: '3',
        description: 'Participate in group activities for 15 minutes',
        progress: 85,
        targetDate: '2024-04-20',
        status: 'in-progress'
      }
    ],
    accommodations: [
      'Extended time on tests',
      'Preferential seating',
      'Visual aids and charts',
      'Break opportunities'
    ],
    challenges: [
      'Reading comprehension',
      'Math problem solving',
      'Social interaction'
    ]
  }
]

// Demo authentication functions
export const demoAuth = {
  signIn: async (email, password) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const user = demoUsers.find(u => u.email === email)
    if (!user) {
      throw new Error('User not found')
    }
    
    // In demo mode, accept demo123 or password
    if (password !== 'demo123' && password !== 'password') {
      throw new Error('Invalid password. Use "demo123" or "password"')
    }
    
    // Store user in localStorage
    localStorage.setItem('user', JSON.stringify(user))
    return user
  },

  signUp: async (email, password, userData) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const existingUser = demoUsers.find(u => u.email === email)
    if (existingUser) {
      throw new Error('User already exists')
    }
    
    const newUser = {
      uid: `demo-${Date.now()}`,
      email,
      name: userData.name,
      role: userData.role || 'parent',
      studentId: userData.studentId || null,
      createdAt: new Date().toISOString()
    }
    
    demoUsers.push(newUser)
    localStorage.setItem('user', JSON.stringify(newUser))
    return newUser
  },

  signOut: async () => {
    localStorage.removeItem('user')
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user')
    return userStr ? JSON.parse(userStr) : null
  },

  onAuthStateChanged: (callback) => {
    // Check for existing user
    const user = demoAuth.getCurrentUser()
    if (user) {
      callback(user)
    } else {
      callback(null)
    }
    
    // Listen for storage changes (simulate auth state changes)
    const handleStorageChange = (e) => {
      if (e.key === 'user') {
        const user = e.newValue ? JSON.parse(e.newValue) : null
        callback(user)
      }
    }
    
    window.addEventListener('storage', handleStorageChange)
    
    // Return unsubscribe function
    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }
}
