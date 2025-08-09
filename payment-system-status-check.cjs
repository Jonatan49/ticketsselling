const axios = require('axios');

async function checkPaymentSystemStatus() {
  console.log('🔍 בדיקת מערכת הסליקה - HYP Payment Gateway');
  console.log('=====================================\n');

  try {
    // Check system health
    console.log('1️⃣ בדיקת בריאות המערכת...');
    const healthResponse = await axios.get('http://localhost:5000/api/health');
    console.log('✅ מערכת פעילה:', healthResponse.data.status);
    console.log('📊 זמן תגובה DB:', healthResponse.data.database.responseTime + 'ms');
    
    // Check payment endpoints
    console.log('\n2️⃣ בדיקת נקודות קצה לתשלומים...');
    
    // Test payment creation endpoint
    try {
      const paymentTestResponse = await axios.post('http://localhost:5000/api/payments/create', {
        amount: 1,
        eventId: 'test-event',
        buyerName: 'Test User',
        buyerEmail: 'test@example.com',
        buyerPhone: '0501234567'
      }, {
        timeout: 5000,
        validateStatus: function (status) {
          return status < 500; // Accept any response under 500
        }
      });
      
      if (paymentTestResponse.status === 200 || paymentTestResponse.status === 201) {
        console.log('✅ API תשלומים פעיל');
      } else {
        console.log('⚠️ API תשלומים מחזיר status:', paymentTestResponse.status);
      }
    } catch (paymentError) {
      if (paymentError.code === 'ECONNREFUSED') {
        console.log('❌ שרת לא פעיל');
      } else {
        console.log('⚠️ בעיה ב-API תשלומים:', paymentError.message);
      }
    }

    console.log('\n3️⃣ בדיקת Environment Variables...');
    const requiredEnvVars = ['HYP_API_KEY', 'HYP_MERCHANT_ID', 'HYP_PASSP'];
    let envStatus = true;
    
    requiredEnvVars.forEach(envVar => {
      if (process.env[envVar]) {
        console.log(`✅ ${envVar}: מוגדר`);
      } else {
        console.log(`❌ ${envVar}: חסר`);
        envStatus = false;
      }
    });

    console.log('\n📋 סיכום מצב מערכת הסליקה:');
    console.log('=====================================');
    console.log('🏥 בריאות מערכת:', healthResponse.data.status === 'ok' ? '✅ תקין' : '❌ לא תקין');
    console.log('🗄️ מסד נתונים:', healthResponse.data.database.status === 'connected' ? '✅ מחובר' : '❌ לא מחובר');
    console.log('🔑 משתני סביבה:', envStatus ? '✅ תקינים' : '❌ חסרים');
    console.log('💳 HYP Gateway:', process.env.HYP_MERCHANT_ID ? '✅ מוכן' : '❌ לא מוגדר');

    return {
      systemHealth: healthResponse.data.status === 'ok',
      database: healthResponse.data.database.status === 'connected',
      environment: envStatus,
      hypReady: !!process.env.HYP_MERCHANT_ID
    };

  } catch (error) {
    console.log('\n❌ שגיאה בבדיקת המערכת:', error.message);
    return {
      systemHealth: false,
      database: false,
      environment: false,
      hypReady: false,
      error: error.message
    };
  }
}

checkPaymentSystemStatus().then(result => {
  console.log('\n🎯 תוצאה סופית:', 
    Object.values(result).filter(v => v === true).length === 4 ? 
    '✅ כל המערכות פעילות' : 
    '⚠️ יש בעיות שדורשות תשומת לב'
  );
});