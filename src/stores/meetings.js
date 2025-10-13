import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useMeetingStore = defineStore('meetings', () => {
  const meetings = ref([])
  const loading = ref(false)
  const error = ref(null)

  const upcomingMeetings = computed(() => 
    meetings.value.filter(meeting => 
      meeting.status === 'scheduled' && 
      new Date(meeting.date) > new Date()
    )
  )

  const completedMeetings = computed(() => 
    meetings.value.filter(meeting => meeting.status === 'completed')
  )

  const thisWeekMeetings = computed(() => {
    const now = new Date()
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    
    return meetings.value.filter(meeting => {
      const meetingDate = new Date(meeting.date)
      return meetingDate >= now && meetingDate <= weekFromNow
    })
  })

  const fetchMeetings = async () => {
    try {
      loading.value = true
      
      // Demo meetings data
      meetings.value = [
        {
          id: '1',
          title: 'Annual IEP Review - Alex Johnson',
          type: 'IEP Review',
          description: 'Annual review of Alex\'s IEP goals and progress. Discussion of new accommodations and modifications.',
          date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          time: '2:00 PM',
          location: 'School Conference Room A',
          status: 'scheduled',
          participants: ['Ms. Sarah Johnson (Teacher)', 'Dr. Michael Chen (Psychologist)', 'Ms. Lisa Brown (Principal)'],
          reminder: '1 day before',
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          title: 'Progress Review Meeting',
          type: 'Progress Review',
          description: 'Quarterly progress review to assess current goals and make adjustments.',
          date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          time: '10:00 AM',
          location: 'Virtual Meeting',
          status: 'scheduled',
          participants: ['Ms. Sarah Johnson (Teacher)', 'Parent'],
          reminder: '2 hours before',
          createdAt: new Date().toISOString()
        },
        {
          id: '3',
          title: 'Initial Evaluation Meeting',
          type: 'Evaluation',
          description: 'Initial evaluation to determine eligibility for special education services.',
          date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          time: '1:00 PM',
          location: 'School Conference Room B',
          status: 'completed',
          participants: ['Dr. Michael Chen (Psychologist)', 'Ms. Sarah Johnson (Teacher)', 'Parent'],
          reminder: '1 day before',
          createdAt: new Date().toISOString()
        }
      ]
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const addMeeting = async (meetingData) => {
    try {
      const newMeeting = {
        id: Date.now().toString(),
        ...meetingData,
        status: 'scheduled',
        createdAt: new Date().toISOString()
      }
      
      meetings.value.unshift(newMeeting)
      return newMeeting
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  const updateMeeting = async (meetingId, updates) => {
    try {
      const index = meetings.value.findIndex(m => m.id === meetingId)
      if (index !== -1) {
        meetings.value[index] = { ...meetings.value[index], ...updates }
        return meetings.value[index]
      }
      throw new Error('Meeting not found')
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  const deleteMeeting = async (meetingId) => {
    try {
      const index = meetings.value.findIndex(m => m.id === meetingId)
      if (index !== -1) {
        meetings.value.splice(index, 1)
        return true
      }
      throw new Error('Meeting not found')
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  const getMeetingById = (meetingId) => {
    return meetings.value.find(m => m.id === meetingId)
  }

  const getMeetingsByType = (type) => {
    return meetings.value.filter(meeting => meeting.type === type)
  }

  const getMeetingsByStatus = (status) => {
    return meetings.value.filter(meeting => meeting.status === status)
  }

  const searchMeetings = (query) => {
    const searchTerm = query.toLowerCase()
    return meetings.value.filter(meeting =>
      meeting.title.toLowerCase().includes(searchTerm) ||
      meeting.description.toLowerCase().includes(searchTerm) ||
      meeting.participants.some(p => p.toLowerCase().includes(searchTerm))
    )
  }

  const getMeetingStats = () => {
    return {
      total: meetings.value.length,
      upcoming: upcomingMeetings.value.length,
      completed: completedMeetings.value.length,
      thisWeek: thisWeekMeetings.value.length,
      cancelled: meetings.value.filter(m => m.status === 'cancelled').length
    }
  }

  return {
    meetings,
    loading,
    error,
    upcomingMeetings,
    completedMeetings,
    thisWeekMeetings,
    fetchMeetings,
    addMeeting,
    updateMeeting,
    deleteMeeting,
    getMeetingById,
    getMeetingsByType,
    getMeetingsByStatus,
    searchMeetings,
    getMeetingStats
  }
})
