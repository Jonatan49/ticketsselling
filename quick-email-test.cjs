// בדיקה מהירה של אימייל עם nodemailer ישיר
const nodemailer = require('nodemailer');

console.log('🚀 שולח אימייל ישיר ליונתן עם nodemailer...');

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD
  }
});

const emailContent = `
<div style="direction: rtl; text-align: right; font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f8f9fa; padding: 20px;">
  <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
    
    <!-- Header -->
    <div style="text-align: center; margin-bottom: 30px; border-bottom: 3px solid #FF6B35; padding-bottom: 20px;">
      <h1 style="color: #FF6B35; font-size: 28px; margin: 0; font-weight: bold;">
        🎉 ANIMALS GROUP 🎉
      </h1>
      <p style="color: #666; font-size: 16px; margin: 10px 0 0 0;">
        אישור רכישת כרטיס - בדיקת מערכת
      </p>
    </div>

    <!-- Main Content -->
    <div style="margin-bottom: 25px;">
      <h2 style="color: #333; font-size: 22px; margin-bottom: 15px;">
        שלום יונתן כהן! 👋
      </h2>
      
      <p style="color: #555; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
        זוהי בדיקה של מערכת האימייל האוטומטית של ANIMALS GROUP.
        אם קיבלת הודעה זו - המערכת פועלת בהצלחה!
      </p>
    </div>

    <!-- Event Details -->
    <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
      <h3 style="color: #FF6B35; font-size: 18px; margin-bottom: 15px;">
        📅 פרטי האירוע
      </h3>
      <div style="font-size: 14px; color: #555;">
        <p><strong>שם האירוע:</strong> מסיבת קיץ ANIMALS GROUP 2025</p>
        <p><strong>תאריך:</strong> 15 באוגוסט 2025</p>
        <p><strong>שעה:</strong> 20:00</p>
        <p><strong>מקום:</strong> תל אביב, ישראל</p>
      </div>
    </div>

    <!-- QR Code Section -->
    <div style="text-align: center; background-color: #e8f5e8; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
      <h3 style="color: #28a745; font-size: 18px; margin-bottom: 10px;">
        🎫 קוד QR לכניסה
      </h3>
      <div style="background-color: white; padding: 15px; border-radius: 8px; display: inline-block; border: 2px dashed #28a745;">
        <p style="font-family: monospace; font-size: 16px; font-weight: bold; color: #333; margin: 0;">
          ANIMALS-TEST-${Date.now()}
        </p>
      </div>
      <p style="color: #666; font-size: 12px; margin-top: 10px;">
        הצג קוד זה בכניסה לאירוע
      </p>
    </div>

    <!-- Footer -->
    <div style="text-align: center; border-top: 1px solid #eee; padding-top: 20px; color: #666; font-size: 12px;">
      <p>© 2025 ANIMALS GROUP | מערכת כרטיסים מתקדמת</p>
      <p>זמן שליחה: ${new Date().toLocaleString('he-IL')}</p>
    </div>
  </div>
</div>
`;

async function sendTestEmail() {
  try {
    const result = await transporter.sendMail({
      from: {
        name: 'ANIMALS GROUP',
        address: process.env.GMAIL_USER
      },
      to: 'yonatancohen12123@gmail.com',
      subject: '🎉 אישור כרטיס - ANIMALS GROUP (בדיקת מערכת)',
      html: emailContent
    });
    
    console.log('✅ אימייל נשלח בהצלחה!');
    console.log('מזהה הודעה:', result.messageId);
    console.log('📧 האימייל נשלח ל: yonatancohen12123@gmail.com');
    
  } catch (error) {
    console.error('❌ שגיאה בשליחת אימייל:', error.message);
  }
}

sendTestEmail();