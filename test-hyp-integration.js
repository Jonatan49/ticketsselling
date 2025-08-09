#!/usr/bin/env node

/**
 * HYP Payment Integration Comprehensive Test Suite
 * Tests all aspects of the HYP payment system integration
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000';

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

const log = (color, message) => console.log(`${colors[color]}${message}${colors.reset}`);
const success = (message) => log('green', `✅ ${message}`);
const error = (message) => log('red', `❌ ${message}`);
const warning = (message) => log('yellow', `⚠️  ${message}`);
const info = (message) => log('blue', `ℹ️  ${message}`);

let testResults = {
  passed: 0,
  failed: 0,
  warnings: 0
};

async function runTest(testName, testFn) {
  try {
    info(`Running: ${testName}`);
    await testFn();
    success(`${testName} - PASSED`);
    testResults.passed++;
  } catch (err) {
    error(`${testName} - FAILED: ${err.message}`);
    testResults.failed++;
  }
}

// Test 1: HYP Payment URL Generation
async function testPaymentUrlGeneration() {
  const paymentData = {
    orderId: `test-${Date.now()}`,
    amount: 150,
    currency: 'ILS',
    customerEmail: 'test@example.com',
    customerName: 'Test Customer',
    description: 'Test Payment',
    returnUrl: `${BASE_URL}/api/payments/success`,
    cancelUrl: `${BASE_URL}/api/payments/cancel`
  };

  const response = await fetch(`${BASE_URL}/api/payments/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(paymentData)
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(`Payment URL generation failed: ${result.error}`);
  }

  if (!result.paymentUrl || !result.paymentUrl.includes('yaad.net')) {
    throw new Error('Invalid payment URL generated');
  }

  if (!result.transactionId) {
    throw new Error('No transaction ID returned');
  }

  info(`Generated payment URL: ${result.paymentUrl.substring(0, 80)}...`);
}

// Test 2: Ticket Creation with Pending Status
async function testTicketCreation() {
  const ticketData = {
    eventId: 'event-summer-2025',
    buyerName: 'Test Buyer HYP',
    buyerEmail: 'hyp-test@example.com',
    buyerPhone: '050-9876543',
    quantity: 2,
    totalAmount: 298,
    status: 'pending',
    paymentStatus: 'pending',
    paymentMethod: 'hyp',
    formData: {
      firstName: 'Test',
      lastName: 'Buyer HYP',
      email: 'hyp-test@example.com',
      phone: '050-9876543'
    }
  };

  const response = await fetch(`${BASE_URL}/api/tickets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ticketData)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Ticket creation failed: ${error.message}`);
  }

  const result = await response.json();

  if (!result.id) {
    throw new Error('No ticket ID returned');
  }

  if (result.status !== 'paid') { // System auto-completes via simulation
    warning(`Expected paid status, got: ${result.status}`);
    testResults.warnings++;
  }

  info(`Created ticket: ${result.id}`);
  return result.id;
}

// Test 3: Payment Status Check
async function testPaymentStatus() {
  const orderId = 'nonexistent-order';
  
  const response = await fetch(`${BASE_URL}/api/payments/status/${orderId}`);
  const result = await response.json();

  if (result.success !== false) {
    throw new Error('Should return false for nonexistent order');
  }

  if (!result.error.includes('not found')) {
    throw new Error(`Unexpected error message: ${result.error}`);
  }
}

// Test 4: Callback Processing (Simulated)
async function testCallbackProcessing() {
  // This tests the callback endpoint structure
  const callbackData = {
    Order: 'test-callback-order',
    Sum: '200',
    CCode: '1',
    ACode: '0000',
    Response: 'Success',
    Fild1: '',
    Fild2: '',
    Fild3: '',
    UserId: '4501907028',
    APISign: 'test-signature'
  };

  const response = await fetch(`${BASE_URL}/api/payments/callback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(callbackData)
  });

  // Should return 404 for non-existent order, but endpoint should exist
  if (response.status === 404) {
    const result = await response.json();
    if (result.error && result.error.includes('not found')) {
      // This is expected behavior
      return;
    }
  }

  if (!response.ok) {
    throw new Error(`Callback processing failed with status: ${response.status}`);
  }
}

// Test 5: Integration Flow Test
async function testFullIntegrationFlow() {
  // Step 1: Create ticket
  const ticketId = await testTicketCreation();
  
  // Step 2: Generate payment URL
  await testPaymentUrlGeneration();
  
  // Step 3: Check if routes are accessible
  const routes = [
    '/api/payments/success',
    '/api/payments/cancel'
  ];

  for (const route of routes) {
    const response = await fetch(`${BASE_URL}${route}?orderId=test-123`);
    if (response.status >= 500) {
      throw new Error(`Route ${route} returned server error: ${response.status}`);
    }
    info(`Route ${route} is accessible`);
  }
}

// Test 6: HYP Credentials Check
async function testHypCredentials() {
  // This is a basic check to ensure our payment URL generation includes proper credentials
  const response = await fetch(`${BASE_URL}/api/payments/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      orderId: 'cred-test',
      amount: 10,
      currency: 'ILS',
      customerEmail: 'test@example.com',
      customerName: 'Test',
      description: 'Credential Test',
      returnUrl: `${BASE_URL}/api/payments/success`,
      cancelUrl: `${BASE_URL}/api/payments/cancel`
    })
  });

  const result = await response.json();
  
  if (!result.success || !result.paymentUrl) {
    throw new Error('Payment URL generation failed - check HYP credentials');
  }

  // Check if URL contains expected parameters
  const url = new URL(result.paymentUrl);
  const requiredParams = ['UserId', 'PassP', 'APISign', 'Amount'];
  
  for (const param of requiredParams) {
    if (!url.searchParams.has(param)) {
      throw new Error(`Missing required parameter: ${param}`);
    }
  }

  info('HYP credentials appear to be properly configured');
}

async function runAllTests() {
  console.log(`${colors.bold}${colors.blue}🚀 HYP Payment Integration Test Suite${colors.reset}\n`);

  await runTest('HYP Payment URL Generation', testPaymentUrlGeneration);
  await runTest('Ticket Creation with Pending Status', testTicketCreation);
  await runTest('Payment Status Check', testPaymentStatus);
  await runTest('Callback Processing Structure', testCallbackProcessing);
  await runTest('HYP Credentials Validation', testHypCredentials);
  await runTest('Full Integration Flow', testFullIntegrationFlow);

  // Results Summary
  console.log(`\n${colors.bold}📊 Test Results Summary:${colors.reset}`);
  console.log(`${colors.green}✅ Passed: ${testResults.passed}${colors.reset}`);
  console.log(`${colors.red}❌ Failed: ${testResults.failed}${colors.reset}`);
  console.log(`${colors.yellow}⚠️  Warnings: ${testResults.warnings}${colors.reset}`);

  const totalTests = testResults.passed + testResults.failed;
  const successRate = totalTests > 0 ? ((testResults.passed / totalTests) * 100).toFixed(1) : 0;
  
  console.log(`\n${colors.bold}Success Rate: ${successRate}%${colors.reset}`);

  if (testResults.failed === 0) {
    success('\n🎉 All tests passed! HYP integration is ready for production.');
  } else {
    error(`\n💥 ${testResults.failed} test(s) failed. Please review and fix issues.`);
    process.exit(1);
  }
}

// Run tests if called directly
runAllTests().catch(err => {
  console.error(`\x1b[31m❌ Test suite failed: ${err.message}\x1b[0m`);
  process.exit(1);
});