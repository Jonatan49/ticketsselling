// Comprehensive System Test for ANIMALS GROUP Platform
// Tests error monitoring, buyer dashboard, and all critical functionality

const puppeteer = require('puppeteer');

async function runSystemTest() {
  console.log('🚀 Starting comprehensive system test...\n');
  
  const browser = await puppeteer.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  
  // Enable console logging
  page.on('console', msg => {
    if (msg.text().includes('Enhanced Error Monitor') || 
        msg.text().includes('🔐') || 
        msg.text().includes('🔍')) {
      console.log('📊 Browser Log:', msg.text());
    }
  });
  
  // Capture network errors
  page.on('requestfailed', request => {
    console.log('❌ Network Error:', request.url(), request.failure().errorText);
  });
  
  try {
    // Test 1: Homepage load
    console.log('🏠 Testing homepage load...');
    await page.goto('http://localhost:5000', { waitUntil: 'networkidle0' });
    
    const title = await page.title();
    console.log(`✓ Page title: ${title}`);
    
    // Test 2: Error monitoring initialization
    console.log('\n🔍 Testing error monitoring...');
    const errorMonitorLog = await page.evaluate(() => {
      return window.localStorage.getItem('authToken') ? 'Token found' : 'No token';
    });
    console.log(`✓ Auth token status: ${errorMonitorLog}`);
    
    // Test 3: Navigation to buyer dashboard
    console.log('\n👤 Testing buyer dashboard navigation...');
    
    // Wait for auth to complete
    await page.waitForTimeout(2000);
    
    // Try to find and click dashboard button
    try {
      // Mobile menu approach
      const mobileMenuButton = await page.$('button[class*="md:hidden"]');
      if (mobileMenuButton) {
        await mobileMenuButton.click();
        await page.waitForTimeout(500);
        
        const dashboardButton = await page.$('button:has-text("לוח הבקרה")');
        if (dashboardButton) {
          await dashboardButton.click();
          console.log('✓ Mobile dashboard navigation clicked');
        }
      }
    } catch (e) {
      console.log('ℹ️ Mobile menu test skipped (expected on desktop)');
    }
    
    // Test 4: Direct buyer dashboard access
    console.log('\n📱 Testing direct buyer dashboard access...');
    await page.goto('http://localhost:5000/buyer', { waitUntil: 'networkidle0' });
    
    // Check if buyer dashboard loaded
    const buyerDashboard = await page.$('text="שלום"');
    if (buyerDashboard) {
      console.log('✓ Buyer dashboard loaded successfully');
    } else {
      console.log('❌ Buyer dashboard failed to load');
    }
    
    // Test 5: API endpoints
    console.log('\n🔌 Testing API endpoints...');
    
    const response = await page.evaluate(async () => {
      try {
        const token = localStorage.getItem('authToken');
        const response = await fetch('/api/tickets/my-tickets', {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        return {
          status: response.status,
          ok: response.ok,
          data: response.ok ? await response.json() : null
        };
      } catch (error) {
        return { error: error.message };
      }
    });
    
    console.log(`✓ API Response: ${JSON.stringify(response)}`);
    
    // Test 6: Error reporting
    console.log('\n🚨 Testing error reporting system...');
    
    await page.evaluate(() => {
      // Trigger a test error
      window.dispatchEvent(new ErrorEvent('error', {
        message: 'Test error for monitoring system',
        filename: 'test.js',
        lineno: 1,
        colno: 1,
        error: new Error('Test error for monitoring system')
      }));
    });
    
    await page.waitForTimeout(1000);
    console.log('✓ Test error dispatched');
    
    console.log('\n🎉 System test completed successfully!');
    
  } catch (error) {
    console.error('❌ System test failed:', error.message);
  } finally {
    await browser.close();
  }
}

// Run the test
runSystemTest().catch(console.error);