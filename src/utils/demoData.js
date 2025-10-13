// Demo data for the IEP Resource Hub
export const demoResources = [
  {
    id: '1',
    title: 'Understanding Your Child\'s IEP',
    description: 'A comprehensive guide for parents to understand the IEP process, their rights, and how to advocate for their child.',
    category: 'general',
    type: 'article',
    audience: 'parent',
    url: 'https://www.parentcenterhub.org/iep-guide',
    tags: ['IEP', 'parent rights', 'advocacy', 'guide'],
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    title: 'SMART Goals for IEP Success',
    description: 'Learn how to create Specific, Measurable, Achievable, Relevant, and Time-bound goals for your child\'s IEP.',
    category: 'goals',
    type: 'article',
    audience: 'parent',
    url: 'https://www.understood.org/smart-goals',
    tags: ['goals', 'SMART', 'planning', 'success'],
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    title: 'Assistive Technology Tools',
    description: 'A curated list of assistive technology tools and apps that can support students with learning differences.',
    category: 'technology',
    type: 'tool',
    audience: 'all',
    url: 'https://www.assistivetechnology.org/tools',
    tags: ['technology', 'tools', 'apps', 'accessibility'],
    createdAt: new Date().toISOString()
  },
  {
    id: '4',
    title: 'Transition Planning Checklist',
    description: 'A step-by-step checklist for planning your child\'s transition from high school to post-secondary education or employment.',
    category: 'transition',
    type: 'template',
    audience: 'parent',
    url: 'https://www.transition.org/checklist',
    tags: ['transition', 'planning', 'checklist', 'future'],
    createdAt: new Date().toISOString()
  },
  {
    id: '5',
    title: 'Communication Templates',
    description: 'Professional email templates for communicating with school staff about your child\'s IEP.',
    category: 'advocacy',
    type: 'template',
    audience: 'parent',
    url: 'https://www.advocacy.org/templates',
    tags: ['communication', 'templates', 'emails', 'advocacy'],
    createdAt: new Date().toISOString()
  }
]

export const demoStudents = [
  {
    id: '1',
    name: 'Alex Johnson',
    grade: '3rd Grade',
    school: 'Lincoln Elementary',
    parentId: 'current-user',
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

export const demoNotifications = [
  {
    id: '1',
    title: 'IEP Meeting Reminder',
    message: 'Your child\'s annual IEP meeting is scheduled for next Tuesday at 2:00 PM.',
    type: 'meeting',
    read: false,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: '2',
    title: 'Progress Report Available',
    message: 'Alex\'s quarterly progress report is now available in the Documents section.',
    type: 'progress',
    read: false,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: '3',
    title: 'New Resource Added',
    message: 'A new resource about reading strategies has been added to your recommendations.',
    type: 'resource',
    read: true,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  }
]

export const demoConversations = [
  {
    id: '1',
    contact: {
      name: 'Ms. Sarah Johnson',
      role: 'Special Education Teacher',
      email: 'sarah.johnson@school.edu'
    },
    lastMessage: {
      content: 'Alex has been making great progress with reading comprehension!',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
    },
    unread: true,
    unreadCount: 2,
    messages: [
      {
        id: '1',
        content: 'Hi! I wanted to update you on Alex\'s progress this week.',
        sender: 'them',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
      },
      {
        id: '2',
        content: 'Alex has been making great progress with reading comprehension!',
        sender: 'them',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
      }
    ]
  },
  {
    id: '2',
    contact: {
      name: 'Dr. Michael Chen',
      role: 'School Psychologist',
      email: 'michael.chen@school.edu'
    },
    lastMessage: {
      content: 'The assessment results are ready for review.',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
    },
    unread: false,
    unreadCount: 0,
    messages: [
      {
        id: '1',
        content: 'The assessment results are ready for review.',
        sender: 'them',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
      }
    ]
  }
]

export const demoDocuments = [
  {
    id: '1',
    name: 'IEP Annual Review - 2024',
    type: 'pdf',
    size: 2048576,
    modifiedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    url: '/documents/iep-annual-review-2024.pdf',
    shared: true,
    tags: ['IEP', 'annual review', '2024']
  },
  {
    id: '2',
    name: 'Progress Report - Q1',
    type: 'pdf',
    size: 1536000,
    modifiedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    url: '/documents/progress-report-q1.pdf',
    shared: false,
    tags: ['progress', 'quarterly', 'Q1']
  },
  {
    id: '3',
    name: 'Meeting Notes - March 15',
    type: 'docx',
    size: 512000,
    modifiedAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
    url: '/documents/meeting-notes-march-15.docx',
    shared: true,
    tags: ['meeting', 'notes', 'march']
  }
]

export const demoCategories = [
  {
    id: 'general',
    name: 'General Guidance',
    description: 'IEP process overview, rights, and timelines',
    icon: 'pi pi-book',
    color: 'bg-blue-100 text-blue-600',
    count: 15
  },
  {
    id: 'assessment',
    name: 'Assessment & Eligibility',
    description: 'Evaluation processes and documentation',
    icon: 'pi pi-clipboard',
    color: 'bg-green-100 text-green-600',
    count: 12
  },
  {
    id: 'goals',
    name: 'Goal Setting & Progress',
    description: 'SMART goals and tracking tools',
    icon: 'pi pi-chart-line',
    color: 'bg-purple-100 text-purple-600',
    count: 18
  },
  {
    id: 'advocacy',
    name: 'Parent Advocacy',
    description: 'Communication templates and rights',
    icon: 'pi pi-users',
    color: 'bg-orange-100 text-orange-600',
    count: 10
  },
  {
    id: 'technology',
    name: 'Assistive Technology',
    description: 'Tools and accommodations',
    icon: 'pi pi-cog',
    color: 'bg-teal-100 text-teal-600',
    count: 8
  },
  {
    id: 'transition',
    name: 'Transition Planning',
    description: 'High school to college/career',
    icon: 'pi pi-arrow-right',
    color: 'bg-pink-100 text-pink-600',
    count: 6
  }
]

