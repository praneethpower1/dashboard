#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

// Create public resources directory
const publicResourcesDir = path.join(__dirname, 'public', 'resources')
const sourceDir = '/Users/penkipraneeth/Downloads/IEP+504 Resources'

// Resource mapping
const resourceMapping = {
  'gen-001': 'General Reference/504-resource-guide-201612.pdf',
  'gen-002': 'General Reference/For Parents/IDEA-vs.-Section-504-6.2022-1.pdf',
  'gen-003': 'General Reference/For Parents/IEP_Guide_8.8.23.pdf',
  'gen-004': 'General Reference/For Parents/Section-504-3.2023-1.pdf',
  'iep-001': 'IEP Processes/Commonly Used Terms - Maryland IEP System.pdf',
  'iep-002': 'IEP Processes/IEP Meetings.pdf',
  'iep-003': 'IEP Processes/IEP Team Participants - Maryland IEP System.pdf',
  'iep-004': 'IEP Processes/Initial Evaluation Eligibility Data - Maryland IEP System.pdf',
  'iep-005': 'IEP Processes/Instructional and Testing Accommodations Overview - Maryland IEP System.pdf',
  'iep-006': 'IEP Processes/Continued Eligibility Data_Revaluation - Maryland IEP System.pdf',
  'temp-001': 'Templates/504_Plan_Template_Understood_Accessible.pdf',
  'temp-002': 'Templates/IEP_Form_July_1_2025.pdf',
  'edu-001': 'General Reference/For Educators+Admin/19-01-Curriculum-Instruction-and-Assessment-A.pdf',
  'edu-002': 'General Reference/For Educators+Admin/MAM508102017.pdf'
}

async function setupResources() {
  try {
    console.log('🚀 Setting up IEP Resources...')
    
    // Create public resources directory
    if (!fs.existsSync(publicResourcesDir)) {
      fs.mkdirSync(publicResourcesDir, { recursive: true })
      console.log('✅ Created public resources directory')
    }
    
    // Copy resource files
    let copiedCount = 0
    for (const [resourceId, relativePath] of Object.entries(resourceMapping)) {
      const sourcePath = path.join(sourceDir, relativePath)
      const destPath = path.join(publicResourcesDir, `${resourceId}.pdf`)
      
      if (fs.existsSync(sourcePath)) {
        try {
          fs.copyFileSync(sourcePath, destPath)
          console.log(`✅ Copied ${resourceId}: ${relativePath}`)
          copiedCount++
        } catch (error) {
          console.log(`❌ Failed to copy ${resourceId}: ${error.message}`)
        }
      } else {
        console.log(`⚠️  Source file not found: ${sourcePath}`)
      }
    }
    
    console.log(`\n🎉 Setup complete! Copied ${copiedCount} resources to public/resources/`)
    console.log('📁 Resources are now available at: /resources/{resource-id}.pdf')
    
  } catch (error) {
    console.error('❌ Error setting up resources:', error.message)
    process.exit(1)
  }
}

// Run setup if called directly
if (require.main === module) {
  setupResources()
}

module.exports = { setupResources, resourceMapping }

