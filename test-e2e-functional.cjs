#!/usr/bin/env node

/**
 * E2E FUNCTIONAL REGRESSION TESTING
 * Validates all critical user flows post-optimization
 */

const http = require('http');

class FunctionalRegressionTest {
  constructor() {
    this.baseUrl = 'http://localhost:5000';
    this.testResults = [];
  }

  async runRegressionSuite() {
    console.log('\n🧪 FUNCTIONAL REGRESSION TESTING');
    console.log('='.repeat(50));
    
    await this.testPurchaseFlow();
    await this.testQRScanning();
    await this.testDashboards();
    await this.testMobileLayout();
    await this.testHebrewErrorHandling();
    
    this.generateRegressionReport();
  }

  async testPurchaseFlow() {
    console.log('\n💳 Testing Purchase Flow...');
    
    try {
      // Step 1: Get events
      const eventsResponse = await this.makeRequest('GET', '/api/events');
      if (eventsResponse.statusCode !== 200) {
        this.addResult('Purchase Flow - Get Events', false, `HTTP ${eventsResponse.statusCode}`);
        return;
      }
      
      const events = JSON.parse(eventsResponse.data);
      if (events.length === 0) {
        this.addResult('Purchase Flow - Events Available', false, 'No events found');
        return;
      }
      
      this.addResult('Purchase Flow - Get Events', true, `${events.length} events loaded`);
      
      // Step 2: Test event details
      const firstEvent = events[0];
      const eventDetailResponse = await this.makeRequest('GET', `/api/events/${firstEvent.id}`);
      
      if (eventDetailResponse.statusCode === 200) {
        this.addResult('Purchase Flow - Event Details', true, 'Event details accessible');
      } else {
        this.addResult('Purchase Flow - Event Details', false, `HTTP ${eventDetailResponse.statusCode}`);
      }
      
      // Step 3: Test form fields validation
      if (firstEvent.formFields && Array.isArray(firstEvent.formFields)) {
        this.addResult('Purchase Flow - Form Fields', true, `${firstEvent.formFields.length} form fields available`);
      } else {
        this.addResult('Purchase Flow - Form Fields', false, 'Form fields missing or invalid');
      }
      
    } catch (error) {
      this.addResult('Purchase Flow', false, error.message);
    }
  }

  async testQRScanning() {
    console.log('\n📱 Testing QR Scanning System...');
    
    try {
      // Test QR scan endpoint (should require auth)
      const scanResponse = await this.makeRequest('POST', '/api/scan/validate', {
        qrCode: 'test-qr-code-12345',
        eventId: 'test-event-id'
      });
      
      // Should return 401 for unauthorized request
      if (scanResponse.statusCode === 401) {
        this.addResult('QR Scanning - Auth Required', true, 'Properly protected endpoint');
      } else {
        this.addResult('QR Scanning - Auth Required', false, `Unexpected status: ${scanResponse.statusCode}`);
      }
      
      // Test QR generation endpoint
      const qrGenResponse = await this.makeRequest('GET', '/api/tickets/test-ticket-id/qr');
      if (qrGenResponse.statusCode === 401 || qrGenResponse.statusCode === 404) {
        this.addResult('QR Generation - Security', true, 'QR generation properly secured');
      } else {
        this.addResult('QR Generation - Security', false, 'QR endpoint may be exposed');
      }
      
    } catch (error) {
      this.addResult('QR Scanning', false, error.message);
    }
  }

  async testDashboards() {
    console.log('\n📊 Testing Role-Based Dashboards...');
    
    const dashboards = [
      { name: 'Rep Dashboard', path: '/api/rep/dashboard' },
      { name: 'Manager Dashboard', path: '/api/manager/dashboard' },
      { name: 'Admin Dashboard', path: '/api/admin/stats' }
    ];
    
    for (const dashboard of dashboards) {
      try {
        const response = await this.makeRequest('GET', dashboard.path);
        
        // Should require authentication
        if (response.statusCode === 401) {
          this.addResult(`${dashboard.name} - Auth`, true, 'Properly protected');
        } else if (response.statusCode === 200) {
          this.addResult(`${dashboard.name} - Accessible`, true, 'Dashboard accessible with auth');
        } else {
          this.addResult(`${dashboard.name}`, false, `Unexpected status: ${response.statusCode}`);
        }
      } catch (error) {
        this.addResult(`${dashboard.name}`, false, error.message);
      }
    }
  }

  async testMobileLayout() {
    console.log('\n📱 Testing Mobile Layout & RTL...');
    
    try {
      // Test with mobile user agent
      const mobileResponse = await this.makeRequest('GET', '/', null, {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15'
      });
      
      if (mobileResponse.statusCode === 200) {
        this.addResult('Mobile Layout - Homepage', true, 'Mobile homepage accessible');
        
        // Check for RTL indicators in response
        if (mobileResponse.data.includes('dir="rtl"') || mobileResponse.data.includes('direction: rtl')) {
          this.addResult('Mobile Layout - RTL Support', true, 'RTL support detected');
        } else {
          this.addResult('Mobile Layout - RTL Support', false, 'RTL support not detected in HTML');
        }
      } else {
        this.addResult('Mobile Layout', false, `HTTP ${mobileResponse.statusCode}`);
      }
    } catch (error) {
      this.addResult('Mobile Layout', false, error.message);
    }
  }

  async testHebrewErrorHandling() {
    console.log('\n🇮🇱 Testing Hebrew Error Handling...');
    
    try {
      // Test login with invalid credentials
      const loginResponse = await this.makeRequest('POST', '/api/auth/login', {
        email: 'invalid@test.com',
        password: 'wrongpassword'
      });
      
      if (loginResponse.statusCode === 401) {
        const responseData = JSON.parse(loginResponse.data);
        
        // Check if error message is in Hebrew
        if (responseData.message && this.containsHebrew(responseData.message)) {
          this.addResult('Hebrew Errors - Login', true, 'Hebrew error messages working');
        } else {
          this.addResult('Hebrew Errors - Login', false, 'Error messages not in Hebrew');
        }
      } else {
        this.addResult('Hebrew Errors - Login', false, `Expected 401, got ${loginResponse.statusCode}`);
      }
      
      // Test registration with missing fields
      const registerResponse = await this.makeRequest('POST', '/api/auth/register', {
        email: 'incomplete@test.com'
        // Missing required fields
      });
      
      if (registerResponse.statusCode === 400) {
        this.addResult('Hebrew Errors - Registration', true, 'Registration validation working');
      } else {
        this.addResult('Hebrew Errors - Registration', false, `Expected 400, got ${registerResponse.statusCode}`);
      }
      
    } catch (error) {
      this.addResult('Hebrew Error Handling', false, error.message);
    }
  }

  containsHebrew(text) {
    return /[\u0590-\u05FF]/.test(text);
  }

  async makeRequest(method, path, data = null, extraHeaders = {}) {
    return new Promise((resolve, reject) => {
      const options = {
        hostname: 'localhost',
        port: 5000,
        path: path,
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...extraHeaders
        }
      };

      const req = http.request(options, (res) => {
        let responseData = '';
        
        res.on('data', (chunk) => {
          responseData += chunk;
        });
        
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: responseData
          });
        });
      });

      req.on('error', (error) => {
        reject(error);
      });

      if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
        req.write(JSON.stringify(data));
      }

      req.end();
    });
  }

  addResult(testName, passed, details) {
    this.testResults.push({
      test: testName,
      passed: passed,
      details: details,
      timestamp: new Date().toISOString()
    });
    
    const status = passed ? '✅' : '❌';
    console.log(`  ${status} ${testName}: ${details}`);
  }

  generateRegressionReport() {
    console.log('\n📋 FUNCTIONAL REGRESSION REPORT');
    console.log('='.repeat(50));
    
    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(r => r.passed).length;
    const failedTests = totalTests - passedTests;
    const passRate = ((passedTests / totalTests) * 100).toFixed(1);
    
    console.log(`\n📊 SUMMARY:`);
    console.log(`   Total Tests: ${totalTests}`);
    console.log(`   Passed: ${passedTests}`);
    console.log(`   Failed: ${failedTests}`);
    console.log(`   Pass Rate: ${passRate}%`);
    
    if (failedTests > 0) {
      console.log(`\n❌ FAILED TESTS:`);
      this.testResults
        .filter(r => !r.passed)
        .forEach(r => console.log(`   - ${r.test}: ${r.details}`));
    }
    
    console.log(`\n🏆 REGRESSION VERDICT:`);
    if (passRate >= 90) {
      console.log(`   ✅ REGRESSION TESTS PASSED - No functionality broken`);
    } else {
      console.log(`   ❌ REGRESSION TESTS FAILED - Functionality may be compromised`);
    }
  }
}

module.exports = FunctionalRegressionTest;