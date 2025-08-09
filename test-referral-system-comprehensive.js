#!/usr/bin/env node

/**
 * ANIMALS GROUP - Comprehensive Referral System Testing Suite
 * 40 Tests for Rep/Manager Link Validation and Tracking
 */

import http from 'http';
import crypto from 'crypto';
import fs from 'fs';

// Test configuration
const BASE_URL = 'http://localhost:5000';
const TOTAL_TESTS = 40;
const BATCH_SIZE = 10; // Tests per batch
const DELAY_BETWEEN_BATCHES = 2000; // 2 seconds

// Test data pools
const REP_CODES = ['REP_0001', 'REP_0002', 'REP_0003', 'REP_0004', 'REP_0005'];
const MANAGER_CODES = ['MANAGER_0001', 'MANAGER_0002', 'MANAGER_0003'];
const EVENT_ID = 'event-2025-summer';

// Test counter and results
let testCounter = 0;
let successCount = 0;
let failureCount = 0;
let trackingResults = [];

// Utility functions
function generateRandomUser() {
  const randomId = crypto.randomBytes(4).toString('hex');
  return {
    buyerName: `בודק מערכת ${randomId}`,
    buyerEmail: `test${randomId}@example.com`,
    buyerPhone: `050${Math.floor(Math.random() * 10000000).toString().padStart(7, '0')}`,
    buyerAge: Math.floor(Math.random() * 3) + 16, // 16-18
    buyerGender: Math.random() > 0.5 ? 'male' : 'female'
  };
}

function generateRandomCode() {
  const useRep = Math.random() > 0.4; // 60% rep, 40% manager
  if (useRep) {
    return REP_CODES[Math.floor(Math.random() * REP_CODES.length)];
  } else {
    return MANAGER_CODES[Math.floor(Math.random() * MANAGER_CODES.length)];
  }
}

async function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'ANIMALS-Testing-Suite/1.0'
      }
    };

    if (data) {
      const postData = JSON.stringify(data);
      options.headers['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        try {
          const parsedData = responseData ? JSON.parse(responseData) : {};
          resolve({ statusCode: res.statusCode, data: parsedData });
        } catch (e) {
          resolve({ statusCode: res.statusCode, data: responseData });
        }
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runSingleTest(testNumber, referralCode, isSpecialCase = false) {
  testCounter++;
  const user = generateRandomUser();
  
  console.log(`\n🧪 Test ${testNumber}/${TOTAL_TESTS}: Testing ${referralCode}`);
  
  try {
    // Step 1: Simulate ticket purchase with referral code
    const purchaseData = {
      eventId: EVENT_ID,
      quantity: 1,
      ...user,
      repCode: referralCode
    };

    const purchaseResponse = await makeRequest('POST', '/api/tickets', purchaseData);
    
    if (purchaseResponse.statusCode !== 200 && purchaseResponse.statusCode !== 201) {
      throw new Error(`Purchase failed: ${purchaseResponse.statusCode} - ${JSON.stringify(purchaseResponse.data)}`);
    }

    // Debug: Log actual response to understand structure
    console.log(`   📄 Response structure:`, JSON.stringify(purchaseResponse.data).substring(0, 200) + '...');
    
    const ticketId = purchaseResponse.data.id;
    if (!ticketId) {
      throw new Error(`No ticket ID received from purchase. Response: ${JSON.stringify(purchaseResponse.data).substring(0, 100)}`);
    }

    // Step 2: Verify ticket was created with correct referral code
    const ticketResponse = await makeRequest('GET', `/api/tickets/${ticketId}`);
    
    if (ticketResponse.statusCode !== 200) {
      throw new Error(`Ticket verification failed: ${ticketResponse.statusCode}`);
    }

    const ticket = ticketResponse.data;
    const storedRepCode = ticket.repCode;

    // Step 3: Validate referral tracking
    let trackingSuccess = false;
    let backupSessionCreated = false;
    let trackingError = null;

    if (storedRepCode === referralCode) {
      trackingSuccess = true;
      console.log(`✅ Direct tracking successful: ${referralCode} → ${storedRepCode}`);
    } else {
      // Check backup sessions
      try {
        const backupResponse = await makeRequest('GET', `/api/backup-sessions?ticketId=${ticketId}`);
        if (backupResponse.statusCode === 200 && backupResponse.data.sessions) {
          const relevantSession = backupResponse.data.sessions.find(s => 
            s.ticketId === ticketId && s.originalCode === referralCode
          );
          if (relevantSession) {
            backupSessionCreated = true;
            console.log(`✅ Backup session tracking: ${referralCode} (Session ID: ${relevantSession.id})`);
            trackingSuccess = true;
          }
        }
      } catch (backupError) {
        trackingError = `Backup check failed: ${backupError.message}`;
      }
    }

    // Step 4: Record results
    const testResult = {
      testNumber,
      referralCode,
      ticketId,
      user: user.buyerName,
      directTracking: storedRepCode === referralCode,
      backupTracking: backupSessionCreated,
      overallSuccess: trackingSuccess,
      storedCode: storedRepCode,
      error: trackingError,
      timestamp: new Date().toISOString()
    };

    trackingResults.push(testResult);

    if (trackingSuccess) {
      successCount++;
      console.log(`✅ Test ${testNumber} PASSED - ${referralCode} tracked successfully`);
    } else {
      failureCount++;
      console.log(`❌ Test ${testNumber} FAILED - ${referralCode} tracking failed`);
      console.log(`   Expected: ${referralCode}, Got: ${storedRepCode || 'null'}`);
    }

    return testResult;

  } catch (error) {
    failureCount++;
    const errorResult = {
      testNumber,
      referralCode,
      error: error.message,
      overallSuccess: false,
      timestamp: new Date().toISOString()
    };
    
    trackingResults.push(errorResult);
    console.log(`❌ Test ${testNumber} ERROR: ${error.message}`);
    return errorResult;
  }
}

async function runTestBatch(batchNumber, tests) {
  console.log(`\n🚀 Starting Batch ${batchNumber} (${tests.length} tests)`);
  
  const batchPromises = tests.map(test => 
    runSingleTest(test.testNumber, test.referralCode, test.isSpecial)
  );
  
  const batchResults = await Promise.all(batchPromises);
  
  console.log(`\n📊 Batch ${batchNumber} Summary:`);
  const batchSuccess = batchResults.filter(r => r.overallSuccess).length;
  const batchFailures = batchResults.filter(r => !r.overallSuccess).length;
  console.log(`   ✅ Success: ${batchSuccess}/${tests.length}`);
  console.log(`   ❌ Failures: ${batchFailures}/${tests.length}`);
  
  return batchResults;
}

function generateTestPlan() {
  const tests = [];
  
  // Regular tests (32 tests)
  for (let i = 1; i <= 32; i++) {
    tests.push({
      testNumber: i,
      referralCode: generateRandomCode(),
      isSpecial: false
    });
  }
  
  // Special edge case tests (8 tests)
  const specialCases = [
    { code: 'REP_0001', description: 'Known rep code' },
    { code: 'MANAGER_0001', description: 'Known manager code' },
    { code: 'REP_9999', description: 'Non-existent rep code' },
    { code: 'MANAGER_9999', description: 'Non-existent manager code' },
    { code: 'INVALID_CODE', description: 'Invalid format code' },
    { code: '', description: 'Empty code' },
    { code: 'rep_lowercase', description: 'Lowercase code' },
    { code: 'REP_SPECIAL!@#', description: 'Special characters code' }
  ];
  
  specialCases.forEach((special, index) => {
    tests.push({
      testNumber: 33 + index,
      referralCode: special.code,
      isSpecial: true,
      description: special.description
    });
  });
  
  return tests;
}

async function generateFinalReport() {
  console.log('\n' + '='.repeat(80));
  console.log('📊 COMPREHENSIVE REFERRAL SYSTEM TEST RESULTS');
  console.log('='.repeat(80));
  
  const successRate = ((successCount / TOTAL_TESTS) * 100).toFixed(2);
  const failureRate = ((failureCount / TOTAL_TESTS) * 100).toFixed(2);
  
  console.log(`\n🎯 OVERALL STATISTICS:`);
  console.log(`   Total Tests Run: ${TOTAL_TESTS}`);
  console.log(`   ✅ Successful: ${successCount} (${successRate}%)`);
  console.log(`   ❌ Failed: ${failureCount} (${failureRate}%)`);
  console.log(`   🎯 Target: 100% reliability`);
  
  if (successRate >= 99) {
    console.log(`\n🏆 EXCELLENT: ${successRate}% success rate achieved!`);
  } else if (successRate >= 95) {
    console.log(`\n⚠️ GOOD: ${successRate}% success rate (needs minor improvements)`);
  } else {
    console.log(`\n🚨 NEEDS ATTENTION: ${successRate}% success rate (critical improvements needed)`);
  }
  
  // Code-specific breakdown
  const codeBreakdown = {};
  trackingResults.forEach(result => {
    const code = result.referralCode;
    if (!codeBreakdown[code]) {
      codeBreakdown[code] = { success: 0, total: 0 };
    }
    codeBreakdown[code].total++;
    if (result.overallSuccess) {
      codeBreakdown[code].success++;
    }
  });
  
  console.log(`\n📈 CODE-SPECIFIC BREAKDOWN:`);
  Object.entries(codeBreakdown).forEach(([code, stats]) => {
    const rate = ((stats.success / stats.total) * 100).toFixed(1);
    console.log(`   ${code}: ${stats.success}/${stats.total} (${rate}%)`);
  });
  
  // Tracking method breakdown
  const directTracking = trackingResults.filter(r => r.directTracking && r.overallSuccess).length;
  const backupTracking = trackingResults.filter(r => r.backupTracking && r.overallSuccess).length;
  
  console.log(`\n🔍 TRACKING METHOD BREAKDOWN:`);
  console.log(`   Direct Tracking: ${directTracking} (${((directTracking/successCount)*100).toFixed(1)}% of successful)`);
  console.log(`   Backup Tracking: ${backupTracking} (${((backupTracking/successCount)*100).toFixed(1)}% of successful)`);
  
  // Failed tests details
  const failures = trackingResults.filter(r => !r.overallSuccess);
  if (failures.length > 0) {
    console.log(`\n🚨 FAILED TESTS ANALYSIS:`);
    failures.forEach(failure => {
      console.log(`   Test ${failure.testNumber}: ${failure.referralCode} - ${failure.error || 'Tracking failed'}`);
    });
  }
  
  console.log('\n' + '='.repeat(80));
  
  // Save detailed results to file
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `referral-test-results-${timestamp}.json`;
  
  const detailedReport = {
    testSummary: {
      totalTests: TOTAL_TESTS,
      successCount,
      failureCount,
      successRate: parseFloat(successRate),
      timestamp: new Date().toISOString()
    },
    codeBreakdown,
    trackingMethodStats: {
      directTracking,
      backupTracking
    },
    detailedResults: trackingResults
  };
  
  fs.writeFileSync(filename, JSON.stringify(detailedReport, null, 2));
  console.log(`\n📁 Detailed results saved to: ${filename}`);
}

async function main() {
  console.log('🚀 ANIMALS GROUP - Starting Comprehensive Referral Testing');
  console.log(`📋 Planning ${TOTAL_TESTS} tests across rep and manager codes...`);
  
  const testPlan = generateTestPlan();
  
  // Split tests into batches
  const batches = [];
  for (let i = 0; i < testPlan.length; i += BATCH_SIZE) {
    batches.push(testPlan.slice(i, i + BATCH_SIZE));
  }
  
  console.log(`🗂️ Tests organized into ${batches.length} batches of ${BATCH_SIZE} tests each`);
  
  // Run batches sequentially with delays
  for (let i = 0; i < batches.length; i++) {
    await runTestBatch(i + 1, batches[i]);
    
    if (i < batches.length - 1) {
      console.log(`⏳ Waiting ${DELAY_BETWEEN_BATCHES/1000}s before next batch...`);
      await new Promise(resolve => setTimeout(resolve, DELAY_BETWEEN_BATCHES));
    }
  }
  
  await generateFinalReport();
}

// Error handling
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Run the comprehensive test suite
main().catch(console.error);