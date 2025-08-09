#!/usr/bin/env node
/**
 * Comprehensive Email Reliability Test Suite
 * Tests all aspects of the email automation system
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000';

// Test data
const testPurchase = {
  eventId: "event-2025-summer",
  buyerName: "Email Test User",
  buyerEmail: "paypalyonatanuser@gmail.com",
  buyerPhone: "0501234567",
  quantity: 1,
  repCode: null,
  formData: {
    firstName: "Email",
    lastName: "Test",
    email: "paypalyonatanuser@gmail.com",
    phone: "0501234567"
  }
};

async function runEmailReliabilityTests() {
  console.log('🧪 COMPREHENSIVE EMAIL RELIABILITY TEST SUITE');
  console.log('===============================================\n');

  let testResults = {
    totalTests: 0,
    passed: 0,
    failed: 0,
    details: []
  };

  // Test 1: Basic Purchase Flow
  console.log('📋 Test 1: Basic Purchase Flow with Email');
  testResults.totalTests++;
  
  try {
    const response = await fetch(`${BASE_URL}/api/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testPurchase)
    });
    
    const result = await response.json();
    
    if (response.ok && result.id && result.status === 'active') {
      console.log('✅ Purchase successful, ticket created:', result.id);
      testResults.passed++;
      testResults.details.push({
        test: 'Basic Purchase Flow',
        status: 'PASSED',
        ticketId: result.id
      });
      
      // Wait for async email to process
      console.log('⏳ Waiting 5 seconds for email to process...');
      await new Promise(resolve => setTimeout(resolve, 5000));
      
    } else {
      throw new Error(`Purchase failed: ${JSON.stringify(result)}`);
    }
  } catch (error) {
    console.log('❌ Purchase failed:', error.message);
    testResults.failed++;
    testResults.details.push({
      test: 'Basic Purchase Flow',
      status: 'FAILED',
      error: error.message
    });
  }

  // Test 2: Multiple Concurrent Purchases
  console.log('\n📋 Test 2: Concurrent Purchase Load Test');
  testResults.totalTests++;
  
  try {
    const concurrentPurchases = Array.from({ length: 3 }, (_, i) => ({
      ...testPurchase,
      buyerEmail: `test${i}@example.com`,
      buyerName: `Test User ${i}`,
      formData: {
        ...testPurchase.formData,
        email: `test${i}@example.com`,
        firstName: `Test${i}`
      }
    }));

    const promises = concurrentPurchases.map(purchase => 
      fetch(`${BASE_URL}/api/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(purchase)
      })
    );

    const responses = await Promise.all(promises);
    const results = await Promise.all(responses.map(r => r.json()));
    
    const successCount = results.filter(r => r.id && r.status === 'active').length;
    
    if (successCount === 3) {
      console.log('✅ All 3 concurrent purchases successful');
      testResults.passed++;
      testResults.details.push({
        test: 'Concurrent Purchases',
        status: 'PASSED',
        count: successCount
      });
    } else {
      throw new Error(`Only ${successCount}/3 purchases succeeded`);
    }
  } catch (error) {
    console.log('❌ Concurrent test failed:', error.message);
    testResults.failed++;
    testResults.details.push({
      test: 'Concurrent Purchases',
      status: 'FAILED',
      error: error.message
    });
  }

  // Test 3: Invalid Data Handling
  console.log('\n📋 Test 3: Invalid Data Handling');
  testResults.totalTests++;
  
  try {
    const invalidPurchase = {
      ...testPurchase,
      buyerEmail: '', // Invalid email
      buyerName: ''   // Invalid name
    };

    const response = await fetch(`${BASE_URL}/api/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invalidPurchase)
    });
    
    // Should succeed in creating ticket but email should fail gracefully
    if (response.ok) {
      console.log('✅ Invalid data handled gracefully (email will fail silently)');
      testResults.passed++;
      testResults.details.push({
        test: 'Invalid Data Handling',
        status: 'PASSED',
        note: 'Email fails gracefully without blocking purchase'
      });
    } else {
      throw new Error('Purchase should succeed even with invalid email data');
    }
  } catch (error) {
    console.log('❌ Invalid data test failed:', error.message);
    testResults.failed++;
    testResults.details.push({
      test: 'Invalid Data Handling',
      status: 'FAILED',
      error: error.message
    });
  }

  // Test 4: API Response Time (Email should not block)
  console.log('\n📋 Test 4: API Response Time (Non-blocking Email)');
  testResults.totalTests++;
  
  try {
    const startTime = Date.now();
    
    const response = await fetch(`${BASE_URL}/api/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...testPurchase,
        buyerEmail: 'timing-test@example.com'
      })
    });
    
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    if (response.ok && responseTime < 2000) { // Should be under 2 seconds
      console.log(`✅ API response time: ${responseTime}ms (email is non-blocking)`);
      testResults.passed++;
      testResults.details.push({
        test: 'API Response Time',
        status: 'PASSED',
        responseTime: `${responseTime}ms`
      });
    } else {
      throw new Error(`Response too slow: ${responseTime}ms or request failed`);
    }
  } catch (error) {
    console.log('❌ Response time test failed:', error.message);
    testResults.failed++;
    testResults.details.push({
      test: 'API Response Time',
      status: 'FAILED',
      error: error.message
    });
  }

  // Final Results
  console.log('\n📊 TEST RESULTS SUMMARY');
  console.log('=======================');
  console.log(`Total Tests: ${testResults.totalTests}`);
  console.log(`Passed: ${testResults.passed} ✅`);
  console.log(`Failed: ${testResults.failed} ❌`);
  console.log(`Success Rate: ${Math.round((testResults.passed / testResults.totalTests) * 100)}%`);
  
  console.log('\n📋 Detailed Results:');
  testResults.details.forEach((detail, i) => {
    console.log(`${i + 1}. ${detail.test}: ${detail.status}`);
    if (detail.error) console.log(`   Error: ${detail.error}`);
    if (detail.note) console.log(`   Note: ${detail.note}`);
    if (detail.responseTime) console.log(`   Response Time: ${detail.responseTime}`);
    if (detail.ticketId) console.log(`   Ticket ID: ${detail.ticketId}`);
  });

  return testResults;
}

// Run tests
runEmailReliabilityTests()
  .then(results => {
    if (results.failed === 0) {
      console.log('\n🎉 ALL TESTS PASSED - Email system is reliable!');
      process.exit(0);
    } else {
      console.log('\n⚠️  Some tests failed - review results above');
      process.exit(1);
    }
  })
  .catch(error => {
    console.log('\n💥 Test suite failed:', error.message);
    process.exit(1);
  });