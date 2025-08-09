const nodemailer = require('nodemailer');

async function testEmailNow() {
  console.log('🧪 Testing email system...');
  
  // Create transporter
  const transporter = nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD
    }
  });

  try {
    // Verify connection
    console.log('📡 Verifying Gmail connection...');
    await transporter.verify();
    console.log('✅ Gmail connection verified');

    // Send test email
    console.log('📧 Sending test email...');
    const info = await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: 'yonatancohen12123@gmail.com',
      subject: 'בדיקת מערכת אימיילים - ANIMALS GROUP',
      html: `
        <div dir="rtl" style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>🎉 מערכת האימיילים פועלת!</h2>
          <p>זוהי בדיקה אוטומטית של מערכת האימיילים של פלטפורמת ANIMALS GROUP.</p>
          <p><strong>זמן השליחה:</strong> ${new Date().toLocaleString('he-IL')}</p>
          <p><strong>סטטוס:</strong> המערכת פעילה ומוכנה</p>
          <hr>
          <small>נשלח אוטומטית מ-ANIMALS GROUP Platform</small>
        </div>
      `
    });

    console.log('✅ Email sent successfully!');
    console.log('📩 Message ID:', info.messageId);
    console.log('📬 Response:', info.response);
    
    return {
      success: true,
      messageId: info.messageId,
      response: info.response
    };

  } catch (error) {
    console.log('❌ Email test failed:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

testEmailNow().then(result => {
  console.log('\n📊 Test Result:', result);
  process.exit(result.success ? 0 : 1);
});