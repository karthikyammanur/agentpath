#!/usr/bin/env node

/**
 * Quick Test Runner for AgentFlow Deployment System
 * 
 * This script provides a simple way to test the deployment system components
 * Usage: node run-tests.js [unit|integration|all]
 */

const { execSync } = require('child_process');
const path = require('path');

const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function printUsage() {
  log('\nAgentFlow Deployment System Test Runner', 'bold');
  log('=======================================\n', 'cyan');
  log('Usage: node run-tests.js [test-type]\n', 'blue');
  log('Test Types:', 'bold');
  log('  unit         - Run unit tests (no server required)', 'green');
  log('  integration  - Run integration tests (requires running server)', 'yellow');
  log('  all          - Run both unit and integration tests', 'cyan');
  log('  help         - Show this help message\n', 'blue');
  log('Examples:', 'bold');
  log('  node run-tests.js unit', 'cyan');
  log('  node run-tests.js integration', 'cyan');
  log('  node run-tests.js all\n', 'cyan');
}

function checkServerStatus() {
  log('Checking if development server is running...', 'blue');
  
  try {
    // Try to make a simple request to check if server is running
    execSync('powershell -Command "try { Invoke-WebRequest -Uri \'http://localhost:3000\' -UseBasicParsing -TimeoutSec 2 | Out-Null; Write-Host \'Server is running\' } catch { Write-Host \'Server not running\' }"', { 
      stdio: 'pipe',
      timeout: 5000 
    });
    return true;
  } catch (error) {
    return false;
  }
}

async function runUnitTests() {
  log('\n🧪 Running Unit Tests...', 'bold');
  log('========================\n', 'cyan');
  
  try {
    const output = execSync('node test-deployment-units.js', { 
      cwd: __dirname,
      encoding: 'utf8',
      stdio: 'inherit'
    });
    log('\n✅ Unit tests completed successfully!', 'green');
    return true;
  } catch (error) {
    log('\n❌ Unit tests failed!', 'red');
    if (error.stdout) {
      log('Output:', 'yellow');
      console.log(error.stdout);
    }
    return false;
  }
}

async function runIntegrationTests() {
  log('\n🔗 Running Integration Tests...', 'bold');
  log('===============================\n', 'cyan');
  
  // Check if server is running
  const serverRunning = checkServerStatus();
  
  if (!serverRunning) {
    log('❌ Development server is not running!', 'red');
    log('Please start the server first:', 'yellow');
    log('  npm run dev', 'cyan');
    log('\nThen run the integration tests again.', 'blue');
    return false;
  }
  
  log('✅ Server is running, proceeding with integration tests...', 'green');
  
  try {
    const output = execSync('node test-deployment-system.js', { 
      cwd: __dirname,
      encoding: 'utf8',
      stdio: 'inherit'
    });
    log('\n✅ Integration tests completed successfully!', 'green');
    return true;
  } catch (error) {
    log('\n❌ Integration tests failed!', 'red');
    if (error.stdout) {
      log('Output:', 'yellow');
      console.log(error.stdout);
    }
    return false;
  }
}

async function runAllTests() {
  log('🚀 Running Complete Test Suite...', 'bold');
  log('=================================\n', 'cyan');
  
  const unitSuccess = await runUnitTests();
  const integrationSuccess = await runIntegrationTests();
  
  log('\n📊 Test Suite Summary', 'bold');
  log('====================', 'cyan');
  log(`Unit Tests: ${unitSuccess ? '✅ PASSED' : '❌ FAILED'}`, unitSuccess ? 'green' : 'red');
  log(`Integration Tests: ${integrationSuccess ? '✅ PASSED' : '❌ FAILED'}`, integrationSuccess ? 'green' : 'red');
  
  if (unitSuccess && integrationSuccess) {
    log('\n🎉 All tests passed! The deployment system is working correctly.', 'green');
    return true;
  } else {
    log('\n⚠️ Some tests failed. Please review the errors above.', 'yellow');
    return false;
  }
}

function printSystemInfo() {
  log('\n📋 System Information', 'bold');
  log('====================', 'cyan');
  log(`Node.js: ${process.version}`, 'blue');
  log(`Platform: ${process.platform}`, 'blue');
  log(`Working Directory: ${process.cwd()}`, 'blue');
  
  // Check if required files exist
  const requiredFiles = [
    'test-deployment-units.js',
    'test-deployment-system.js',
    '../src/lib/deploymentManager.ts',
    '../src/lib/agentRunner.ts',
    '../src/app/api/deploy/route.ts'
  ];
  
  log('\n📁 File Check:', 'bold');
  requiredFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    try {
      require('fs').accessSync(filePath);
      log(`  ✅ ${file}`, 'green');
    } catch (error) {
      log(`  ❌ ${file} (missing)`, 'red');
    }
  });
}

async function main() {
  const testType = process.argv[2] || 'help';
  
  log(`${colors.bold}${colors.cyan}AgentFlow Deployment System - Test Runner${colors.reset}`, 'cyan');
  log('==========================================\n', 'cyan');
  
  switch (testType.toLowerCase()) {
    case 'unit':
      printSystemInfo();
      const unitResult = await runUnitTests();
      process.exit(unitResult ? 0 : 1);
      break;
      
    case 'integration':
      printSystemInfo();
      const integrationResult = await runIntegrationTests();
      process.exit(integrationResult ? 0 : 1);
      break;
      
    case 'all':
      printSystemInfo();
      const allResult = await runAllTests();
      process.exit(allResult ? 0 : 1);
      break;
      
    case 'help':
    case '--help':
    case '-h':
      printUsage();
      process.exit(0);
      break;
      
    default:
      log(`❌ Unknown test type: ${testType}`, 'red');
      printUsage();
      process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  log('\n\n🛑 Test execution cancelled by user', 'yellow');
  process.exit(130);
});

process.on('uncaughtException', (error) => {
  log('\n❌ Uncaught exception:', 'red');
  console.error(error);
  process.exit(1);
});

// Run the main function
if (require.main === module) {
  main().catch(error => {
    log('\n❌ Test runner crashed:', 'red');
    console.error(error);
    process.exit(1);
  });
}

module.exports = { runUnitTests, runIntegrationTests, runAllTests, checkServerStatus };