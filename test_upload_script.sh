#!/bin/bash

# Upload Test Script
# This script creates test files and provides instructions for testing

echo "=== AgentFlow Upload Test Script ==="
echo ""

# Create test directory if it doesn't exist
mkdir -p test_uploads

# Create test files
echo "Creating test files..."

cat > test_uploads/simple_agent.py << 'EOF'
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
EOF

cat > test_uploads/agent_config.json << 'EOF'
{
  "name": "SimpleAgent",
  "version": "1.0.0",
  "description": "A simple test agent for upload testing",
  "runtime": "python3.11",
  "entryPoint": "simple_agent.py",
  "dependencies": []
}
EOF

cat > test_uploads/helper.js << 'EOF'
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
EOF

cat > test_uploads/types.ts << 'EOF'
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
EOF

cat > test_uploads/README.md << 'EOF'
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
EOF

echo "✅ Test files created in test_uploads/ directory"
echo ""
echo "Test files created:"
ls -la test_uploads/
echo ""
echo "=== Manual Testing Instructions ==="
echo ""
echo "1. Open browser to: http://localhost:3002/upload-test"
echo "2. Test individual file upload with debug logging"
echo "3. Open browser to: http://localhost:3002/dashboard/deploy" 
echo "4. Test the full deployment wizard with real files"
echo ""
echo "Files to test with:"
echo "- test_uploads/simple_agent.py (Python, ~300 bytes)"
echo "- test_uploads/agent_config.json (JSON, ~200 bytes)"
echo "- test_uploads/helper.js (JavaScript, ~400 bytes)"
echo "- test_uploads/types.ts (TypeScript, ~500 bytes)"
echo "- test_uploads/README.md (Markdown, ~400 bytes)"
echo ""
echo "Expected behavior after fix:"
echo "✅ Files upload with progress bars"
echo "✅ Upload completes without hanging"
echo "✅ Files appear in uploaded list"
echo "✅ Can proceed to configuration step"
echo "✅ Entry point dropdown populated with uploaded files"
echo ""
echo "=== Testing Checklist ==="
echo "□ Upload single file - should show progress and complete"
echo "□ Upload multiple files - should handle all files"
echo "□ Try invalid file type - should show error"
echo "□ Try file over 10MB - should show size error"
echo "□ Complete full deployment wizard - should not hang"
echo "□ Check browser console - should have no errors"