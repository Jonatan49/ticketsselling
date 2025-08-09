#!/usr/bin/env node

/**
 * שליחת אימייל אוטומטי מהיר לכרטיס 8f22f880-6ae2-484c-9a21-1004d4b0982b
 */

const fetch = require('node-fetch');

console.log('🚀 מפעיל מערכת email recovery אוטומטית...');

async function recoverEmail() {
  try {
    // שלח בקשה למערכת email recovery
    const response = await fetch('http://localhost:5000/api/email/recover', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ticketId: '8f22f880-6ae2-484c-9a21-1004d4b0982b',
        force: true
      })
    });

    if (response.ok) {
      const result = await response.json();
      console.log('✅ אימייל נשלח בהצלחה:', result);
    } else {
      console.log('❌ שגיאה בשליחת אימייל:', response.status, response.statusText);
      
      // נסה דרך API אחר
      console.log('🔄 מנסה דרך API recovery...');
      
      const recoveryResponse = await fetch('http://localhost:5000/api/tickets/8f22f880-6ae2-484c-9a21-1004d4b0982b/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (recoveryResponse.ok) {
        const recoveryResult = await recoveryResponse.json();
        console.log('✅ אימייל recovery נשלח:', recoveryResult);
      } else {
        console.log('❌ גם recovery נכשל:', recoveryResponse.status);
      }
    }

  } catch (error) {
    console.log('❌ שגיאה כללית:', error.message);
  }
}

recoverEmail();