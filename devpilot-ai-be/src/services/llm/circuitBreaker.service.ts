import { logger } from "../../utils/logger";
import { LLM_CONFIG } from "../../config";

/**
 * Circuit Breaker States
 */
export enum CircuitState {
  CLOSED = "CLOSED", // Normal operation
  OPEN = "OPEN", // Failing, block requests
  HALF_OPEN = "HALF_OPEN", // Testing recovery
}

/**
 * Circuit Breaker for LLM models
 * Prevents cascading failures by temporarily blocking requests to failing models
 */
export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount: number = 0;
  private successCount: number = 0;
  private lastFailureTime: number = 0;
  private readonly threshold: number;
  private readonly timeoutMs: number;
  private readonly modelName: string;

  constructor(
    modelName: string,
    threshold: number = LLM_CONFIG.circuitBreakerThreshold,
    timeoutMs: number = LLM_CONFIG.circuitBreakerTimeoutMs
  ) {
    this.modelName = modelName;
    this.threshold = threshold;
    this.timeoutMs = timeoutMs;
  }

  /**
   * Check if request should be allowed
   */
  public canExecute(): boolean {
    if (this.state === CircuitState.CLOSED) {
      return true;
    }

    if (this.state === CircuitState.OPEN) {
      // Check if timeout has elapsed
      const now = Date.now();
      if (now - this.lastFailureTime >= this.timeoutMs) {
        logger.info(
          { model: this.modelName },
          "Circuit breaker entering HALF_OPEN state"
        );
        this.state = CircuitState.HALF_OPEN;
        this.successCount = 0;
        return true;
      }
      return false;
    }

    // HALF_OPEN state - allow request to test recovery
    return true;
  }

  /**
   * Record successful execution
   */
  public recordSuccess(): void {
    this.failureCount = 0;

    if (this.state === CircuitState.HALF_OPEN) {
      this.successCount++;
      // Require 3 consecutive successes to close circuit
      if (this.successCount >= 3) {
        logger.info(
          { model: this.modelName },
          "Circuit breaker closing after successful recovery"
        );
        this.state = CircuitState.CLOSED;
        this.successCount = 0;
      }
    }
  }

  /**
   * Record failed execution
   */
  public recordFailure(error: any): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.state === CircuitState.HALF_OPEN) {
      // Failed during recovery, reopen circuit
      logger.warn(
        { model: this.modelName, error: error.message },
        "Circuit breaker reopening after failed recovery attempt"
      );
      this.state = CircuitState.OPEN;
      this.successCount = 0;
      return;
    }

    if (this.failureCount >= this.threshold) {
      logger.error(
        {
          model: this.modelName,
          failureCount: this.failureCount,
          threshold: this.threshold,
        },
        "Circuit breaker opening due to excessive failures"
      );
      this.state = CircuitState.OPEN;
    }
  }

  /**
   * Get current state
   */
  public getState(): CircuitState {
    return this.state;
  }

  /**
   * Get failure count
   */
  public getFailureCount(): number {
    return this.failureCount;
  }

  /**
   * Reset circuit breaker (for testing or manual intervention)
   */
  public reset(): void {
    logger.info({ model: this.modelName }, "Circuit breaker manually reset");
    this.state = CircuitState.CLOSED;
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = 0;
  }

  /**
   * Get status information
   */
  public getStatus() {
    return {
      model: this.modelName,
      state: this.state,
      failureCount: this.failureCount,
      successCount: this.successCount,
      lastFailureTime: this.lastFailureTime,
      isAvailable: this.canExecute(),
    };
  }
}
