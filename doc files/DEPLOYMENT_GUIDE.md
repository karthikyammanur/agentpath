# 🚀 AgentFlow Deployment System

## Overview

The AgentFlow deployment system provides a secure, production-ready platform for deploying and executing user-uploaded code agents. The system supports JavaScript and Python execution with comprehensive security measures.

## 🏗️ System Architecture

### Core Components

1. **AgentRunner** (`src/lib/agentRunner.ts`)

   - Secure code execution with sandboxing
   - JavaScript execution via `isolated-vm`
   - Python execution via restricted `child_process`
   - Memory and timeout limits
   - Execution logging and tracking

2. **DeploymentManager** (`src/lib/deploymentManager.ts`)

   - Code validation and security scanning
   - Deployment orchestration
   - Rate limiting (5 deployments/hour per user)
   - URL generation and management
   - Deployment statistics

3. **API Endpoints**

   - `/api/deploy` - Agent deployment and management
   - `/api/agents/[id]/execute` - Agent execution endpoint
   - Rate limiting and authentication

4. **Database Schema** (Prisma)
   - Agent storage with code and metadata
   - Execution tracking and logging
   - Deployment history
   - API key management

## 🔒 Security Features

### Code Sandboxing

- **JavaScript**: `isolated-vm` with limited context
- **Python**: Restricted subprocess execution
- **Memory Limits**: 256MB per execution
- **Timeout Limits**: 10 seconds per execution
- **Dangerous Pattern Detection**: Blocks known unsafe operations

### Rate Limiting

- **Deployments**: 5 per hour per user
- **Executions**: 100 per hour per agent
- Redis-backed rate limiting with `rate-limiter-flexible`

### Input Validation

- **Joi Schema Validation**: All inputs validated
- **Code Size Limits**: Max 100KB code files
- **Parameter Sanitization**: XSS and injection protection

## 📊 Database Schema

### Agent Table

```prisma
model Agent {
  id                   String   @id @default(cuid())
  userId              String
  name                String   // URL-safe agent identifier
  displayName         String   // Human-readable name
  description         String
  code                String   // Agent source code
  language            String   // 'javascript' or 'python'
  entryPoint          String?  // Main function name
  templateId          String?
  environmentVariables Json    @default("{}")
  status              String   @default("DRAFT")
  deployedUrl         String?  // Execution endpoint URL
  executionCount      Int      @default(0)
  lastExecutedAt      DateTime?
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt

  deployments         Deployment[]
  executions          Execution[]
}
```

### Execution Tracking

```prisma
model Execution {
  id          String          @id @default(cuid())
  agentId     String
  status      ExecutionStatus @default(PENDING)
  input       Json?
  output      Json?
  error       String?
  duration    Int?            // milliseconds
  memoryUsed  Int?           // bytes
  logs        ExecutionLog[]
  createdAt   DateTime       @default(now())

  agent       Agent          @relation(fields: [agentId], references: [id])
}
```

## 🚀 Deployment Flow

### 1. Agent Upload

```javascript
// POST /api/deploy
{
  "name": "myagent",
  "displayName": "My Agent",
  "description": "A simple greeting agent",
  "code": "function greet(name) { return 'Hello, ' + name; }",
  "language": "javascript",
  "entryPoint": "greet"
}
```

### 2. Validation Process

- **Schema Validation**: Joi validation of all fields
- **Code Analysis**: Pattern detection for security
- **Size Checks**: Code size and complexity limits
- **Rate Limiting**: Deployment frequency checks

### 3. Storage & URL Generation

- Agent stored in database with unique ID
- Execution URL generated: `/api/agents/execute/{agent-name-hash}`
- Status set to "RUNNING" for immediate availability

### 4. Execution Endpoint

```javascript
// POST /api/agents/execute/myagent-abc123ef
{
  "input": {
    "name": "World"
  }
}

// Response
{
  "success": true,
  "data": {
    "result": "Hello, World",
    "executionId": "exec_xyz789",
    "duration": 45
  }
}
```

## 🛠️ API Reference

### Deploy Agent

```http
POST /api/deploy
Content-Type: application/json
Authorization: Bearer <session-token>

{
  "name": "string (3-50 chars, alphanumeric)",
  "displayName": "string (3-100 chars)",
  "description": "string (10-1000 chars)",
  "code": "string (10+ chars, max 100KB)",
  "language": "javascript|python",
  "entryPoint": "string (optional)",
  "environmentVariables": "object (optional)",
  "templateId": "string (optional, UUID)"
}
```

### Execute Agent

```http
POST /api/agents/execute/{agent-url}
Content-Type: application/json

{
  "input": "any (optional)",
  "timeout": "number (optional, max 10000ms)"
}
```

### List Agents

```http
GET /api/deploy?page=1&limit=10&status=RUNNING
Authorization: Bearer <session-token>
```

## 🔧 Configuration

### Environment Variables

```env
# Rate Limiting (Redis)
REDIS_URL=redis://localhost:6379

# Database
DATABASE_URL=postgresql://...

# Security
NEXTAUTH_SECRET=your-secret-key
```

### Runtime Limits

- **Execution Timeout**: 10 seconds (configurable)
- **Memory Limit**: 256MB (configurable)
- **Code Size**: 100KB max
- **Deployment Rate**: 5/hour per user
- **Execution Rate**: 100/hour per agent

## 🐛 Error Handling

### Deployment Errors

- `400` - Validation failed
- `401` - Authentication required
- `403` - Rate limit exceeded
- `409` - Agent name already exists
- `500` - Internal server error

### Execution Errors

- `400` - Invalid input or agent not found
- `408` - Execution timeout
- `429` - Rate limit exceeded
- `500` - Runtime error or system failure

## 📈 Monitoring & Logging

### Execution Logs

All executions are logged with:

- Input/output data
- Execution duration
- Memory usage
- Error details
- Timestamp and agent ID

### Deployment Statistics

- Total agents per user
- Active/inactive agents
- Execution counts
- Error rates
- Performance metrics

## 🚦 Usage Examples

### JavaScript Agent

```javascript
// Simple function
function calculate(a, b, operation) {
  switch (operation) {
    case "add":
      return a + b;
    case "multiply":
      return a * b;
    default:
      throw new Error("Unknown operation");
  }
}

module.exports = { calculate };
```

### Python Agent

```python
def analyze_text(text):
    """Analyze text and return statistics"""
    words = text.split()
    return {
        "word_count": len(words),
        "char_count": len(text),
        "avg_word_length": sum(len(w) for w in words) / len(words) if words else 0
    }

def main():
    return {"analyze_text": analyze_text}
```

## 🛡️ Best Practices

### Security

1. Always validate inputs before execution
2. Use environment variables for sensitive data
3. Implement proper error handling
4. Monitor execution logs for suspicious activity
5. Keep code dependencies updated

### Performance

1. Optimize code for fast execution
2. Avoid infinite loops and blocking operations
3. Use appropriate data structures
4. Consider memory usage in algorithms
5. Implement proper caching where needed

### Deployment

1. Test agents thoroughly before deployment
2. Use descriptive names and documentation
3. Version control your agent code
4. Monitor execution metrics
5. Plan for scaling and load balancing

## 🔄 Maintenance

### Regular Tasks

- Monitor execution logs for errors
- Update security patterns and validations
- Review rate limiting settings
- Clean up old execution records
- Update dependencies and security patches

### Scaling Considerations

- Database connection pooling
- Redis cluster for rate limiting
- Container orchestration for execution
- Load balancing for high traffic
- Monitoring and alerting systems

---

## 🎯 Ready for Production!

The AgentFlow deployment system is now fully implemented with:

- ✅ Secure code execution
- ✅ Comprehensive validation
- ✅ Rate limiting and security
- ✅ Error handling and logging
- ✅ Database schema and APIs
- ✅ Production-ready architecture

Deploy with confidence! 🚀
