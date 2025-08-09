#!/usr/bin/env node

/**
 * COMPREHENSIVE LOAD & STRESS TESTING
 * Simulates realistic high-traffic scenarios
 */

const http = require('http');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

class LoadStressTester {
  constructor() {
    this.baseUrl = 'http://localhost:5000';
    this.results = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      responseTimes: [],
      errors: [],
      statusCodes: {},
      startTime: null,
      endTime: null
    };
  }

  async runLoadTest() {
    console.log('\n⚡ COMPREHENSIVE LOAD & STRESS TESTING');
    console.log('='.repeat(50));
    
    // Phase 1: Baseline Performance
    await this.testBaseline();
    
    // Phase 2: Gradual Load Increase  
    await this.testGradualLoad();
    
    // Phase 3: Spike Testing
    await this.testTrafficSpike();
    
    // Phase 4: Rate Limiting Validation
    await this.testRateLimiting();
    
    this.generateLoadTestReport();
  }

  async testBaseline() {
    console.log('\n📊 Phase 1: Baseline Performance Test');
    console.log('   Testing with 5 concurrent users for 15 seconds...');
    
    await this.runConcurrentTest(5, 15);
    
    const avgResponseTime = this.calculateAverageResponseTime();
    console.log(`   ✅ Baseline: ${avgResponseTime.toFixed(2)}ms average response time`);
  }

  async testGradualLoad() {
    console.log('\n📈 Phase 2: Gradual Load Increase');
    
    const loadLevels = [10, 25, 50];
    
    for (const users of loadLevels) {
      console.log(`   Testing with ${users} concurrent users...`);
      
      this.resetResults();
      await this.runConcurrentTest(users, 10);
      
      const avgResponseTime = this.calculateAverageResponseTime();
      const errorRate = (this.results.failedRequests / this.results.totalRequests * 100).toFixed(1);
      
      console.log(`   📊 ${users} users: ${avgResponseTime.toFixed(2)}ms avg, ${errorRate}% errors`);
      
      // Check for performance degradation
      if (avgResponseTime > 1000) {
        console.log(`   ⚠️  Warning: High response times at ${users} users`);
      }
      if (parseFloat(errorRate) > 5) {
        console.log(`   ❌ High error rate at ${users} users`);
      }
    }
  }

  async testTrafficSpike() {
    console.log('\n🚀 Phase 3: Traffic Spike Testing');
    console.log('   Sudden spike: 100 concurrent users for 5 seconds...');
    
    this.resetResults();
    await this.runConcurrentTest(100, 5);
    
    const avgResponseTime = this.calculateAverageResponseTime();
    const errorRate = (this.results.failedRequests / this.results.totalRequests * 100).toFixed(1);
    
    console.log(`   📊 Spike Results: ${avgResponseTime.toFixed(2)}ms avg, ${errorRate}% errors`);
    
    if (parseFloat(errorRate) < 10) {
      console.log(`   ✅ System handled traffic spike well`);
    } else {
      console.log(`   ❌ System struggled with traffic spike`);
    }
  }

  async testRateLimiting() {
    console.log('\n🛡️  Phase 4: Rate Limiting Validation');
    
    // Test public endpoint rate limiting
    console.log('   Testing public endpoint rate limits...');
    let rateLimitHit = false;
    
    for (let i = 0; i < 110; i++) { // Exceed 100 req/15min limit
      try {
        const response = await this.makeRequest('GET', '/api/events');
        if (response.statusCode === 429) {
          rateLimitHit = true;
          console.log(`   ✅ Rate limiting triggered at request ${i + 1}`);
          break;
        }
      } catch (error) {
        // Continue testing
      }
      
      // Small delay to avoid overwhelming
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    
    if (!rateLimitHit) {
      console.log('   ⚠️  Rate limiting may not be working properly');
    }
  }

  async runConcurrentTest(concurrentUsers, durationSeconds) {
    this.results.startTime = Date.now();
    
    const promises = [];
    for (let i = 0; i < concurrentUsers; i++) {
      promises.push(this.simulateUser(i, durationSeconds));
    }
    
    await Promise.all(promises);
    this.results.endTime = Date.now();
  }

  async simulateUser(userId, durationSeconds) {
    const endTime = Date.now() + (durationSeconds * 1000);
    
    const endpoints = [
      '/api/events',
      '/api/health',
      '/'
    ];
    
    while (Date.now() < endTime) {
      const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
      
      try {
        const startTime = Date.now();
        const response = await this.makeRequest('GET', endpoint);
        const responseTime = Date.now() - startTime;
        
        this.results.totalRequests++;
        this.results.responseTimes.push(responseTime);
        
        // Track status codes
        const statusCode = response.statusCode;
        this.results.statusCodes[statusCode] = (this.results.statusCodes[statusCode] || 0) + 1;
        
        if (statusCode >= 200 && statusCode < 400) {
          this.results.successfulRequests++;
        } else {
          this.results.failedRequests++;
          this.results.errors.push(`User ${userId}: ${statusCode} on ${endpoint}`);
        }
        
      } catch (error) {
        this.results.totalRequests++;
        this.results.failedRequests++;
        this.results.errors.push(`User ${userId}: ${error.message}`);
      }
      
      // Random delay between requests (50-200ms)
      await new Promise(resolve => setTimeout(resolve, Math.random() * 150 + 50));
    }
  }

  async makeRequest(method, path, data = null) {
    return new Promise((resolve, reject) => {
      const options = {
        hostname: 'localhost',
        port: 5000,
        path: path,
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'LoadTester/1.0'
        },
        timeout: 5000 // 5 second timeout
      };

      const req = http.request(options, (res) => {
        let responseData = '';
        
        res.on('data', (chunk) => {
          responseData += chunk;
        });
        
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            data: responseData
          });
        });
      });

      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });

      if (data) {
        req.write(JSON.stringify(data));
      }

      req.end();
    });
  }

  calculateAverageResponseTime() {
    if (this.results.responseTimes.length === 0) return 0;
    return this.results.responseTimes.reduce((a, b) => a + b, 0) / this.results.responseTimes.length;
  }

  resetResults() {
    this.results = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      responseTimes: [],
      errors: [],
      statusCodes: {},
      startTime: null,
      endTime: null
    };
  }

  generateLoadTestReport() {
    console.log('\n📋 COMPREHENSIVE LOAD TEST REPORT');
    console.log('='.repeat(50));
    
    const avgResponseTime = this.calculateAverageResponseTime();
    const maxResponseTime = Math.max(...this.results.responseTimes);
    const minResponseTime = Math.min(...this.results.responseTimes);
    const errorRate = (this.results.failedRequests / this.results.totalRequests * 100).toFixed(1);
    
    console.log(`\n📊 PERFORMANCE METRICS:`);
    console.log(`   Total Requests: ${this.results.totalRequests}`);
    console.log(`   Successful: ${this.results.successfulRequests}`);
    console.log(`   Failed: ${this.results.failedRequests}`);
    console.log(`   Error Rate: ${errorRate}%`);
    
    console.log(`\n⏱️  RESPONSE TIMES:`);
    console.log(`   Average: ${avgResponseTime.toFixed(2)}ms`);
    console.log(`   Max: ${maxResponseTime.toFixed(2)}ms`);
    console.log(`   Min: ${minResponseTime.toFixed(2)}ms`);
    
    console.log(`\n📈 STATUS CODE DISTRIBUTION:`);
    Object.entries(this.results.statusCodes)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([code, count]) => {
        const percentage = (count / this.results.totalRequests * 100).toFixed(1);
        console.log(`   ${code}: ${count} (${percentage}%)`);
      });
    
    if (this.results.errors.length > 0) {
      console.log(`\n❌ ERRORS (showing first 5):`);
      this.results.errors.slice(0, 5).forEach(error => {
        console.log(`   - ${error}`);
      });
    }
    
    console.log(`\n🏆 LOAD TEST VERDICT:`);
    if (avgResponseTime < 350 && parseFloat(errorRate) < 5) {
      console.log(`   ✅ LOAD TEST PASSED - System performs well under load`);
    } else if (avgResponseTime < 1000 && parseFloat(errorRate) < 10) {
      console.log(`   ⚠️  LOAD TEST MARGINAL - Some performance concerns`);
    } else {
      console.log(`   ❌ LOAD TEST FAILED - System struggles under load`);
    }
  }
}

// Run the load test
const loadTester = new LoadStressTester();
loadTester.runLoadTest().catch(console.error);