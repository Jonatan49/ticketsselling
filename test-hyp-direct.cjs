#!/usr/bin/env node

/**
 * בדיקה ישירה של HYP APISign עם הנתונים הנוכחיים
 * לוודא אם הבעיה היא בנתונים או במשהו אחר
 */

const crypto = require('crypto');

console.log('🔍 בדיקה ישירה של HYP APISign...\n');

// הנתונים הנוכחיים
const merchantId = '4501907028';
const passP = 'HYP';
const apiKey = process.env.HYP_API_KEY || '';

console.log('🔑 נתונים לבדיקה:');
console.log(`   Merchant ID: ${merchantId}`);
console.log(`   PassP: ${passP}`);
console.log(`   API Key: ${apiKey ? apiKey.substring(0, 8) + '...' : 'חסר'}`);

// יצירת בקשת APISign כמו שהשרת שולח
const testOrder = 'direct-test-' + Date.now();
const testParams = {
  action: 'APISign',
  What: 'SIGN',
  KEY: apiKey,
  PassP: passP,
  Masof: merchantId,
  Order: testOrder,
  Info: encodeURIComponent('בדיקה ישירה'),
  Amount: '1',
  UTF8: 'True',
  UTF8out: 'True',
  ClientName: encodeURIComponent('בדיקה'),
  ClientLName: encodeURIComponent('ישירה'),
  email: 'test@direct.com',
  SuccessUrl: encodeURIComponent('https://animal-reunite-yonatan18.replit.app/api/payments/success'),
  FailUrl: encodeURIComponent('https://animal-reunite-yonatan18.replit.app/api/payments/cancel'),
  SuccessMethod: 'POST',
  FailMethod: 'POST'
};

console.log('\n📝 פרמטרים שנשלחים ל-HYP:');
Object.keys(testParams).forEach(key => {
  if (key !== 'KEY') {
    console.log(`   ${key}: ${testParams[key]}`);
  } else {
    console.log(`   ${key}: ${testParams[key].substring(0, 8)}...`);
  }
});

// בניית URL
const urlParams = new URLSearchParams(testParams);
const fullUrl = 'https://pay.hyp.co.il/p/?' + urlParams.toString();

console.log('\n🌐 URL מלא לשליחה:');
console.log(fullUrl.substring(0, 150) + '...');

// שליחת בקשה ל-HYP
async function testHypDirect() {
  console.log('\n🚀 שולח בקשה ל-HYP...');
  
  try {
    const response = await fetch(fullUrl);
    const result = await response.text();
    
    console.log('\n📥 תגובה מHYP:');
    console.log(`   Status: ${response.status} ${response.statusText}`);
    console.log(`   Content Length: ${result.length}`);
    
    if (result.includes('הרשאות חסרות') || result.includes('הכניסה')) {
      console.log('\n❌ שגיאת הרשאות מזוהה!');
      console.log('   התוכן מHYP מכיל "הרשאות חסרות - הכניסה"');
      console.log('\n🔍 אבחון:');
      
      if (merchantId === '4501907028') {
        console.log('   ⚠️ Merchant ID נראה כמו סימולטור');
      }
      if (passP === 'HYP') {
        console.log('   ⚠️ PassP הוא ברירת המחדל');
      }
      if (!apiKey || apiKey.length < 20) {
        console.log('   ⚠️ API Key נראה לא תקין');
      }
      
      console.log('\n📞 פתרון:');
      console.log('   1. ודא עם HYP שהמסוף פעיל');
      console.log('   2. בקש נתוני הפקה חדשים אם צריך');
      console.log('   3. וודא שה-API Key עדיין תקף');
      
    } else if (result.includes('action=pay') || result.includes('Sign=')) {
      console.log('\n✅ הצלחה! HYP החזיר פרמטרים חתומים');
      console.log('   זה אומר שהנתונים תקינים והמסוף פעיל');
      
    } else {
      console.log('\n⚠️ תגובה לא צפויה מHYP:');
      console.log('   התחלת התוכן:', result.substring(0, 200));
    }
    
  } catch (error) {
    console.log('\n❌ שגיאה בחיבור ל-HYP:');
    console.log('   ', error.message);
  }
}

// הפעל את הבדיקה
if (apiKey) {
  testHypDirect();
} else {
  console.log('\n❌ API Key חסר - לא ניתן לבצע בדיקה');
  console.log('   הגדר את HYP_API_KEY במשתני הסביבה');
}