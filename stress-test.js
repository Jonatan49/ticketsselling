// High-Volume Stress Test: 350 Concurrent Users
import http from 'http';
import { performance } from 'perf_hooks';

const BASE_URL = 'http://localhost:5000';
const CONCURRENT_USERS = 350;
const TEST_SCENARIOS = [
  { path: '/api/events', method: 'GET', weight: 0.4 },
  { path: '/api/tickets', method: 'POST', weight: 0.2, body: JSON.stringify({
    buyerName: 'Test User', buyerEmail: 'test@test.com', eventId: '1', quantity: 1
  })},
  { path: '/api/scan/test-ticket-id', method: 'POST', weight: 0.15 },
  { path: '/api/health', method: 'GET', weight: 0.15 },
  { path: '/api/auth/validate', method: 'GET', weight: 0.1 }
];

function makeRequest(scenario) {
  return new Promise((resolve) => {
    const startTime = performance.now();
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: scenario.path,
      method: scenario.method,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'StressTest/1.0'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const endTime = performance.now();
        resolve({
          status: res.statusCode,
          responseTime: endTime - startTime,
          path: scenario.path,
          success: res.statusCode < 500
        });
      });
    });

    req.on('error', (err) => {
      const endTime = performance.now();
      resolve({
        status: 0,
        responseTime: endTime - startTime,
        path: scenario.path,
        success: false,
        error: err.message
      });
    });

    if (scenario.body) {
      req.write(scenario.body);
    }
    req.end();
  });
}

function selectScenario() {
  const random = Math.random();
  let cumulative = 0;
  
  for (const scenario of TEST_SCENARIOS) {
    cumulative += scenario.weight;
    if (random <= cumulative) {
      return scenario;
    }
  }
  return TEST_SCENARIOS[0];
}

async function runStressTest() {
  console.log(`🚀 Starting stress test with ${CONCURRENT_USERS} concurrent users...`);
  console.log('📊 Test scenarios distribution:');
  TEST_SCENARIOS.forEach(s => console.log(`  - ${s.method} ${s.path}: ${(s.weight * 100)}%`));
  
  const startTime = performance.now();
  const promises = [];
  
  // Launch concurrent requests
  for (let i = 0; i < CONCURRENT_USERS; i++) {
    const scenario = selectScenario();
    promises.push(makeRequest(scenario));
  }
  
  const results = await Promise.all(promises);
  const endTime = performance.now();
  
  // Analyze results
  const totalTime = endTime - startTime;
  const successfulRequests = results.filter(r => r.success).length;
  const failedRequests = results.length - successfulRequests;
  const avgResponseTime = results.reduce((sum, r) => sum + r.responseTime, 0) / results.length;
  const maxResponseTime = Math.max(...results.map(r => r.responseTime));
  const minResponseTime = Math.min(...results.map(r => r.responseTime));
  
  // Status code distribution
  const statusCodes = {};
  results.forEach(r => {
    statusCodes[r.status] = (statusCodes[r.status] || 0) + 1;
  });
  
  console.log('\n📈 STRESS TEST RESULTS:');
  console.log(`⏱️  Total test duration: ${totalTime.toFixed(2)}ms`);
  console.log(`✅ Successful requests: ${successfulRequests}/${CONCURRENT_USERS} (${((successfulRequests/CONCURRENT_USERS)*100).toFixed(1)}%)`);
  console.log(`❌ Failed requests: ${failedRequests}`);
  console.log(`📊 Average response time: ${avgResponseTime.toFixed(2)}ms`);
  console.log(`⚡ Min response time: ${minResponseTime.toFixed(2)}ms`);
  console.log(`🐌 Max response time: ${maxResponseTime.toFixed(2)}ms`);
  
  console.log('\n📋 Status Code Distribution:');
  Object.entries(statusCodes).forEach(([code, count]) => {
    console.log(`  HTTP ${code}: ${count} requests`);
  });
  
  // Success criteria validation
  const systemStable = failedRequests < (CONCURRENT_USERS * 0.05); // Less than 5% failures
  const avgResponseOk = avgResponseTime < 450; // Under 450ms average
  const hasRateLimiting = statusCodes['429'] > 0; // Rate limiting working
  
  console.log('\n🎯 SUCCESS CRITERIA EVALUATION:');
  console.log(`🏗️  System stability: ${systemStable ? '✅ PASS' : '❌ FAIL'} (${((successfulRequests/CONCURRENT_USERS)*100).toFixed(1)}% success rate)`);
  console.log(`⚡ Response time: ${avgResponseOk ? '✅ PASS' : '❌ FAIL'} (${avgResponseTime.toFixed(2)}ms avg, target <450ms)`);
  console.log(`🚦 Rate limiting: ${hasRateLimiting ? '✅ ACTIVE' : '⚠️  NOT TRIGGERED'} (${statusCodes['429'] || 0} rate-limited requests)`);
  
  const overallSuccess = systemStable && avgResponseOk;
  console.log(`\n🏆 OVERALL RESULT: ${overallSuccess ? '✅ STRESS TEST PASSED' : '❌ STRESS TEST FAILED'}`);
  
  return overallSuccess;
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runStressTest().then(success => {
    process.exit(success ? 0 : 1);
  }).catch(err => {
    console.error('❌ Stress test error:', err);
    process.exit(1);
  });
}

export { runStressTest };