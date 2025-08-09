#!/usr/bin/env node

// Phase 3.3: Concurrent Purchase Testing
// Tests system stability under simultaneous load

const baseUrl = 'http://localhost:5000';

// Generate concurrent purchase data
function generateConcurrentPurchase(index) {
  return {
    eventId: 'event-2025-summer',
    quantity: 1,
    buyerName: `Concurrent ${index}`,
    buyerEmail: `concurrent${index}@test.com`,
    buyerPhone: `050-${String(index).padStart(7, '0')}`,
    repCode: index % 2 === 0 ? 'REP_0001' : 'MANAGER_0001',
    formData: {}
  };
}

// Execute concurrent purchase
async function makeConcurrentPurchase(purchaseData, index) {
  const startTime = Date.now();
  
  try {
    const response = await fetch(`${baseUrl}/api/tickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(purchaseData)
    });
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    if (response.ok) {
      const result = await response.json();
      return {
        success: true,
        index,
        duration,
        ticketId: result.id,
        repCode: result.repCode,
        amount: parseFloat(result.totalAmount)
      };
    } else {
      return {
        success: false,
        index,
        duration,
        error: response.status
      };
    }
    
  } catch (error) {
    const endTime = Date.now();
    return {
      success: false,
      index,
      duration: endTime - startTime,
      error: error.message
    };
  }
}

// Main concurrent testing function
async function runConcurrentTests() {
  console.log('⚡ Phase 3.3: Concurrent Purchase Testing');
  console.log('========================================');
  console.log('Testing 10 simultaneous purchases...\n');
  
  // Prepare concurrent purchases
  const purchases = [];
  for (let i = 1; i <= 10; i++) {
    purchases.push(generateConcurrentPurchase(i));
  }
  
  // Execute all purchases simultaneously
  const startTime = Date.now();
  const promises = purchases.map((purchase, index) => 
    makeConcurrentPurchase(purchase, index + 1)
  );
  
  console.log('🚀 Launching 10 concurrent purchases...');
  const results = await Promise.all(promises);
  const endTime = Date.now();
  
  // Analyze results
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  const totalDuration = endTime - startTime;
  const avgResponseTime = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
  
  console.log('\n📊 CONCURRENT TESTING RESULTS');
  console.log('=============================');
  console.log(`Total purchases: 10`);
  console.log(`Successful: ${successful}`);
  console.log(`Failed: ${failed}`);
  console.log(`Success rate: ${(successful / 10 * 100).toFixed(1)}%`);
  console.log(`Total time: ${totalDuration}ms`);
  console.log(`Average response: ${avgResponseTime.toFixed(1)}ms`);
  console.log(`Throughput: ${(10 / (totalDuration / 1000)).toFixed(1)} req/sec`);
  
  // Detailed results
  console.log('\n📝 Detailed Results:');
  results.forEach(result => {
    const status = result.success ? '✅' : '❌';
    const info = result.success ? 
      `${result.repCode} | ${result.amount}₪` : 
      `Error: ${result.error}`;
    console.log(`${status} Purchase ${result.index}: ${result.duration}ms | ${info}`);
  });
  
  const isSuccess = successful >= 8; // 80% success rate threshold
  console.log(`\n🎯 Phase 3.3 Status: ${isSuccess ? 'SUCCESS' : 'NEEDS_REVIEW'}`);
  
  return {
    successful,
    failed,
    avgResponseTime,
    totalDuration,
    isSuccess
  };
}

// Run concurrent tests
runConcurrentTests().catch(console.error);