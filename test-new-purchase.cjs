#!/usr/bin/env node

/**
 * בדיקת רכישה חדשה עם המייל paypalyonatanuser@gmail.com
 * לוודא שהמערכת האוטומטית עובדת
 */

const { spawn } = require('child_process');

console.log('🎫 יוצר הזמנה חדשה...');

// יצירת כרטיס חדש
const ticketData = {
  eventId: 'event-summer-2025',
  buyerName: 'יונתן כהן טסט',
  buyerEmail: 'paypalyonatanuser@gmail.com',
  buyerPhone: '0501234567',
  quantity: 1,
  formData: {
    firstName: 'יונתן',
    lastName: 'כהן טסט'
  }
};

async function createTicket() {
  return new Promise((resolve, reject) => {
    const curl = spawn('curl', [
      '-X', 'POST',
      'http://localhost:5000/api/tickets',
      '-H', 'Content-Type: application/json',
      '-d', JSON.stringify(ticketData),
      '--silent'
    ]);

    let data = '';
    curl.stdout.on('data', (chunk) => {
      data += chunk;
    });

    curl.on('close', (code) => {
      try {
        const result = JSON.parse(data);
        resolve(result);
      } catch (error) {
        reject(new Error(`Failed to parse response: ${data}`));
      }
    });
  });
}

async function simulatePayment(ticketId) {
  // סימולציה של תשלום מוצלח מ-HYP
  const hypCallback = {
    Order: ticketId,
    Amount: '50.00',
    Response: '000',  // הצלחה ב-HYP
    AuthCode: '123456',
    Tash: '6',
    // חתימה מדמה
    Sign: 'mock_signature'
  };

  return new Promise((resolve, reject) => {
    const curl = spawn('curl', [
      '-X', 'POST', 
      'http://localhost:5000/api/payments/hyp-callback',
      '-H', 'Content-Type: application/json',
      '-d', JSON.stringify(hypCallback),
      '--silent'
    ]);

    let data = '';
    curl.stdout.on('data', (chunk) => {
      data += chunk;
    });

    curl.on('close', (code) => {
      try {
        const result = JSON.parse(data);
        resolve(result);
      } catch (error) {
        reject(new Error(`Failed to parse payment response: ${data}`));
      }
    });
  });
}

async function runTest() {
  try {
    console.log('📝 יוצר כרטיס חדש...');
    const ticket = await createTicket();
    
    if (!ticket.success) {
      console.log('❌ כישלון ביצירת כרטיס:', ticket.error);
      return;
    }
    
    const ticketId = ticket.ticket.id;
    console.log(`✅ כרטיס נוצר: ${ticketId}`);
    console.log(`🎫 QR Code: ${ticket.ticket.qrCode}`);
    
    // המתן שנייה לפני התשלום
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('💳 מדמה תשלום HYP...');
    const payment = await simulatePayment(ticketId);
    
    if (payment.success) {
      console.log('✅ תשלום הושלם בהצלחה');
      console.log('⏰ מחכה לאימייל אוטומטי...');
      
      // חכה 30 שניות ובדוק את הלוגים
      await new Promise(resolve => setTimeout(resolve, 30000));
      
      console.log('🔍 בודק אם נשלח אימייל אוטומטי...');
      // כאן נבדוק את הלוגים
      
    } else {
      console.log('❌ כישלון בתשלום:', payment.error);
    }
    
  } catch (error) {
    console.log('❌ שגיאה:', error.message);
  }
}

runTest();