# 🚀 How to Try the AgentFlow Deployment System in the Frontend

## Quick Start Guide

You now have a fully functional agent deployment system integrated with your frontend! Here's how to test it:

### 🌐 **Option 1: Use the Existing Deployment Wizard**

1. **Start the development server:**

   ```bash
   npm run dev
   ```

2. **Navigate to the deployment page:**

   ```
   http://localhost:3000/dashboard/deploy
   ```

3. **Use the updated DeploymentWizard:**
   - Upload your JavaScript or Python files
   - Configure your agent (name, description, entry point)
   - Click "Deploy Agent" - this now uses the **real deployment API**!
   - Test your deployed agent with the built-in test button

### 🧪 **Option 2: Use the Test Deployment Page**

1. **Navigate to the test page:**

   ```
   http://localhost:3000/test-deployment
   ```

2. **Follow the 3-step process:**
   - **Step 1:** Configure your agent with sample code
   - **Step 2:** Deploy using the real AgentFlow API
   - **Step 3:** Test execution and see results

### 📁 **Option 3: Manual API Testing**

You can also test the deployment system directly using the API client:

```typescript
import { AgentFlowAPI, type DeploymentRequest } from "@/lib/agentFlowAPI";

// Deploy an agent
const deploymentRequest: DeploymentRequest = {
  name: "myTestAgent",
  displayName: "My Test Agent",
  description: "A simple test agent",
  code: `
    function main(input) {
      return "Hello, " + (input.name || "World") + "!";
    }
    module.exports = { main };
  `,
  language: "javascript",
  entryPoint: "main",
};

const result = await AgentFlowAPI.deployAgent(deploymentRequest);

if (result.success) {
  console.log("Agent deployed:", result.data);

  // Test the agent
  const testResult = await AgentFlowAPI.executeAgent(result.data.agentId, {
    input: { name: "Test User" },
  });

  console.log("Test result:", testResult);
}
```

---

## 🔧 **What's Changed**

### Updated Components

1. **DeploymentWizard** (`src/components/DeploymentWizard.tsx`)

   - ✅ Now uses real deployment API instead of simulation
   - ✅ Processes uploaded files and extracts code
   - ✅ Validates code for security issues
   - ✅ Shows real deployment progress
   - ✅ Includes test execution button
   - ✅ Displays actual agent URLs

2. **New AgentFlowAPI** (`src/lib/agentFlowAPI.ts`)

   - ✅ Complete API client for deployment and execution
   - ✅ File processing utilities
   - ✅ Code validation and security checks
   - ✅ Error handling and type safety

3. **Test Deployment Page** (`src/app/test-deployment/page.tsx`)
   - ✅ Step-by-step deployment demo
   - ✅ Sample JavaScript and Python code
   - ✅ Real-time testing interface
   - ✅ Copy/paste functionality for URLs and IDs

---

## 🎯 **Sample Agents to Try**

### JavaScript Agent

```javascript
function greet(name) {
  return `Hello, ${name}! Welcome to AgentFlow.`;
}

function calculate(a, b, operation) {
  switch (operation) {
    case "add":
      return a + b;
    case "multiply":
      return a * b;
    default:
      return "Unknown operation";
  }
}

function main(input) {
  if (input.type === "greet") {
    return greet(input.name || "World");
  } else if (input.type === "calculate") {
    return calculate(input.a, input.b, input.operation);
  }
  return "Please specify type: greet or calculate";
}

module.exports = { main, greet, calculate };
```

### Python Agent

```python
def greet(name):
    return f"Hello, {name}! Welcome to AgentFlow."

def calculate(a, b, operation):
    if operation == 'add':
        return a + b
    elif operation == 'multiply':
        return a * b
    else:
        return 'Unknown operation'

def main(input_data):
    if input_data.get('type') == 'greet':
        return greet(input_data.get('name', 'World'))
    elif input_data.get('type') == 'calculate':
        return calculate(
            input_data.get('a', 0),
            input_data.get('b', 0),
            input_data.get('operation', 'add')
        )

    return "Please specify type: greet or calculate"
```

---

## 🧪 **Testing Your Deployed Agents**

### Via Frontend

1. Use the "Run Test" button in the deployment success screen
2. Check the test results for execution time and output

### Via API

```bash
# Get your agent URL from the deployment result
curl -X POST "http://localhost:3000/api/agents/YOUR_AGENT_ID/execute" \
  -H "Content-Type: application/json" \
  -d '{"input": {"type": "greet", "name": "API Test User"}}'
```

### Via Browser

- Navigate to the agent's execution URL
- Use a tool like Postman to send POST requests with test data

---

## 🔍 **Monitoring and Debugging**

### Browser Developer Tools

- Check the **Console** for deployment logs and API responses
- Monitor **Network** tab for API calls to `/api/deploy` and `/api/agents/*/execute`

### Server Logs

- Watch your terminal where `npm run dev` is running
- Look for deployment validation messages and execution logs

### Database

- Check your database for new Agent and Execution records
- Verify that deployment URLs are being generated correctly

---

## 🚨 **Troubleshooting**

### Common Issues

1. **"Cannot find module" errors**

   - Make sure you've installed all dependencies: `npm install`
   - Check that the AgentFlowAPI file is in the correct location

2. **Deployment fails with validation errors**

   - Ensure your code includes proper exports (`module.exports` for JS, `def main` for Python)
   - Check that agent names are alphanumeric only
   - Verify code is under 100KB

3. **Agent execution fails**

   - Check that your main function accepts the input parameter
   - Ensure your code doesn't use dangerous patterns (fs, exec, etc.)
   - Verify the agent is marked as "RUNNING" in the database

4. **Frontend not connecting to API**
   - Ensure the development server is running on the correct port
   - Check that API routes exist: `/api/deploy` and `/api/agents/[id]/execute`

### Getting Help

1. **Check the test results** in `test_scripts/TEST_RESULTS.md`
2. **Run unit tests** with `node test_scripts/test-deployment-units.js`
3. **Review API responses** in browser developer tools
4. **Check server logs** for detailed error messages

---

## 🎉 **Success Indicators**

You'll know everything is working when:

- ✅ Deployment wizard completes without errors
- ✅ Agent gets a unique execution URL
- ✅ Test execution returns expected results
- ✅ Agent appears in database with "RUNNING" status
- ✅ Direct API calls to execution endpoint work

**Happy deploying! 🚀**
