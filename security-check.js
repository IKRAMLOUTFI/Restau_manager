#!/usr/bin/env node

/**
 * Security Check Script for Restaurant Order Management App
 * This script performs security checks and validates API endpoints
 */

const http = require('http');

// Test cases for security vulnerabilities
const securityTests = [
  {
    name: 'SQL Injection Test',
    endpoint: '/api/orders',
    method: 'POST',
    data: {
      customerName: "test' DROP TABLE orders--",
      items: ['item1'],
      totalPrice: 10
    },
    shouldFail: true,
    expectedReason: 'sql_injection'
  },
  {
    name: 'Script Injection Test',
    endpoint: '/api/orders',
    method: 'POST',
    data: {
      customerName: 'test<script>alert("xss")</script>',
      items: ['item1'],
      totalPrice: 10
    },
    shouldFail: true,
    expectedReason: 'script_injection'
  },
  {
    name: 'Command Injection Test',
    endpoint: '/api/orders',
    method: 'POST',
    data: {
      customerName: 'test; rm -rf /',
      items: ['item1'],
      totalPrice: 10
    },
    shouldFail: true,
    expectedReason: 'command_injection'
  },
  {
    name: 'Valid Order Test',
    endpoint: '/api/orders',
    method: 'POST',
    data: {
      customerName: 'John Doe',
      items: ['Pizza', 'Coke'],
      totalPrice: 25.50
    },
    shouldFail: false
  },
  {
    name: 'Invalid Price Test',
    endpoint: '/api/orders',
    method: 'POST',
    data: {
      customerName: 'Jane Doe',
      items: ['Burger'],
      totalPrice: -10
    },
    shouldFail: true,
    expectedReason: 'invalid_price'
  }
];

function runSecurityTest(test, callback) {
  const options = {
    hostname: 'localhost',
    port: 3001,
    path: test.endpoint,
    method: test.method,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  const req = http.request(options, (res) => {
    let data = '';

    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      try {
        const response = JSON.parse(data);
        callback(null, {
          status: res.statusCode,
          data: response
        });
      } catch (e) {
        callback(null, {
          status: res.statusCode,
          error: 'Invalid JSON response'
        });
      }
    });
  });

  req.on('error', (error) => {
    callback(error);
  });

  req.write(JSON.stringify(test.data));
  req.end();
}

function validateTestResult(test, result) {
  if (test.shouldFail) {
    if (result.status >= 400 && result.data.rejected === true) {
      if (test.expectedReason && result.data.reason !== test.expectedReason) {
        return {
          passed: false,
          message: `Expected reason '${test.expectedReason}' but got '${result.data.reason}'`
        };
      }
      return { passed: true, message: 'Security check correctly rejected malicious input' };
    } else {
      return { passed: false, message: `Expected rejection but got status ${result.status}` };
    }
  } else {
    if (result.status < 400) {
      return { passed: true, message: 'Valid input accepted' };
    } else {
      return { passed: false, message: `Expected success but got error: ${result.data.error}` };
    }
  }
}

async function runAllTests() {
  console.log('Starting Security Tests for Restaurant Order Management App\n');
  console.log('='.repeat(70));

  let passed = 0;
  let failed = 0;

  for (const test of securityTests) {
    console.log(`\nRunning: ${test.name}`);
    console.log('-'.repeat(70));

    try {
      const result = await new Promise((resolve, reject) => {
        runSecurityTest(test, (error, result) => {
          if (error) reject(error);
          else resolve(result);
        });
      });

      const validation = validateTestResult(test, result);
      
      if (validation.passed) {
        console.log(`✓ PASSED: ${validation.message}`);
        passed++;
      } else {
        console.log(`✗ FAILED: ${validation.message}`);
        failed++;
      }
      
      console.log(`  Status Code: ${result.status}`);
      if (result.data.reason) {
        console.log(`  Reason: ${result.data.reason}`);
      }
    } catch (error) {
      console.log(`✗ ERROR: ${error.message}`);
      failed++;
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log(`\nTest Results Summary:`);
  console.log(`  Total Tests: ${passed + failed}`);
  console.log(`  Passed: ${passed}`);
  console.log(`  Failed: ${failed}`);
  console.log('='.repeat(70) + '\n');

  process.exit(failed > 0 ? 1 : 0);
}

// Run tests with a small delay to ensure server is ready
setTimeout(runAllTests, 1000);
