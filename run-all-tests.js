const { spawn } = require('child_process');
const path = require('path');

async function runCommand(command, args, cwd) {
  return new Promise((resolve, reject) => {
    console.log(`\n${'='.repeat(80)}`);
    console.log(`Running: ${command} ${args.join(' ')}`);
    console.log(`Directory: ${cwd}`);
    console.log('='.repeat(80));

    const proc = spawn(command, args, {
      cwd,
      stdio: 'inherit',
      shell: true
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Process exited with code ${code}`));
      }
    });

    proc.on('error', reject);
  });
}

async function runAllTests() {
  console.log('🚀 Running all Digivo Quest tests...\n');

  const tests = [
    {
      name: 'Plan 1 - Image Converter API',
      command: 'node',
      args: ['src/test.js'],
      dir: 'plan1-image-converter',
      note: 'Make sure server is running on port 3001'
    },
    {
      name: 'Plan 2 - Order Generator',
      command: 'node',
      args: ['src/test.js'],
      dir: 'plan2-order-generator',
      note: 'Requires MySQL connection'
    },
    {
      name: 'Plan 4 - Webhook API',
      command: 'node',
      args: ['src/test.js'],
      dir: 'plan4-webhook-api',
      note: 'Make sure server is running on port 3004'
    },
    {
      name: 'Plan 5 - OTP API',
      command: 'php',
      args: ['test.php'],
      dir: 'plan5-otp-api',
      note: 'Make sure PHP server is running on port 3005'
    },
    {
      name: 'Plan 9 - Checkout Transaction',
      command: 'node',
      args: ['src/test.js'],
      dir: 'plan9-checkout-transaction',
      note: 'Requires MongoDB connection'
    }
  ];

  const results = [];

  for (const test of tests) {
    console.log(`\n\n📦 ${test.name}`);
    if (test.note) {
      console.log(`   Note: ${test.note}`);
    }

    try {
      const testDir = path.join(__dirname, test.dir);
      await runCommand(test.command, test.args, testDir);
      results.push({ name: test.name, status: '✅ PASSED' });
    } catch (error) {
      console.error(`\n❌ ${test.name} FAILED:`, error.message);
      results.push({ name: test.name, status: '❌ FAILED', error: error.message });
    }
  }

  // Summary
  console.log('\n\n' + '='.repeat(80));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(80));
  
  results.forEach(result => {
    console.log(`${result.status} - ${result.name}`);
    if (result.error) {
      console.log(`   Error: ${result.error}`);
    }
  });

  const passed = results.filter(r => r.status.includes('✅')).length;
  const failed = results.filter(r => r.status.includes('❌')).length;

  console.log('\n' + '='.repeat(80));
  console.log(`Total: ${results.length} | Passed: ${passed} | Failed: ${failed}`);
  console.log('='.repeat(80) + '\n');

  if (failed > 0) {
    process.exit(1);
  }
}

// Run all tests
if (require.main === module) {
  runAllTests().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

module.exports = runAllTests;
