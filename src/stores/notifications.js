import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  doc,
  updateDoc,
  addDoc,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore'
import { db } from '../config/firebase.js'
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
      if (!authStore.user || !db) {
        // Return empty array if no user or db not initialized
        notifications.value = []
        return
      }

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
      }, (err) => {
        console.error('Error fetching notifications:', err)
        error.value = err.message
      })
    } catch (err) {
      console.error('Error in fetchNotifications:', err)
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const markAsRead = async (notificationId) => {
    try {
      if (!db) {
        console.warn('Database not initialized')
        return
      }
      await updateDoc(doc(db, 'notifications', notificationId), {
        read: true,
        readAt: serverTimestamp()
      })
    } catch (err) {
      console.error('Error marking notification as read:', err)
      error.value = err.message
    }
  }

  const markAllAsRead = async () => {
    try {
      if (!db) {
        console.warn('Database not initialized')
        return
      }
      const unreadNotifications = notifications.value.filter(n => !n.read)
      
      const updatePromises = unreadNotifications.map(notification =>
        updateDoc(doc(db, 'notifications', notification.id), {
          read: true,
          readAt: serverTimestamp()
        })
      )
      
      await Promise.all(updatePromises)
    } catch (err) {
      console.error('Error marking all notifications as read:', err)
      error.value = err.message
    }
  }

  const createNotification = async (userId, title, message, type = 'info') => {
    try {
      if (!db) {
        console.warn('Database not initialized')
        return
      }
      await addDoc(collection(db, 'notifications'), {
        userId,
        title,
        message,
        type,
        read: false,
        createdAt: serverTimestamp()
      })
    } catch (err) {
      console.error('Error creating notification:', err)
      error.value = err.message
    }
  }

  const deleteNotification = async (notificationId) => {
    try {
      if (!db) {
        console.warn('Database not initialized')
        return
      }
      await deleteDoc(doc(db, 'notifications', notificationId))
    } catch (err) {
      console.error('Error deleting notification:', err)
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

