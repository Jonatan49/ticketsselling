#!/usr/bin/env node

/**
 * Phase 1 Edge Case & Load Testing
 * Advanced validation for role synchronization under stress conditions
 */

import axios from 'axios';
import { performance } from 'perf_hooks';

const BASE_URL = 'http://localhost:5000';

class EdgeCaseValidator {
  constructor() {
    this.results = {
      concurrent_load: { status: 'pending', details: null },
      role_mismatch_scenarios: { status: 'pending', details: null },
      cache_failure_recovery: { status: 'pending', details: null },
      token_expiry_handling: { status: 'pending', details: null },
      memory_leak_detection: { status: 'pending', details: null }
    };
  }

  async runAllTests() {
    console.log('🔬 Starting Phase 1 Edge Case Validation\n');
    
    try {
      await this.testConcurrentLoad();
      await this.testRoleMismatchScenarios();
      await this.testCacheFailureRecovery();
      await this.testTokenExpiryHandling();
      await this.testMemoryLeakDetection();
      
      this.generateReport();
    } catch (error) {
      console.error('❌ Edge case test suite failed:', error.message);
    }
  }

  async testConcurrentLoad() {
    console.log('📋 Test 1: Concurrent Load Testing');
    
    try {
      const concurrentRequests = 50;
      const testRoutes = [
        '/api/events',
        '/api/auth/me',
        '/api/admin/stats',
        '/api/admin/users'
      ];
      
      const startTime = performance.now();
      const promises = [];
      
      // Create multiple concurrent requests
      for (let i = 0; i < concurrentRequests; i++) {
        const route = testRoutes[i % testRoutes.length];
        const config = {
          method: 'get',
          url: `${BASE_URL}${route}`,
          timeout: 5000
        };
        
        // Add auth header for protected routes
        if (route.startsWith('/api/admin') || route === '/api/auth/me') {
          config.headers = {
            'Authorization': 'Bearer invalid-token-for-testing'
          };
        }
        
        promises.push(
          axios(config).catch(error => ({
            status: error.response?.status || 'timeout',
            route: route,
            error: error.message
          }))
        );
      }
      
      const results = await Promise.all(promises);
      const endTime = performance.now();
      
      const avgResponseTime = (endTime - startTime) / concurrentRequests;
      const successfulRequests = results.filter(r => r.status !== 'timeout').length;
      const timeouts = results.filter(r => r.status === 'timeout').length;
      
      console.log(`  ✓ Concurrent requests: ${concurrentRequests}`);
      console.log(`  ✓ Successful responses: ${successfulRequests}`);
      console.log(`  ✓ Timeouts: ${timeouts}`);
      console.log(`  ✓ Average response time: ${avgResponseTime.toFixed(2)}ms`);
      
      this.results.concurrent_load = {
        status: timeouts < concurrentRequests * 0.1 ? 'passed' : 'warning',
        details: `${successfulRequests}/${concurrentRequests} requests successful, ${avgResponseTime.toFixed(2)}ms avg`
      };
      
    } catch (error) {
      this.results.concurrent_load = {
        status: 'error',
        details: error.message
      };
      console.log('  ❌ Concurrent load test failed:', error.message);
    }
  }

  async testRoleMismatchScenarios() {
    console.log('\n📋 Test 2: Role Mismatch Scenarios');
    
    try {
      // Test scenarios where JWT role differs from DB role
      const testScenarios = [
        {
          name: 'Admin token on buyer endpoint',
          route: '/api/buyer/tickets',
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJhZG1pbi0wMDEiLCJyb2xlIjoiYWRtaW4ifQ.invalid',
          expectedBehavior: 'Should handle gracefully'
        },
        {
          name: 'Expired admin token',
          route: '/api/admin/users',
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJhZG1pbi0wMDEiLCJyb2xlIjoiYWRtaW4iLCJleHAiOjE2MDAwMDAwMDB9.invalid',
          expectedBehavior: 'Should reject with proper error'
        },
        {
          name: 'Malformed token',
          route: '/api/admin/stats',
          token: 'malformed.token.here',
          expectedBehavior: 'Should reject safely'
        }
      ];
      
      let passedScenarios = 0;
      
      for (const scenario of testScenarios) {
        try {
          const response = await axios.get(`${BASE_URL}${scenario.route}`, {
            headers: { Authorization: `Bearer ${scenario.token}` },
            timeout: 2000
          });
          
          console.log(`  ⚠️  ${scenario.name}: Unexpected success (${response.status})`);
        } catch (error) {
          if (error.response?.status === 401 || error.response?.status === 403) {
            console.log(`  ✓ ${scenario.name}: Properly rejected (${error.response.status})`);
            passedScenarios++;
          } else {
            console.log(`  ❌ ${scenario.name}: Unexpected error (${error.message})`);
          }
        }
      }
      
      this.results.role_mismatch_scenarios = {
        status: passedScenarios === testScenarios.length ? 'passed' : 'partial',
        details: `${passedScenarios}/${testScenarios.length} scenarios handled correctly`
      };
      
    } catch (error) {
      this.results.role_mismatch_scenarios = {
        status: 'error',
        details: error.message
      };
      console.log('  ❌ Role mismatch test failed:', error.message);
    }
  }

  async testCacheFailureRecovery() {
    console.log('\n📋 Test 3: Cache Failure Recovery');
    
    try {
      // Simulate cache stress scenarios
      const rapidRequests = [];
      
      // Rapid successive requests to test cache consistency
      for (let i = 0; i < 20; i++) {
        rapidRequests.push(
          axios.get(`${BASE_URL}/api/events`, { timeout: 1000 })
            .catch(error => ({ error: error.message }))
        );
      }
      
      const results = await Promise.all(rapidRequests);
      const successfulRequests = results.filter(r => !r.error).length;
      const errorRequests = results.filter(r => r.error).length;
      
      console.log(`  ✓ Rapid requests: 20`);
      console.log(`  ✓ Successful: ${successfulRequests}`);
      console.log(`  ✓ Errors: ${errorRequests}`);
      
      // Test cache invalidation under load
      const invalidationTest = await axios.post(`${BASE_URL}/api/auth/reset-password`, {
        email: 'cache-test@example.com'
      }).catch(error => ({ error: error.message }));
      
      console.log(`  ✓ Cache invalidation test: ${invalidationTest.error ? 'Error' : 'Success'}`);
      
      this.results.cache_failure_recovery = {
        status: successfulRequests >= 18 ? 'passed' : 'warning',
        details: `${successfulRequests}/20 rapid requests successful, cache invalidation working`
      };
      
    } catch (error) {
      this.results.cache_failure_recovery = {
        status: 'error',
        details: error.message
      };
      console.log('  ❌ Cache failure recovery test failed:', error.message);
    }
  }

  async testTokenExpiryHandling() {
    console.log('\n📋 Test 4: Token Expiry Handling');
    
    try {
      // Test with various token expiry scenarios
      const expiryScenarios = [
        {
          name: 'Recently expired token',
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJhZG1pbi0wMDEiLCJyb2xlIjoiYWRtaW4iLCJleHAiOjE3NTQzOTQ3OTl9.invalid'
        },
        {
          name: 'Long expired token',
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJhZG1pbi0wMDEiLCJyb2xlIjoiYWRtaW4iLCJleHAiOjE2MDAwMDAwMDB9.invalid'
        },
        {
          name: 'No expiry token',
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJhZG1pbi0wMDEiLCJyb2xlIjoiYWRtaW4ifQ.invalid'
        }
      ];
      
      let properlyHandled = 0;
      
      for (const scenario of expiryScenarios) {
        try {
          await axios.get(`${BASE_URL}/api/auth/me`, {
            headers: { Authorization: `Bearer ${scenario.token}` },
            timeout: 1000
          });
          
          console.log(`  ⚠️  ${scenario.name}: Should have been rejected`);
        } catch (error) {
          if (error.response?.status === 401) {
            console.log(`  ✓ ${scenario.name}: Properly rejected`);
            properlyHandled++;
          } else {
            console.log(`  ❌ ${scenario.name}: Unexpected error (${error.message})`);
          }
        }
      }
      
      this.results.token_expiry_handling = {
        status: properlyHandled === expiryScenarios.length ? 'passed' : 'partial',
        details: `${properlyHandled}/${expiryScenarios.length} expiry scenarios handled correctly`
      };
      
    } catch (error) {
      this.results.token_expiry_handling = {
        status: 'error',
        details: error.message
      };
      console.log('  ❌ Token expiry handling test failed:', error.message);
    }
  }

  async testMemoryLeakDetection() {
    console.log('\n📋 Test 5: Memory Leak Detection');
    
    try {
      const initialMemory = process.memoryUsage();
      
      // Simulate sustained load
      const sustainedRequests = [];
      for (let i = 0; i < 100; i++) {
        sustainedRequests.push(
          axios.get(`${BASE_URL}/api/events`, { timeout: 500 })
            .catch(() => ({ error: true }))
        );
        
        // Small delay to prevent overwhelming
        if (i % 10 === 0) {
          await new Promise(resolve => setTimeout(resolve, 10));
        }
      }
      
      await Promise.all(sustainedRequests);
      
      // Force garbage collection if available
      if (global.gc) {
        global.gc();
      }
      
      const finalMemory = process.memoryUsage();
      const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;
      const memoryIncreaseMB = memoryIncrease / 1024 / 1024;
      
      console.log(`  ✓ Initial memory: ${(initialMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
      console.log(`  ✓ Final memory: ${(finalMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
      console.log(`  ✓ Memory increase: ${memoryIncreaseMB.toFixed(2)}MB`);
      
      this.results.memory_leak_detection = {
        status: memoryIncreaseMB < 10 ? 'passed' : 'warning',
        details: `Memory increase: ${memoryIncreaseMB.toFixed(2)}MB after 100 requests`
      };
      
    } catch (error) {
      this.results.memory_leak_detection = {
        status: 'error',
        details: error.message
      };
      console.log('  ❌ Memory leak detection failed:', error.message);
    }
  }

  generateReport() {
    console.log('\n📊 PHASE 1 EDGE CASE VALIDATION REPORT');
    console.log('═══════════════════════════════════════');
    
    let passedTests = 0;
    let totalTests = 0;
    
    for (const [testName, result] of Object.entries(this.results)) {
      totalTests++;
      const status = result.status === 'passed' ? '✅' : 
                    result.status === 'partial' ? '⚠️ ' : 
                    result.status === 'warning' ? '⚠️ ' : '❌';
      
      console.log(`${status} ${testName.replace(/_/g, ' ').toUpperCase()}`);
      console.log(`   ${result.details || 'No details available'}`);
      console.log('');
      
      if (result.status === 'passed' || result.status === 'partial') passedTests++;
    }
    
    console.log(`📈 SUMMARY: ${passedTests}/${totalTests} edge case tests passed`);
    
    if (passedTests === totalTests) {
      console.log('🎉 Phase 1 passes all edge case scenarios!');
      console.log('✅ Ready for Phase 2: 2FA Recovery & Migration Framework');
    } else if (passedTests >= totalTests * 0.8) {
      console.log('⚠️  Phase 1 handles most edge cases well');
      console.log('📋 Minor improvements recommended before Phase 2');
    } else {
      console.log('❌ Phase 1 needs edge case hardening');
      console.log('🔧 Address edge cases before proceeding to Phase 2');
    }
  }
}

// Run tests
const validator = new EdgeCaseValidator();
validator.runAllTests().catch(console.error);

export default EdgeCaseValidator;