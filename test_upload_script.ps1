# AgentFlow Upload Test Script (PowerShell)
# This script creates test files and provides testing instructions

Write-Host "=== AgentFlow Upload Test Script ===" -ForegroundColor Green
Write-Host ""

# Create test directory
if (!(Test-Path "test_uploads")) {
    New-Item -ItemType Directory -Path "test_uploads" | Out-Null
}

Write-Host "Creating test files..." -ForegroundColor Yellow

# Create Python test file
@'
#!/usr/bin/env python3
"""
Simple Test Agent
"""

def process_data(data):
    """Process incoming data"""
    return {"status": "success", "data": data.upper()}

def main():
    print("Simple Agent is running!")
    result = process_data("hello world")
    print(f"Result: {result}")

if __name__ == "__main__":
    main()
'@ | Out-File -FilePath "test_uploads\simple_agent.py" -Encoding UTF8

# Create config file
@'
{
  "name": "SimpleAgent",
  "version": "1.0.0",
  "description": "A simple test agent for upload testing",
  "runtime": "python3.11",
  "entryPoint": "simple_agent.py",
  "dependencies": []
}
'@ | Out-File -FilePath "test_uploads\agent_config.json" -Encoding UTF8

# Create JavaScript helper
@'
// Helper functions for the agent
const crypto = require('crypto');

function generateId() {
    return crypto.randomUUID();
}

function formatResponse(data) {
    return {
        id: generateId(),
        timestamp: new Date().toISOString(),
        data: data
    };
}

module.exports = { generateId, formatResponse };
'@ | Out-File -FilePath "test_uploads\helper.js" -Encoding UTF8

# Create TypeScript definitions
@'
// TypeScript type definitions
export interface AgentRequest {
    id: string;
    payload: any;
    timestamp: string;
}

export interface AgentResponse {
    id: string;
    status: 'success' | 'error';
    data?: any;
    error?: string;
    timestamp: string;
}

export type ProcessFunction = (request: AgentRequest) => Promise<AgentResponse>;
'@ | Out-File -FilePath "test_uploads\types.ts" -Encoding UTF8

# Create README
@'
# Test Agent

This is a test agent for upload functionality testing.

## Files
- `simple_agent.py` - Main Python agent
- `agent_config.json` - Configuration
- `helper.js` - JavaScript utilities  
- `types.ts` - TypeScript definitions
- `README.md` - This file

## Usage
Upload all files to test the deployment system.
'@ | Out-File -FilePath "test_uploads\README.md" -Encoding UTF8

Write-Host "✅ Test files created in test_uploads\ directory" -ForegroundColor Green
Write-Host ""

Write-Host "Test files created:" -ForegroundColor Cyan
Get-ChildItem "test_uploads" | Format-Table Name, Length, LastWriteTime

Write-Host ""
Write-Host "=== Manual Testing Instructions ===" -ForegroundColor Magenta
Write-Host ""
Write-Host "1. Debug testing: http://localhost:3002/upload-test" -ForegroundColor White
Write-Host "2. Full wizard testing: http://localhost:3002/dashboard/deploy" -ForegroundColor White
Write-Host ""

Write-Host "Files to test with:" -ForegroundColor Cyan
Write-Host "- test_uploads\simple_agent.py (Python)" -ForegroundColor Gray
Write-Host "- test_uploads\agent_config.json (JSON)" -ForegroundColor Gray  
Write-Host "- test_uploads\helper.js (JavaScript)" -ForegroundColor Gray
Write-Host "- test_uploads\types.ts (TypeScript)" -ForegroundColor Gray
Write-Host "- test_uploads\README.md (Markdown)" -ForegroundColor Gray
Write-Host ""

Write-Host "Expected behavior after fix:" -ForegroundColor Yellow
Write-Host "✅ Files upload with progress bars" -ForegroundColor Green
Write-Host "✅ Upload completes without hanging" -ForegroundColor Green
Write-Host "✅ Files appear in uploaded list" -ForegroundColor Green
Write-Host "✅ Can proceed to configuration step" -ForegroundColor Green
Write-Host "✅ Entry point dropdown populated" -ForegroundColor Green
Write-Host ""

Write-Host "=== Testing Checklist ===" -ForegroundColor Magenta
Write-Host "□ Upload single file - should show progress and complete"
Write-Host "□ Upload multiple files - should handle all files"
Write-Host "□ Try invalid file type - should show error"
Write-Host "□ Try file over 10MB - should show size error" 
Write-Host "□ Complete full deployment wizard - should not hang"
Write-Host "□ Check browser console - should have no errors"
Write-Host ""

Write-Host "Run this command to execute the test:" -ForegroundColor Yellow
Write-Host "PowerShell -ExecutionPolicy Bypass -File test_upload_script.ps1" -ForegroundColor Cyan