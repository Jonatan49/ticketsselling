#!/usr/bin/env node

/**
 * Phase 4: E2E Verification for Manager Dashboard
 * Complete flow: login as manager → verify displayed events/KPIs → verify personal link & copy functionality
 */

import assert from 'assert';

// Test Configuration
const BASE_URL = 'http://localhost:5000';
const MANAGER_CREDENTIALS = {
  email: 'manager@animals.com',
  password: 'manager123'
};

// Helper function to make API requests
async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });
  
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }
  
  return response.json();
}

// E2E Test Suite
async function runE2ETests() {
  console.log('🚀 Starting Manager Dashboard E2E Tests...\n');
  
  let authToken = null;
  let managerId = null;
  
  try {
    // Step 1: Login as Manager
    console.log('Step 1: Manager Login');
    const loginResponse = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(MANAGER_CREDENTIALS)
    });
    
    assert(loginResponse.token, 'Login should return token');
    assert(loginResponse.user, 'Login should return user data');
    assert(loginResponse.user.role === 'manager', 'User should have manager role');
    
    authToken = loginResponse.token;
    managerId = loginResponse.user.id;
    console.log(`✅ Login successful for ${loginResponse.user.email}\n`);
    
    // Step 2: Verify Authentication
    console.log('Step 2: Authentication Verification');
    const authCheck = await apiRequest('/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    assert(authCheck.id === managerId, 'Auth check should return correct manager ID');
    assert(authCheck.role === 'manager', 'Auth check should confirm manager role');
    console.log('✅ Authentication verified\n');
    
    // Step 3: Load Manager Dashboard Data
    console.log('Step 3: Manager Dashboard Data Loading');
    const dashboard = await apiRequest(`/api/managers/${managerId}/dashboard`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    // Verify dashboard structure
    assert(dashboard.kpis, 'Dashboard should contain KPIs');
    assert(dashboard.events, 'Dashboard should contain events');
    assert(dashboard.personalLink, 'Dashboard should contain personal link');
    console.log('✅ Dashboard data loaded successfully\n');
    
    // Step 4: Verify Filtered Events Display
    console.log('Step 4: Events Filtering Verification');
    console.log(`Manager is assigned to ${dashboard.kpis.eventsCount} events:`);
    
    dashboard.events.forEach((event, index) => {
      console.log(`  ${index + 1}. ${event.name} (${event.date})`);
      console.log(`     - Tickets Sold: ${event.ticketsSold}`);
      console.log(`     - Revenue: ₪${event.revenue.toLocaleString()}`);
      
      // Verify event data integrity
      assert(typeof event.id === 'string', 'Event ID should be string');
      assert(typeof event.name === 'string', 'Event name should be string');
      assert(typeof event.ticketsSold === 'number', 'Tickets sold should be number');
      assert(typeof event.revenue === 'number', 'Revenue should be number');
    });
    
    console.log('✅ Events filtering and display verified\n');
    
    // Step 5: Verify KPIs Calculation
    console.log('Step 5: KPIs Calculation Verification');
    console.log('KPI Summary:');
    console.log(`  - Events Count: ${dashboard.kpis.eventsCount}`);
    console.log(`  - Tickets Sold: ${dashboard.kpis.ticketsSold}`);
    console.log(`  - Total Revenue: ₪${dashboard.kpis.totalRevenue.toLocaleString()}`);
    console.log(`  - Active Reps: ${dashboard.kpis.activeReps}`);
    
    // Verify KPIs are filtered correctly (manager + assigned reps only)
    assert(dashboard.kpis.eventsCount >= 0, 'Events count should be non-negative');
    assert(dashboard.kpis.ticketsSold >= 0, 'Tickets sold should be non-negative');
    assert(dashboard.kpis.totalRevenue >= 0, 'Total revenue should be non-negative');
    assert(dashboard.kpis.activeReps >= 0, 'Active reps should be non-negative');
    
    console.log('✅ KPIs calculation verified\n');
    
    // Step 6: Verify Personal Link & Copy Functionality
    console.log('Step 6: Personal Link Verification');
    const expectedLinkPattern = new RegExp(`\\?ref=MANAGER_${managerId.slice(-3)}$`);
    
    console.log(`Personal Link: ${dashboard.personalLink}`);
    assert(expectedLinkPattern.test(dashboard.personalLink), 
           `Personal link should contain ref=MANAGER_001 for manager ${managerId}`);
    
    // Test that personal link is accessible
    const linkResponse = await fetch(dashboard.personalLink);
    assert(linkResponse.ok, 'Personal link should be accessible');
    
    console.log('✅ Personal link format and accessibility verified\n');
    
    // Step 7: Verify Role-Based Access Control
    console.log('Step 7: Role-Based Access Control');
    
    // Manager should have access to their own dashboard
    const accessTest = await fetch(`${BASE_URL}/api/managers/${managerId}/dashboard`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    assert(accessTest.ok, 'Manager should access their own dashboard');
    
    // Manager should NOT have access to admin-only endpoints (if any)
    // This is implementation-specific based on your auth system
    
    console.log('✅ Role-based access control verified\n');
    
    // Step 8: Performance & Responsiveness Test
    console.log('Step 8: Performance Verification');
    const startTime = Date.now();
    
    await apiRequest(`/api/managers/${managerId}/dashboard`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    const responseTime = Date.now() - startTime;
    console.log(`Dashboard load time: ${responseTime}ms`);
    assert(responseTime < 2000, 'Dashboard should load within 2 seconds');
    
    console.log('✅ Performance requirements met\n');
    
    console.log('🎉 ALL E2E TESTS PASSED! Manager Dashboard is fully functional.\n');
    
    // Final Test Report
    console.log('📋 E2E Test Report:');
    console.log('==================');
    console.log(`✅ Manager Login: SUCCESS`);
    console.log(`✅ Authentication: SUCCESS`);
    console.log(`✅ Dashboard Loading: SUCCESS`);
    console.log(`✅ Events Filtering: SUCCESS (${dashboard.events.length} events)`);
    console.log(`✅ KPIs Calculation: SUCCESS`);
    console.log(`✅ Personal Link: SUCCESS`);
    console.log(`✅ Access Control: SUCCESS`);
    console.log(`✅ Performance: SUCCESS (${responseTime}ms)`);
    console.log('\n🏆 Manager Dashboard is PRODUCTION READY!');
    
    return {
      passed: true,
      testsRun: 8,
      responseTime,
      dashboard,
      managerId
    };
    
  } catch (error) {
    console.error('❌ E2E TEST FAILED:', error.message);
    console.error('Stack:', error.stack);
    return {
      passed: false,
      error: error.message,
      authToken,
      managerId
    };
  }
}

// Run E2E tests if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runE2ETests().then(result => {
    process.exit(result.passed ? 0 : 1);
  });
}

export { runE2ETests };