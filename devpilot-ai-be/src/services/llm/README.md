# LLM Orchestrator

## Overview

The LLM Orchestrator is a multi-agent system designed to handle LLM requests with intelligent retry mechanisms, circuit breakers, and multi-model fallback strategies. It solves the **503 Service Unavailable** errors by implementing robust error handling and automatic failover.

## Architecture

### Components

1. **Circuit Breaker** (`circuitBreaker.service.ts`)

   - Prevents cascading failures
   - Three states: CLOSED, OPEN, HALF_OPEN
   - Auto-recovery after timeout

2. **Model Selector** (`modelSelector.service.ts`)

   - Priority-based model selection
   - Health monitoring via circuit breakers
   - Automatic fallback to alternative models

3. **Request Queue** (`requestQueue.service.ts`)

   - Priority queue (HIGH/NORMAL/LOW)
   - Concurrent request limiting
   - Request deduplication
   - Metrics tracking

4. **LLM Orchestrator** (`llmOrchestrator.service.ts`)
   - Multi-agent workflow (Router → Generator → Validator → Fallback)
   - State machine approach
   - Timeout handling
   - Response validation

## Usage

### Basic Usage

```typescript
import { generateTextWithOrchestrator } from "./services/llm.service";
import { RequestPriority } from "./services/llm/requestQueue.service";

const response = await generateTextWithOrchestrator(
  "Your prompt here",
  "System instruction (optional)",
  0.7, // temperature
  8192, // maxTokens
  RequestPriority.HIGH // priority
);
```

### Feature Flag

The orchestrator is controlled by the `ENABLE_ORCHESTRATOR` environment variable:

```bash
# Enable orchestrator (default)
ENABLE_ORCHESTRATOR=true

# Disable orchestrator (fallback to legacy implementation)
ENABLE_ORCHESTRATOR=false
```

### Configuration

See `.env.example` for all configuration options:

- **Model Configuration**: Primary, secondary, tertiary models
- **Queue Settings**: Max concurrent requests, timeout, queue size
- **Circuit Breaker**: Failure threshold, timeout duration
- **Cache**: Redis URL, TTL settings

## Multi-Model Fallback

The orchestrator tries models in this order:

1. **Primary**: `gemini-2.5-flash` (fastest, newest)
2. **Secondary**: `gemini-1.5-flash` (stable, reliable)
3. **Tertiary**: `gemini-2.5-flash` (more capable fallback)

If all Gemini models fail, you can optionally configure OpenAI as a fallback.

## Circuit Breaker

### States

- **CLOSED**: Normal operation, requests allowed
- **OPEN**: Model is failing, requests blocked for 60s
- **HALF_OPEN**: Testing recovery, limited requests allowed

### Thresholds

- Opens after **5 consecutive failures**
- Auto-recovery attempt after **60 seconds**
- Closes after **3 consecutive successes**

## Request Priority

Use priority levels to ensure critical requests are processed first:

```typescript
RequestPriority.HIGH; // System architecture, critical components
RequestPriority.NORMAL; // Regular components
RequestPriority.LOW; // Background tasks
```

## Monitoring

### Get Metrics

```typescript
import { LLMOrchestrator } from "./services/llm/llmOrchestrator.service";

const orchestrator = LLMOrchestrator.getInstance();
const metrics = orchestrator.getMetrics();

console.log(metrics);
// {
//   models: [
//     { name: "gemini-2.0-flash-exp", state: "CLOSED", isAvailable: true, ... },
//     { name: "gemini-1.5-flash", state: "CLOSED", isAvailable: true, ... },
//     ...
//   ]
// }
```

### Queue Metrics

```typescript
import { RequestQueue } from "./services/llm/requestQueue.service";

const queue = RequestQueue.getInstance();
const metrics = queue.getMetrics();

console.log(metrics);
// {
//   queueLength: 0,
//   processing: 2,
//   completed: 150,
//   failed: 5,
//   successRate: 0.968,
//   avgWaitTimeMs: 250,
//   avgProcessingTimeMs: 3500
// }
```

## Error Handling

The orchestrator provides detailed error messages:

```typescript
try {
  const response = await generateTextWithOrchestrator(...);
} catch (error) {
  // Possible errors:
  // - "All LLM models are currently unavailable. Please try again later."
  // - "Request timeout after 30000ms"
  // - "All fallback models exhausted. Please try again later."
  // - "Request queue is full (max: 100). Please try again later."
}
```

## Testing

### Manual Testing

1. **Test 503 Error Handling**:

   - Temporarily set invalid API key
   - Make a request
   - Verify fallback to secondary model

2. **Test Circuit Breaker**:

   - Trigger 5 consecutive failures
   - Verify circuit opens
   - Wait 60s and verify auto-recovery

3. **Test Queue**:
   - Send 10 concurrent requests
   - Verify max 3 concurrent LLM calls
   - Check queue metrics

### Unit Tests

```bash
npm test -- circuitBreaker.service.test.ts
npm test -- modelSelector.service.test.ts
npm test -- requestQueue.service.test.ts
```

## Troubleshooting

### All Models Unavailable

If you see "All LLM models are currently unavailable":

1. Check your `GEMINI_API_KEY` is valid
2. Verify you haven't exceeded API quotas
3. Check circuit breaker status via metrics
4. Manually reset circuit breakers if needed

### Slow Responses

If responses are slow:

1. Check queue metrics for high wait times
2. Increase `MAX_CONCURRENT_REQUESTS` (default: 3)
3. Reduce `REQUEST_TIMEOUT_MS` if needed
4. Enable caching (see caching section)

### Queue Full

If you see "Request queue is full":

1. Increase `QUEUE_MAX_SIZE` (default: 100)
2. Check for stuck requests in the queue
3. Verify requests are completing successfully

## Future Enhancements

- [ ] Redis-based response caching
- [ ] Prompt optimization and compression
- [ ] Cost tracking and optimization
- [ ] Adaptive rate limiting
- [ ] Multi-region fallback
- [ ] Streaming support for real-time updates
