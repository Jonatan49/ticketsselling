// Send email for the latest ticket that didn't get one
const nodemailer = require('nodemailer');
const { Client } = require('pg');

async function sendCorrectedEmail() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });
  
  try {
    await client.connect();
    console.log('📦 Connected to database');
    
    // Get the specific latest ticket
    const ticketQuery = `
      SELECT t.*, e.title, e.date, e.time, e.location 
      FROM tickets t 
      JOIN events e ON t.event_id = e.id 
      WHERE t.id = '34efd21a-5f10-44cf-bf6d-ba2ae6cfd89b'
    `;
    
    const result = await client.query(ticketQuery);
    const data = result.rows[0];
    
    if (!data) {
      console.log('❌ Ticket not found');
      return;
    }
    
    console.log('🎫 Sending email for ticket:', data.id);
    console.log('   To:', data.buyer_email);
    console.log('   Status:', data.status);
    
    // Create transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD
      },
      tls: {
        rejectUnauthorized: false
      }
    });
    
    // Build ticket URL
    const baseUrl = 'https://animal-reunite-yonatan18.replit.app';
    const ticketUrl = `${baseUrl}/ticket/${data.id}`;
    
    // Format date
    const eventDate = new Date(data.date).toLocaleDateString('he-IL', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    // Simple HTML content - same as working version
    const htmlContent = `
      <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; direction: rtl; text-align: right;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">🎫 הכרטיס שלך מוכן!</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">ANIMALS GROUP</p>
        </div>
        
        <div style="background: white; padding: 40px; border: 1px solid #eee; border-radius: 0 0 10px 10px;">
          <h2 style="color: #333; margin-top: 0;">שלום ${data.buyer_name},</h2>
          
          <p style="font-size: 16px; color: #555; line-height: 1.6;">
            תשלום הכרטיס שלך התקבל בהצלחה! אנחנו מתרגשים לראות אותך באירוע.
          </p>
          
          <div style="background: #f8f9fa; border: 2px solid #28a745; border-radius: 10px; padding: 30px; text-align: center; margin: 30px 0;">
            <h3 style="color: #28a745; margin-top: 0;">פרטי האירוע:</h3>
            <p><strong>שם האירוע:</strong> ${data.title}</p>
            <p><strong>תאריך:</strong> ${eventDate}</p>
            <p><strong>שעה:</strong> ${data.time || 'לא צוין'}</p>
            <p><strong>מקום:</strong> ${data.location}</p>
            <p><strong>מספר כרטיס:</strong> ${data.id}</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${ticketUrl}" style="display: inline-block; background: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
              👁️ צפה בכרטיס שלך
            </a>
          </div>
          
          <div style="background: #cce7ff; border: 1px solid #66b3ff; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h4 style="color: #0066cc; margin-top: 0;">📱 חשוב לדעת:</h4>
            <ul style="color: #0066cc; margin: 0; padding-right: 20px;">
              <li>שמור את הקישור הזה לכרטיס שלך</li>
              <li>קוד QR יוצג בכרטיס הדיגיטלי</li>
              <li>הראה את הכרטיס בכניסה לאירוע</li>
              <li>לבעיות טכניות: support@animals-group.com</li>
            </ul>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
            <p style="color: #999; font-size: 14px; margin: 0;">
              נתראה באירוע! 🎉<br>
              צוות ANIMALS GROUP
            </p>
          </div>
        </div>
      </div>
    `;
    
    const mailOptions = {
      from: {
        name: 'ANIMALS GROUP - כרטיסים',
        address: process.env.GMAIL_USER
      },
      to: data.buyer_email,
      subject: `🎫 הכרטיס שלך ל${data.title} - ANIMALS GROUP`,
      html: htmlContent
    };
    
    console.log('📤 Sending corrected email...');
    const emailResult = await transporter.sendMail(mailOptions);
    
    console.log('✅ Corrected email sent successfully!');
    console.log('   Message ID:', emailResult.messageId);
    console.log('   To:', data.buyer_email);
    console.log('   Subject:', mailOptions.subject);
    
  } catch (error) {
    console.error('❌ Corrected email sending failed:', error.message);
    if (error.response) {
      console.error('   Response:', error.response);
    }
  } finally {
    await client.end();
  }
}

sendCorrectedEmail();