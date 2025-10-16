// Notification service for meeting scheduling and updates
export class NotificationService {
  constructor() {
    this.emailService = new EmailService()
    this.smsService = new SMSService()
  }

  // Send meeting notification via email and SMS
  async sendMeetingNotification(meetingData, recipients) {
    const results = {
      email: { success: false, error: null },
      sms: { success: false, error: null }
    }

    // Send email notification
    if (recipients.email) {
      try {
        await this.sendEmailNotification(meetingData, recipients.email)
        results.email.success = true
      } catch (error) {
        results.email.error = error.message
        console.error('Email notification failed:', error)
      }
    }

    // Send SMS notification
    if (recipients.phone) {
      try {
        await this.sendSMSNotification(meetingData, recipients.phone)
        results.sms.success = true
      } catch (error) {
        results.sms.error = error.message
        console.error('SMS notification failed:', error)
      }
    }

    return results
  }

  // Send email notification
  async sendEmailNotification(meetingData, email) {
    const emailContent = this.generateEmailContent(meetingData)
    
    // In demo mode, simulate email sending
    if (this.isDemoMode()) {
      console.log('📧 Email notification sent:', {
        to: email,
        subject: emailContent.subject,
        body: emailContent.body
      })
      return Promise.resolve()
    }

    // In production, integrate with actual email service
    return this.emailService.send({
      to: email,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.body
    })
  }

  // Send SMS notification
  async sendSMSNotification(meetingData, phone) {
    const smsContent = this.generateSMSContent(meetingData)
    
    // In demo mode, simulate SMS sending
    if (this.isDemoMode()) {
      console.log('📱 SMS notification sent:', {
        to: phone,
        message: smsContent
      })
      return Promise.resolve()
    }

    // In production, integrate with actual SMS service
    return this.smsService.send({
      to: phone,
      message: smsContent
    })
  }

  // Generate email content
  generateEmailContent(meetingData) {
    const { student, meetingType, date, time, location, attendees, agenda } = meetingData
    
    const subject = `${meetingType} Meeting Scheduled - ${student.name}`
    
    const body = `
Dear Parent/Guardian,

A ${meetingType} meeting has been scheduled for ${student.name}.

Meeting Details:
- Date: ${this.formatDate(date)}
- Time: ${time}
- Location: ${location}
- Meeting Type: ${meetingType}

Attendees:
${attendees.map(attendee => `- ${attendee.name} (${attendee.role})`).join('\n')}

Agenda Items:
${agenda.map(item => `- ${item}`).join('\n')}

Please confirm your attendance by replying to this email or contacting the school.

If you have any questions or need to reschedule, please contact us as soon as possible.

Best regards,
IEP/504 Team
    `.trim()

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>${subject}</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .header { background-color: #3b82f6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .meeting-details { background-color: #f8fafc; padding: 15px; border-radius: 5px; margin: 15px 0; }
        .footer { background-color: #f1f5f9; padding: 15px; text-align: center; font-size: 12px; color: #64748b; }
    </style>
</head>
<body>
    <div class="header">
        <h1>IEP/504 Meeting Scheduled</h1>
    </div>
    <div class="content">
        <p>Dear Parent/Guardian,</p>
        <p>A <strong>${meetingType}</strong> meeting has been scheduled for <strong>${student.name}</strong>.</p>
        
        <div class="meeting-details">
            <h3>Meeting Details:</h3>
            <ul>
                <li><strong>Date:</strong> ${this.formatDate(date)}</li>
                <li><strong>Time:</strong> ${time}</li>
                <li><strong>Location:</strong> ${location}</li>
                <li><strong>Meeting Type:</strong> ${meetingType}</li>
            </ul>
        </div>

        <h3>Attendees:</h3>
        <ul>
            ${attendees.map(attendee => `<li>${attendee.name} (${attendee.role})</li>`).join('')}
        </ul>

        <h3>Agenda Items:</h3>
        <ul>
            ${agenda.map(item => `<li>${item}</li>`).join('')}
        </ul>

        <p>Please confirm your attendance by replying to this email or contacting the school.</p>
        <p>If you have any questions or need to reschedule, please contact us as soon as possible.</p>
    </div>
    <div class="footer">
        <p>Best regards,<br>IEP/504 Team</p>
    </div>
</body>
</html>
    `.trim()

    return { subject, body, html }
  }

  // Generate SMS content
  generateSMSContent(meetingData) {
    const { student, meetingType, date, time, location } = meetingData
    
    return `IEP/504 Meeting Scheduled for ${student.name}: ${meetingType} meeting on ${this.formatDate(date)} at ${time}. Location: ${location}. Please confirm attendance.`
  }

  // Send meeting reminder
  async sendMeetingReminder(meetingData, recipients) {
    const reminderData = {
      ...meetingData,
      isReminder: true
    }
    
    return this.sendMeetingNotification(reminderData, recipients)
  }

  // Send meeting update
  async sendMeetingUpdate(meetingData, recipients, changes) {
    const updateData = {
      ...meetingData,
      isUpdate: true,
      changes
    }
    
    return this.sendMeetingNotification(updateData, recipients)
  }

  // Send meeting cancellation
  async sendMeetingCancellation(meetingData, recipients, reason) {
    const cancellationData = {
      ...meetingData,
      isCancellation: true,
      reason
    }
    
    return this.sendMeetingNotification(cancellationData, recipients)
  }

  // Format date for display
  formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  // Check if running in demo mode
  isDemoMode() {
    return import.meta.env.MODE === 'development' || !import.meta.env.VITE_EMAIL_SERVICE_URL
  }
}

// Email service class
class EmailService {
  async send(emailData) {
    // In production, integrate with email service like SendGrid, AWS SES, etc.
    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailData)
    })
    
    if (!response.ok) {
      throw new Error('Failed to send email')
    }
    
    return response.json()
  }
}

// SMS service class
class SMSService {
  async send(smsData) {
    // In production, integrate with SMS service like Twilio, AWS SNS, etc.
    const response = await fetch('/api/send-sms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(smsData)
    })
    
    if (!response.ok) {
      throw new Error('Failed to send SMS')
    }
    
    return response.json()
  }
}

// Create singleton instance
export const notificationService = new NotificationService()
