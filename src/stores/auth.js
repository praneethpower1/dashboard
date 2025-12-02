import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth'
import { 
  doc, 
  getDoc, 
  setDoc,
  collection,
  query,
  where,
  getDocs
} from 'firebase/firestore'
import { auth, db } from '../config/firebase.js'
import { demoAuth, demoUsers, demoStudents } from './demoAuth.js'

// Demo mode flag - set to false to use real Firebase
const DEMO_MODE = false

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const loading = ref(false)
  const error = ref(null)

  const isAuthenticated = computed(() => !!user.value)

  // Initialize auth state listener with Safari compatibility
  if (DEMO_MODE) {
    // Demo mode - use localStorage with error handling
    try {
      const existingUser = demoAuth.getCurrentUser()
      if (existingUser) {
        user.value = existingUser
      }
      
      // Listen for auth state changes
      demoAuth.onAuthStateChanged((demoUser) => {
        user.value = demoUser
      })
    } catch (error) {
      console.error('Demo auth initialization error:', error)
      user.value = null
    }
  } else {
    // Firebase mode
    if (auth && db) {
      onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          try {
            // Get user profile from Firestore
            const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid))
            if (userDoc.exists()) {
              user.value = { ...firebaseUser, ...userDoc.data() }
              // Store in localStorage for persistence
              localStorage.setItem('user', JSON.stringify(user.value))
            } else {
              // Create user profile if it doesn't exist
              const newUser = {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
                role: 'parent', // default role
                createdAt: new Date().toISOString()
              }
              await setDoc(doc(db, 'users', firebaseUser.uid), newUser)
              user.value = newUser
              localStorage.setItem('user', JSON.stringify(newUser))
            }
          } catch (err) {
            console.error('Error fetching user profile:', err)
            error.value = err.message
            // Fallback to Firebase user data if Firestore fails
            user.value = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              role: 'parent'
            }
            localStorage.setItem('user', JSON.stringify(user.value))
          }
        } else {
          user.value = null
          localStorage.removeItem('user')
        }
      })
    } else {
      console.error('Firebase not initialized. Please check your configuration.')
    }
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
      
      if (DEMO_MODE) {
        // Demo mode - update in memory
        user.value = { ...user.value, ...updates }
        localStorage.setItem('user', JSON.stringify(user.value))
      } else {
        if (db) {
          await setDoc(doc(db, 'users', user.value.uid), updates, { merge: true })
          user.value = { ...user.value, ...updates }
          localStorage.setItem('user', JSON.stringify(user.value))
        } else {
          throw new Error('Database not initialized')
        }
      }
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
        if (db) {
          const studentsQuery = query(
            collection(db, 'students'),
            where('parentId', '==', user.value.uid)
          )
          const snapshot = await getDocs(studentsQuery)
          return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        } else {
          console.warn('Database not initialized, returning empty array')
          return []
        }
      }
    } catch (err) {
      console.error('Error fetching students:', err)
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
