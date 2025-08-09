const { EmailService } = require('./server/services/EmailService.js');

// Mock ticket and event data
const testTicket = {
  id: '80262407-85d7-4d50-b1cc-2000e4ad6364',
  status: 'paid',
  paymentStatus: 'completed',
  buyerEmail: 'yonatancohen12123@gmail.com',
  buyerName: 'יונתן כהן',
  qrCode: 'ANIMALS-1754321915342-C6DE4N',
  formData: {
    firstName: 'יונתן',
    lastName: 'כהן',
    email: 'yonatancohen12123@gmail.com'
  }
};

const testEvent = {
  id: 'event-summer-2025',
  title: 'מסיבת קיץ ANIMALS GROUP 2025',
  date: '2025-08-15',
  time: '20:00',
  location: 'תל אביב',
  venue: 'אולם הגדול'
};

console.log('🧪 Testing EmailService directly...');
EmailService.sendTicketConfirmation(testTicket, testEvent)
  .then(result => {
    console.log('✅ EmailService test result:', result);
  })
  .catch(error => {
    console.error('❌ EmailService test failed:', error.message);
  });
