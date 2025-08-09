// Manual webhook call to trigger email for specific ticket
async function triggerEmailForTicket() {
  console.log('📧 Manually triggering email for ticket: 34efd21a-5f10-44cf-bf6d-ba2ae6cfd89b');
  
  try {
    const response = await fetch('http://localhost:5000/api/payments/success', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        Order: '34efd21a-5f10-44cf-bf6d-ba2ae6cfd89b',
        Amount: '1.00',
        TransactionId: '34efd21a-5f10-44cf-bf6d-ba2ae6cfd89b',
        Status: 'Success'
      })
    });
    
    console.log('🔔 Webhook response:', response.status);
    if (response.ok) {
      console.log('✅ Webhook triggered successfully - check logs for email');
    } else {
      const error = await response.text();
      console.log('❌ Webhook failed:', error);
    }
    
  } catch (error) {
    console.error('❌ Webhook error:', error.message);
  }
}

triggerEmailForTicket();