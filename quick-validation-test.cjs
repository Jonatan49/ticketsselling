#!/usr/bin/env node

/**
 * QUICK VALIDATION TEST - 50 concurrent users
 * Validates the fixes without overwhelming the system
 */

const http = require('http');

class QuickValidationTester {
  constructor() {
    this.baseUrl = 'http://localhost:5000';
    this.results = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      rateLimitErrors: 0,
      responseTimes: [],
      statusCodes: {}
    };
  }

  async runValidationTest() {
    console.log('\n🔧 QUICK VALIDATION TEST - 50 CONCURRENT USERS');
    console.log('='.repeat(50));
    
    console.log('\n1. Testing Login Validation Fix...');
    await this.testLoginValidation();
    
    console.log('\n2. Testing Rate Limiting Fix...');
    await this.testRateLimiting();
    
    this.generateQuickReport();
  }

  async testLoginValidation() {
    const testCases = [
      { name: 'Empty body', data: {}, expectedStatus: 400 },
      { name: 'Missing password', data: { email: 'test@example.com' }, expectedStatus: 400 },
      { name: 'Invalid email', data: { email: 'invalid', password: 'password123' }, expectedStatus: 400 },
      { name: 'Short password', data: { email: 'test@example.com', password: '12345' }, expectedStatus: 400 },
    ];
    
    for (const testCase of testCases) {
      try {
        const response = await this.makeRequest('POST', '/api/auth/login', testCase.data);
        
        if (response.statusCode === testCase.expectedStatus) {
          console.log(`   ✅ ${testCase.name}: PASS (${response.statusCode})`);
        } else if (response.statusCode === 429) {
          console.log(`   ⚠️  ${testCase.name}: Rate limited (${response.statusCode}) - validation blocked`);
        } else {
          console.log(`   ❌ ${testCase.name}: FAIL (expected ${testCase.expectedStatus}, got ${response.statusCode})`);
        }
      } catch (error) {
        console.log(`   ❌ ${testCase.name}: ERROR - ${error.message}`);
      }
    }
  }

  async testRateLimiting() {
    console.log('   Testing with 50 concurrent requests for 10 seconds...');
    
    const promises = [];
    const startTime = Date.now();
    
    for (let i = 0; i < 50; i++) {
      promises.push(this.simulateUser(i, 10));
    }
    
    await Promise.all(promises);
    
    const avgTime = this.calculateAverageResponseTime();
    const errorRate = this.results.totalRequests > 0 ? 
      (this.results.failedRequests / this.results.totalRequests * 100).toFixed(1) : 0;
    
    console.log(`   📊 Results: ${this.results.totalRequests} requests, ${avgTime.toFixed(2)}ms avg, ${errorRate}% error rate`);
    
    if (parseFloat(errorRate) < 20) {
      console.log(`   ✅ RATE LIMITING IMPROVED - Error rate acceptable for testing`);
    } else {
      console.log(`   ❌ RATE LIMITING STILL ISSUES - High error rate: ${errorRate}%`);
    }
  }

  async simulateUser(userId, durationSeconds) {
    const endTime = Date.now() + (durationSeconds * 1000);
    
    const endpoints = [
      '/api/events',
      '/api/health'
    ];
    
    while (Date.now() < endTime) {
      const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
      
      try {
        const startTime = Date.now();
        const response = await this.makeRequest('GET', endpoint);
        const responseTime = Date.now() - startTime;
        
        this.recordResult(response, responseTime);
        
      } catch (error) {
        this.recordError(error.message);
      }
      
      // Reduced delay for faster testing
      await new Promise(resolve => setTimeout(resolve, Math.random() * 100 + 50));
    }
  }

  recordResult(response, responseTime) {
    this.results.totalRequests++;
    if (responseTime > 0) {
      this.results.responseTimes.push(responseTime);
    }
    
    const statusCode = response.statusCode;
    this.results.statusCodes[statusCode] = (this.results.statusCodes[statusCode] || 0) + 1;
    
    if (statusCode >= 200 && statusCode < 400) {
      this.results.successfulRequests++;
    } else {
      this.results.failedRequests++;
      
      if (statusCode === 429) {
        this.results.rateLimitErrors++;
      }
    }
  }

  recordError(errorMessage) {
    this.results.totalRequests++;
    this.results.failedRequests++;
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
          'User-Agent': 'QuickValidationTester/1.0'
        },
        timeout: 5000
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
    const times = this.results.responseTimes;
    if (times.length === 0) return 0;
    return times.reduce((a, b) => a + b, 0) / times.length;
  }

  generateQuickReport() {
    console.log('\n📋 QUICK VALIDATION REPORT');
    console.log('='.repeat(50));
    
    const avgResponseTime = this.calculateAverageResponseTime();
    const errorRate = this.results.totalRequests > 0 ? 
      (this.results.failedRequests / this.results.totalRequests * 100).toFixed(1) : 0;
    const successRate = this.results.totalRequests > 0 ? 
      (this.results.successfulRequests / this.results.totalRequests * 100).toFixed(1) : 0;
    
    console.log(`📊 PERFORMANCE:`);
    console.log(`   Total Requests: ${this.results.totalRequests}`);
    console.log(`   Success Rate: ${successRate}%`);
    console.log(`   Error Rate: ${errorRate}%`);
    console.log(`   Rate Limit Errors: ${this.results.rateLimitErrors}`);
    console.log(`   Average Response Time: ${avgResponseTime.toFixed(2)}ms`);
    
    console.log(`\n📈 STATUS CODES:`);
    Object.entries(this.results.statusCodes)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([code, count]) => {
        const percentage = (count / this.results.totalRequests * 100).toFixed(1);
        console.log(`   ${code}: ${count} (${percentage}%)`);
      });
    
    // Final assessment
    const rateLimitFixed = this.results.rateLimitErrors < (this.results.totalRequests * 0.1);
    const performanceGood = avgResponseTime < 500;
    
    console.log(`\n🎯 ASSESSMENT:`);
    console.log(`   Rate Limiting Fixed: ${rateLimitFixed ? '✅ YES' : '❌ NO'} (${this.results.rateLimitErrors} errors)`);
    console.log(`   Performance Acceptable: ${performanceGood ? '✅ YES' : '❌ NO'} (${avgResponseTime.toFixed(2)}ms avg)`);
    
    if (rateLimitFixed && performanceGood) {
      console.log(`\n🚀 QUICK VALIDATION: PASSED - Ready for full load test`);
      return true;
    } else {
      console.log(`\n⚠️  QUICK VALIDATION: ISSUES REMAIN - Need more fixes`);
      return false;
    }
  }
}

// Run the quick validation test
const tester = new QuickValidationTester();
tester.runValidationTest()
  .then(success => process.exit(success ? 0 : 1))
  .catch(error => {
    console.error('Test failed:', error);
    process.exit(1);
  });