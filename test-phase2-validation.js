#!/usr/bin/env node

// Phase 2 Validation Testing Script
// Tests enhanced validation layers and server-side backup

const baseUrl = 'http://localhost:5173';

// Test referral code validation
async function testReferralValidation() {
  console.log('🧪 Phase 2.1: Testing referral code validation...');
  
  // Test valid rep code
  const validRepCode = 'REP_NEW1';
  console.log(`Testing valid rep code: ${validRepCode}`);
  
  try {
    const response = await fetch(`${baseUrl}/api/referral/validate?code=${validRepCode}`);
    const result = await response.json();
    console.log('Valid rep code result:', result);
  } catch (error) {
    console.error('Error testing valid rep code:', error);
  }
  
  // Test invalid format
  const invalidCode = 'INVALID_CODE';
  console.log(`Testing invalid code: ${invalidCode}`);
  
  try {
    const response = await fetch(`${baseUrl}/api/referral/validate?code=${invalidCode}`);
    const result = await response.json();
    console.log('Invalid code result:', result);
  } catch (error) {
    console.error('Error testing invalid code:', error);
  }
  
  // Test manager code
  const managerCode = 'MANAGER_NEW1';
  console.log(`Testing manager code: ${managerCode}`);
  
  try {
    const response = await fetch(`${baseUrl}/api/referral/validate?code=${managerCode}`);
    const result = await response.json();
    console.log('Manager code result:', result);
  } catch (error) {
    console.error('Error testing manager code:', error);
  }
}

// Test system health after enhancements
async function testSystemHealth() {
  console.log('🏥 Testing system health after Phase 2.1 enhancements...');
  
  try {
    const response = await fetch(`${baseUrl}/api/health`);
    const result = await response.json();
    console.log('System health:', result);
    
    if (result.status === 'ok') {
      console.log('✅ System healthy after enhancements');
    } else {
      console.log('⚠️ System health issues detected');
    }
  } catch (error) {
    console.error('❌ System health check failed:', error);
  }
}

// Main test runner
async function runPhase2Tests() {
  console.log('🚀 Starting Phase 2 Validation Testing');
  console.log('=====================================');
  
  await testSystemHealth();
  console.log('');
  
  await testReferralValidation();
  console.log('');
  
  console.log('✅ Phase 2.1 Testing Completed');
  console.log('Next: Phase 2.2 - Server-side backup testing');
}

// Run tests
runPhase2Tests().catch(console.error);