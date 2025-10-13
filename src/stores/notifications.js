import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { 
  getFirestore, 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  doc,
  updateDoc,
  addDoc,
  serverTimestamp
} from 'firebase/firestore'
import { useAuthStore } from './auth'

export const useNotificationStore = defineStore('notifications', () => {
  const notifications = ref([])
  const loading = ref(false)
  const error = ref(null)

  const unreadCount = computed(() => 
    notifications.value.filter(n => !n.read).length
  )

  const fetchNotifications = async () => {
    try {
      loading.value = true
      const authStore = useAuthStore()
      if (!authStore.user) return

      const db = getFirestore()
      const notificationsQuery = query(
        collection(db, 'notifications'),
        where('userId', '==', authStore.user.uid),
        orderBy('createdAt', 'desc')
      )

      onSnapshot(notificationsQuery, (snapshot) => {
        notifications.value = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
      })
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const markAsRead = async (notificationId) => {
    try {
      const db = getFirestore()
      await updateDoc(doc(db, 'notifications', notificationId), {
        read: true,
        readAt: serverTimestamp()
      })
    } catch (err) {
      error.value = err.message
    }
  }

  const markAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.value.filter(n => !n.read)
      const db = getFirestore()
      
      const updatePromises = unreadNotifications.map(notification =>
        updateDoc(doc(db, 'notifications', notification.id), {
          read: true,
          readAt: serverTimestamp()
        })
      )
      
      await Promise.all(updatePromises)
    } catch (err) {
      error.value = err.message
    }
  }

  const createNotification = async (userId, title, message, type = 'info') => {
    try {
      const db = getFirestore()
      await addDoc(collection(db, 'notifications'), {
        userId,
        title,
        message,
        type,
        read: false,
        createdAt: serverTimestamp()
      })
    } catch (err) {
      error.value = err.message
    }
  }

  const deleteNotification = async (notificationId) => {
    try {
      const db = getFirestore()
      await deleteDoc(doc(db, 'notifications', notificationId))
    } catch (err) {
      error.value = err.message
    }
  }

  return {
    notifications,
    loading,
    error,
    unreadCount,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    createNotification,
    deleteNotification
  }
})

