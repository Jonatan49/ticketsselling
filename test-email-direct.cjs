// בדיקה ישירה של מערכת האימייל
const nodemailer = require('nodemailer');

console.log('🧪 בדיקה ישירה של מערכת האימייל');

// Create transporter like in EmailService
const transporter = nodemailer.createTransporter({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD
  },
  tls: {
    rejectUnauthorized: false
  }
});

async function testEmailConnection() {
  try {
    console.log('🔍 בודק חיבור SMTP...');
    await transporter.verify();
    console.log('✅ חיבור SMTP תקין!');
    
    // Send test email
    console.log('📧 שולח אימייל בדיקה...');
    const result = await transporter.sendMail({
      from: {
        name: 'ANIMALS GROUP Test',
        address: process.env.GMAIL_USER
      },
      to: 'yonatancohen12123@gmail.com',
      subject: '🧪 בדיקת מערכת אימייל - ANIMALS GROUP',
      html: `
        <div style="direction: rtl; text-align: right; font-family: Arial, sans-serif;">
          <h2>בדיקת מערכת האימייל</h2>
          <p>זוהי בדיקה של מערכת האימייל של ANIMALS GROUP</p>
          <p>אם קיבלת הודעה זו - המערכת פועלת תקין!</p>
          <p>זמן שליחה: ${new Date().toLocaleString('he-IL')}</p>
        </div>
      `
    });
    
    console.log('✅ אימייל נשלח בהצלחה!');
    console.log('מזהה הודעה:', result.messageId);
    
  } catch (error) {
    console.error('❌ שגיאה במערכת האימייל:', error.message);
  }
}

testEmailConnection();