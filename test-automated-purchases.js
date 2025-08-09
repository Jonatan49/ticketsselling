#!/usr/bin/env node

// Phase 3.1: Automated Purchase Generator
// Tests 20 purchases with rotation of referral codes

const baseUrl = 'http://localhost:5000';

// Available referral codes from database
const referralCodes = [
  'REP_0001',      // דוד לוי
  'MANAGER_0001',  // שרה כהן
  null             // No referral code
];

// Generate test purchase data
function generatePurchaseData(index) {
  const codeIndex = index % 3; // Rotate between codes
  const code = referralCodes[codeIndex];
  
  return {
    eventId: 'event-2025-summer',
    quantity: 1,
    buyerName: `בוחן אוטומטי ${index + 1}`,
    buyerEmail: `test${index + 1}@automation.com`,
    buyerPhone: `050-${String(index + 1).padStart(7, '0')}`,
    repCode: code,
    formData: {}
  };
}

// Execute single purchase
async function makePurchase(purchaseData, index) {
  try {
    console.log(`🛒 Purchase ${index + 1}: ${purchaseData.repCode || 'No Code'} - ${purchaseData.buyerName}`);
    
    const response = await fetch(`${baseUrl}/api/tickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(purchaseData)
    });
    
    if (response.ok) {
      const result = await response.json();
      console.log(`✅ Success: Ticket ${result.id} | QR: ${result.qrCode} | Amount: ${result.totalAmount}₪`);
      
      return {
        success: true,
        ticketId: result.id,
        repCode: result.repCode,
        amount: parseFloat(result.totalAmount),
        qrCode: result.qrCode
      };
    } else {
      const error = await response.text();
      console.log(`❌ Failed: ${response.status} - ${error}`);
      return { success: false, error };
    }
    
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
    return { success: false, error: error.message };
  }
}

// Track purchase results
const purchaseResults = {
  total: 0,
  successful: 0,
  failed: 0,
  byRepCode: {},
  totalRevenue: 0,
  tickets: []
};

// Main automation function
async function runAutomatedPurchases() {
  console.log('🚀 Phase 3.1: Automated Purchase Testing');
  console.log('========================================');
  console.log(`Target: 20 purchases with ${referralCodes.length} referral codes`);
  console.log('');
  
  // Execute 20 purchases
  for (let i = 0; i < 20; i++) {
    const purchaseData = generatePurchaseData(i);
    const result = await makePurchase(purchaseData, i);
    
    purchaseResults.total++;
    
    if (result.success) {
      purchaseResults.successful++;
      purchaseResults.totalRevenue += result.amount;
      purchaseResults.tickets.push(result);
      
      // Track by rep code
      const code = result.repCode || 'NO_CODE';
      if (!purchaseResults.byRepCode[code]) {
        purchaseResults.byRepCode[code] = { count: 0, revenue: 0 };
      }
      purchaseResults.byRepCode[code].count++;
      purchaseResults.byRepCode[code].revenue += result.amount;
    } else {
      purchaseResults.failed++;
    }
    
    // Small delay between purchases to avoid overwhelming the system
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  
  // Results summary
  console.log('\n📊 AUTOMATION RESULTS SUMMARY');
  console.log('=============================');
  console.log(`Total Purchases: ${purchaseResults.total}`);
  console.log(`Successful: ${purchaseResults.successful}`);
  console.log(`Failed: ${purchaseResults.failed}`);
  console.log(`Success Rate: ${((purchaseResults.successful / purchaseResults.total) * 100).toFixed(1)}%`);
  console.log(`Total Revenue: ${purchaseResults.totalRevenue}₪`);
  
  console.log('\n📈 BY REFERRAL CODE:');
  Object.entries(purchaseResults.byRepCode).forEach(([code, stats]) => {
    console.log(`${code}: ${stats.count} tickets, ${stats.revenue}₪`);
  });
  
  console.log('\n🎯 Phase 3.1 Status:', purchaseResults.successful === 20 ? 'SUCCESS' : 'NEEDS_REVIEW');
  
  return purchaseResults;
}

// Run the automation
runAutomatedPurchases().catch(console.error);