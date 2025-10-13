import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth'
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc,
  collection,
  query,
  where,
  getDocs
} from 'firebase/firestore'
import { initializeApp } from 'firebase/app'
import { demoAuth, demoUsers, demoStudents } from './demoAuth.js'

// Firebase configuration - Demo Mode
const firebaseConfig = {
  apiKey: "demo-api-key",
  authDomain: "demo-project.firebaseapp.com",
  projectId: "demo-project-id",
  storageBucket: "demo-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "demo-app-id"
}

// Demo mode flag
const DEMO_MODE = true

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const db = getFirestore(app)

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const loading = ref(false)
  const error = ref(null)

  const isAuthenticated = computed(() => !!user.value)

  // Initialize auth state listener
  if (DEMO_MODE) {
    // Demo mode - use localStorage
    const existingUser = demoAuth.getCurrentUser()
    if (existingUser) {
      user.value = existingUser
    }
    
    // Listen for auth state changes
    demoAuth.onAuthStateChanged((demoUser) => {
      user.value = demoUser
    })
  } else {
    // Firebase mode
    onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Get user profile from Firestore
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid))
          if (userDoc.exists()) {
            user.value = { ...firebaseUser, ...userDoc.data() }
          } else {
            // Create user profile if it doesn't exist
            const newUser = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              name: firebaseUser.displayName || '',
              role: 'parent', // default role
              createdAt: new Date().toISOString()
            }
            await setDoc(doc(db, 'users', firebaseUser.uid), newUser)
            user.value = newUser
          }
        } catch (err) {
          console.error('Error fetching user profile:', err)
          error.value = err.message
        }
      } else {
        user.value = null
      }
    })
  }

  const signIn = async (email, password) => {
    try {
      loading.value = true
      error.value = null
      
      if (DEMO_MODE) {
        const demoUser = await demoAuth.signIn(email, password)
        user.value = demoUser
        return demoUser
      } else {
        await signInWithEmailAndPassword(auth, email, password)
      }
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  const signUp = async (email, password, userData) => {
    try {
      loading.value = true
      error.value = null
      
      if (DEMO_MODE) {
        const demoUser = await demoAuth.signUp(email, password, userData)
        user.value = demoUser
        return demoUser
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password)
        
        // Create user profile in Firestore
        const newUser = {
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          name: userData.name,
          role: userData.role || 'parent',
          studentId: userData.studentId || null,
          createdAt: new Date().toISOString()
        }
        
        await setDoc(doc(db, 'users', userCredential.user.uid), newUser)
        return userCredential.user
      }
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  const signOut = async () => {
    try {
      if (DEMO_MODE) {
        await demoAuth.signOut()
        user.value = null
      } else {
        await firebaseSignOut(auth)
        user.value = null
      }
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  const updateProfile = async (updates) => {
    try {
      if (!user.value) throw new Error('No user logged in')
      
      await setDoc(doc(db, 'users', user.value.uid), updates, { merge: true })
      user.value = { ...user.value, ...updates }
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  const getStudentsForParent = async () => {
    try {
      if (!user.value || user.value.role !== 'parent') return []
      
      if (DEMO_MODE) {
        // Return demo students for demo parent
        return demoStudents.filter(student => student.parentId === user.value.uid)
      } else {
        const studentsQuery = query(
          collection(db, 'students'),
          where('parentId', '==', user.value.uid)
        )
        const snapshot = await getDocs(studentsQuery)
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      }
    } catch (err) {
      error.value = err.message
      return []
    }
  }

  return {
    user,
    loading,
    error,
    isAuthenticated,
    signIn,
    signUp,
    signOut,
    updateProfile,
    getStudentsForParent
  }
})
