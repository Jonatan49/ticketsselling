// Test script to send email directly and verify everything works
import nodemailer from 'nodemailer';

async function testEmailDirect() {
  try {
    console.log('🧪 Starting direct email test...');
    
    // Create transporter (same as EmailService)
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

    console.log('📧 Gmail credentials check:');
    console.log('- GMAIL_USER:', process.env.GMAIL_USER ? 'SET' : 'NOT SET');
    console.log('- GMAIL_APP_PASSWORD:', process.env.GMAIL_APP_PASSWORD ? 'SET' : 'NOT SET');
    
    // Test connection
    console.log('🔌 Testing SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection verified!');
    
    // Send test email
    console.log('📨 Sending test email...');
    const testEmail = {
      from: {
        name: 'ANIMALS GROUP Test',
        address: process.env.GMAIL_USER
      },
      to: 'yonatancohen12123@gmail.com',
      subject: '🧪 Test Email - ANIMALS GROUP',
      html: `
        <div style="font-family: Arial, sans-serif; direction: rtl; text-align: right;">
          <h1>בדיקת אימייל מוצלחת!</h1>
          <p>האימייל עובד תקין.</p>
          <p>זמן: ${new Date().toLocaleString('he-IL')}</p>
        </div>
      `
    };

    const result = await transporter.sendMail(testEmail);
    console.log('✅ Email sent successfully!');
    console.log('Message ID:', result.messageId);
    
    return true;
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    console.error('Error details:', error);
    return false;
  }
}

// Run the test
testEmailDirect().then((success) => {
  console.log('\n' + '='.repeat(50));
  console.log(success ? '✅ EMAIL SYSTEM WORKS!' : '❌ EMAIL SYSTEM FAILED!');
  console.log('='.repeat(50));
  process.exit(success ? 0 : 1);
});