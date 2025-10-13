import { ChromaClient } from 'chromadb'
import { GoogleGenerativeAI } from '@google/generative-ai'

class AIService {
  constructor() {
    this.chromaClient = new ChromaClient()
    this.genAI = new GoogleGenerativeAI(process.env.VITE_GOOGLE_API_KEY)
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' })
    this.collectionName = 'iep_resources'
  }

  async initializeCollection() {
    try {
      // Create or get collection for IEP resources
      const collection = await this.chromaClient.getOrCreateCollection({
        name: this.collectionName,
        metadata: { description: 'IEP resources and documents' }
      })
      return collection
    } catch (error) {
      console.error('Error initializing ChromaDB collection:', error)
      throw error
    }
  }

  async addResourceToVectorDB(resource) {
    try {
      const collection = await this.initializeCollection()
      
      // Generate embedding for the resource
      const embedding = await this.generateEmbedding(resource)
      
      // Add to ChromaDB
      await collection.add({
        ids: [resource.id],
        embeddings: [embedding],
        metadatas: [{
          title: resource.title,
          description: resource.description,
          category: resource.category,
          type: resource.type,
          audience: resource.audience,
          tags: resource.tags.join(',')
        }],
        documents: [resource.content || resource.description]
      })
      
      return true
    } catch (error) {
      console.error('Error adding resource to vector DB:', error)
      throw error
    }
  }

  async generateEmbedding(text) {
    try {
      // Use Gemini to generate embeddings
      const result = await this.model.embedContent(text)
      return result.embedding
    } catch (error) {
      console.error('Error generating embedding:', error)
      throw error
    }
  }

  async searchSimilarResources(query, limit = 5) {
    try {
      const collection = await this.initializeCollection()
      
      // Generate embedding for the search query
      const queryEmbedding = await this.generateEmbedding(query)
      
      // Search for similar resources
      const results = await collection.query({
        queryEmbeddings: [queryEmbedding],
        nResults: limit
      })
      
      return results.documents[0].map((doc, index) => ({
        id: results.ids[0][index],
        content: doc,
        metadata: results.metadatas[0][index],
        distance: results.distances[0][index]
      }))
    } catch (error) {
      console.error('Error searching similar resources:', error)
      throw error
    }
  }

  async getPersonalizedRecommendations(studentProfile, limit = 10) {
    try {
      // Create a comprehensive query based on student profile
      const query = this.buildStudentQuery(studentProfile)
      
      // Search for relevant resources
      const recommendations = await this.searchSimilarResources(query, limit)
      
      // Filter and rank recommendations
      const filteredRecommendations = this.filterRecommendations(recommendations, studentProfile)
      
      return filteredRecommendations
    } catch (error) {
      console.error('Error getting personalized recommendations:', error)
      throw error
    }
  }

  buildStudentQuery(studentProfile) {
    const { grade, challenges, goals, accommodations } = studentProfile
    
    let query = `Student in ${grade} grade`
    
    if (challenges && challenges.length > 0) {
      query += ` with challenges in ${challenges.join(', ')}`
    }
    
    if (goals && goals.length > 0) {
      query += ` working on goals: ${goals.map(g => g.description).join(', ')}`
    }
    
    if (accommodations && accommodations.length > 0) {
      query += ` using accommodations: ${accommodations.join(', ')}`
    }
    
    return query
  }

  filterRecommendations(recommendations, studentProfile) {
    return recommendations
      .filter(rec => {
        // Filter based on student's grade level
        const gradeLevel = this.getGradeLevel(studentProfile.grade)
        const resourceGrade = rec.metadata.gradeLevel
        
        if (resourceGrade && !this.isGradeAppropriate(gradeLevel, resourceGrade)) {
          return false
        }
        
        // Filter based on challenges
        if (studentProfile.challenges && rec.metadata.tags) {
          const hasRelevantTag = studentProfile.challenges.some(challenge =>
            rec.metadata.tags.toLowerCase().includes(challenge.toLowerCase())
          )
          if (!hasRelevantTag) return false
        }
        
        return true
      })
      .sort((a, b) => a.distance - b.distance) // Sort by similarity
  }

  getGradeLevel(grade) {
    const gradeMap = {
      'Pre-K': 0,
      'Kindergarten': 0,
      '1st Grade': 1,
      '2nd Grade': 2,
      '3rd Grade': 3,
      '4th Grade': 4,
      '5th Grade': 5,
      '6th Grade': 6,
      '7th Grade': 7,
      '8th Grade': 8,
      '9th Grade': 9,
      '10th Grade': 10,
      '11th Grade': 11,
      '12th Grade': 12
    }
    return gradeMap[grade] || 0
  }

  isGradeAppropriate(studentGrade, resourceGrade) {
    const studentLevel = this.getGradeLevel(studentGrade)
    const resourceLevel = this.getGradeLevel(resourceGrade)
    
    // Allow resources within 2 grade levels
    return Math.abs(studentLevel - resourceLevel) <= 2
  }

  async summarizeDocument(documentContent) {
    try {
      const prompt = `
        Please provide a concise summary of this IEP document. Focus on:
        1. Key goals and objectives
        2. Important accommodations
        3. Progress indicators
        4. Next steps or recommendations
        
        Document content:
        ${documentContent}
      `
      
      const result = await this.model.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      console.error('Error summarizing document:', error)
      throw error
    }
  }

  async explainIEPTerm(term) {
    try {
      const prompt = `
        Explain this IEP-related term in simple, parent-friendly language:
        "${term}"
        
        Include:
        1. What it means
        2. Why it's important
        3. How it affects the student
        4. What parents should know
      `
      
      const result = await this.model.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      console.error('Error explaining IEP term:', error)
      throw error
    }
  }

  async generateMeetingSummary(meetingNotes) {
    try {
      const prompt = `
        Create a parent-friendly summary of this IEP meeting. Include:
        1. Key decisions made
        2. Progress updates
        3. New goals or changes
        4. Next steps and timeline
        5. Important dates
        
        Meeting notes:
        ${meetingNotes}
      `
      
      const result = await this.model.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      console.error('Error generating meeting summary:', error)
      throw error
    }
  }

  async suggestAccommodations(studentProfile) {
    try {
      const prompt = `
        Based on this student profile, suggest appropriate accommodations and modifications:
        
        Grade: ${studentProfile.grade}
        Challenges: ${studentProfile.challenges?.join(', ') || 'Not specified'}
        Current Goals: ${studentProfile.goals?.map(g => g.description).join(', ') || 'Not specified'}
        Current Accommodations: ${studentProfile.accommodations?.join(', ') || 'None'}
        
        Provide 5-10 specific, actionable accommodation suggestions.
      `
      
      const result = await this.model.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      console.error('Error suggesting accommodations:', error)
      throw error
    }
  }

  async analyzeProgressData(progressData) {
    try {
      const prompt = `
        Analyze this student's progress data and provide insights:
        
        Progress Data:
        ${JSON.stringify(progressData, null, 2)}
        
        Provide:
        1. Overall progress assessment
        2. Areas of strength
        3. Areas needing attention
        4. Recommendations for improvement
        5. Suggested next steps
      `
      
      const result = await this.model.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      console.error('Error analyzing progress data:', error)
      throw error
    }
  }
}

export default new AIService()

