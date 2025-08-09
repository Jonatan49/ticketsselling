// בדיקת יושרת מסד הנתונים ויצירת כרטיס אמיתי
const fetch = require('node-fetch');

async function testDatabaseIntegrity() {
  try {
    console.log('🔍 בודק כרטיסים קיימים במסד הנתונים...');
    
    // בדיקת כרטיסים קיימים
    const ticketsResponse = await fetch('https://animal-reunite-yonatan18.replit.app/api/tickets');
    const tickets = await ticketsResponse.json();
    
    console.log(`📊 נמצאו ${tickets.length} כרטיסים במסד הנתונים`);
    
    if (tickets.length > 0) {
      console.log('🎫 כרטיסים קיימים:');
      tickets.slice(0, 3).forEach(ticket => {
        console.log(`- ${ticket.id} | ${ticket.buyerEmail} | ${ticket.status}`);
      });
      
      // בדיקת כרטיס קיים
      const existingTicket = tickets.find(t => t.buyerEmail === 'yonatancohen12123@gmail.com');
      if (existingTicket) {
        console.log(`\n✅ נמצא כרטיס קיים עבור יונתן: ${existingTicket.id}`);
        console.log(`🔗 קישור לכרטיס: https://animal-reunite-yonatan18.replit.app/ticket/${existingTicket.id}`);
        
        // בדיקת נגישות הכרטיס
        const ticketUrl = `https://animal-reunite-yonatan18.replit.app/ticket/${existingTicket.id}`;
        const ticketResponse = await fetch(ticketUrl);
        console.log(`📄 סטטוס דף הכרטיס: ${ticketResponse.status}`);
        
        if (ticketResponse.status === 200) {
          console.log('✅ הכרטיס נגיש בהצלחה!');
        } else {
          console.log('❌ הכרטיס לא נגיש - בעיה בדף');
        }
        
        return existingTicket.id;
      }
    }
    
    console.log('\n🚀 יצירת כרטיס חדש במסד הנתונים...');
    
    // יצירת כרטיס חדש במסד הנתונים
    const newTicketResponse = await fetch('https://animal-reunite-yonatan18.replit.app/api/tickets', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        eventId: 'event-summer-2025',
        buyerName: 'יונתן כהן',
        buyerEmail: 'yonatancohen12123@gmail.com',
        buyerPhone: '050-1234567',
        quantity: 1,
        formData: {
          firstName: 'יונתן',
          lastName: 'כהן',
          email: 'yonatancohen12123@gmail.com',
          phone: '050-1234567'
        }
      })
    });
    
    if (!newTicketResponse.ok) {
      throw new Error(`Failed to create ticket: ${newTicketResponse.status}`);
    }
    
    const newTicket = await newTicketResponse.json();
    console.log(`✅ כרטיס חדש נוצר בהצלחה: ${newTicket.id}`);
    console.log(`🔗 קישור חדש לכרטיס: https://animal-reunite-yonatan18.replit.app/ticket/${newTicket.id}`);
    
    // בדיקת נגישות הכרטיס החדש
    await new Promise(resolve => setTimeout(resolve, 2000)); // המתנה של 2 שניות
    
    const newTicketUrl = `https://animal-reunite-yonatan18.replit.app/ticket/${newTicket.id}`;
    const newTicketResponse2 = await fetch(newTicketUrl);
    console.log(`📄 סטטוס דף הכרטיס החדש: ${newTicketResponse2.status}`);
    
    if (newTicketResponse2.status === 200) {
      console.log('✅ הכרטיס החדש נגיש בהצלחה!');
      return newTicket.id;
    } else {
      console.log('❌ הכרטיס החדש לא נגיש - יש בעיה בנתיב /ticket/');
      
      // בדיקת API endpoint
      const apiTicketResponse = await fetch(`https://animal-reunite-yonatan18.replit.app/api/tickets/${newTicket.id}`);
      console.log(`📡 סטטוס API endpoint: ${apiTicketResponse.status}`);
      
      if (apiTicketResponse.status === 200) {
        console.log('✅ הכרטיס קיים ב-API - הבעיה בדף הפרונטנד');
      }
    }
    
    return newTicket.id;
    
  } catch (error) {
    console.error('❌ שגיאה:', error.message);
    return null;
  }
}

testDatabaseIntegrity().then(ticketId => {
  if (ticketId) {
    console.log(`\n🎯 סיכום: הכרטיס ${ticketId} זמין במסד הנתונים`);
    console.log(`🔗 קישור: https://animal-reunite-yonatan18.replit.app/ticket/${ticketId}`);
  } else {
    console.log('\n❌ לא הצלחתי ליצור כרטיס פעיל');
  }
});