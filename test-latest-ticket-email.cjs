// Test email sending for the most recent ticket with actual EmailService
const { Client } = require('pg');

async function testLatestTicketEmail() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });
  
  try {
    await client.connect();
    console.log('📦 Connected to database');
    
    // Get the most recent ticket from your purchase
    const query = `
      SELECT t.*, e.title as event_title
      FROM tickets t 
      JOIN events e ON t.event_id = e.id 
      WHERE t.buyer_email = 'yonatancohen12123@gmail.com' 
      AND t.status = 'paid'
      ORDER BY t.created_at DESC 
      LIMIT 1
    `;
    
    const result = await client.query(query);
    if (result.rows.length === 0) {
      console.log('❌ No recent paid tickets found');
      return;
    }
    
    const ticket = result.rows[0];
    console.log('🎫 Found latest ticket:', {
      id: ticket.id,
      status: ticket.status,
      buyerName: ticket.buyer_name,
      buyerEmail: ticket.buyer_email,
      eventTitle: ticket.event_title,
      createdAt: ticket.created_at
    });
    
    // Make a manual API call to trigger email sending via webhook simulation
    const response = await fetch('http://localhost:5000/api/payments/success', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        Order: ticket.id,
        Amount: ticket.total_amount,
        TransactionId: ticket.transaction_id || ticket.id,
        Status: 'Success'
      })
    });
    
    console.log('📧 Manual email trigger response:', response.status);
    if (response.ok) {
      console.log('✅ Email trigger sent successfully');
    } else {
      const error = await response.text();
      console.log('❌ Email trigger failed:', error);
    }
    
  } catch (error) {
    console.error('❌ Test error:', error.message);
  } finally {
    await client.end();
  }
}

testLatestTicketEmail();