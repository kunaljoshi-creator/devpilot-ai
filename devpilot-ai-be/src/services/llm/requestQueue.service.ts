import { logger } from "../../utils/logger";
import { LLM_CONFIG } from "../../config";

/**
 * Request priority levels
 */
export enum RequestPriority {
  HIGH = 1, // System architecture, critical components
  NORMAL = 2, // Regular components
  LOW = 3, // Background tasks, non-critical
}

/**
 * Request status
 */
export enum RequestStatus {
  QUEUED = "QUEUED",
  PROCESSING = "PROCESSING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
}

/**
 * Queued request
 */
export interface QueuedRequest<T = any> {
  id: string;
  priority: RequestPriority;
  status: RequestStatus;
  prompt: string;
  modelName?: string;
  temperature?: number;
  maxTokens?: number;
  systemInstruction?: string;
  createdAt: number;
  startedAt?: number;
  completedAt?: number;
  result?: T;
  error?: Error;
  resolve: (value: T) => void;
  reject: (error: Error) => void;
}

/**
 * Request Queue Service
 * Manages concurrent LLM requests with priority and deduplication
 */
export class RequestQueue {
  private queue: QueuedRequest[] = [];
  private processing: Set<string> = new Set();
  private maxConcurrent: number;
  private maxQueueSize: number;
  private requestCache: Map<string, QueuedRequest> = new Map();
  private static instance: RequestQueue;

  private constructor() {
    this.maxConcurrent = LLM_CONFIG.maxConcurrentRequests;
    this.maxQueueSize = LLM_CONFIG.queueMaxSize;
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): RequestQueue {
    if (!RequestQueue.instance) {
      RequestQueue.instance = new RequestQueue();
    }
    return RequestQueue.instance;
  }

  /**
   * Enqueue a request
   */
  public async enqueue<T>(
    id: string,
    prompt: string,
    priority: RequestPriority = RequestPriority.NORMAL,
    options?: {
      modelName?: string;
      temperature?: number;
      maxTokens?: number;
      systemInstruction?: string;
    }
  ): Promise<T> {
    // Check queue size
    if (this.queue.length >= this.maxQueueSize) {
      throw new Error(
        `Request queue is full (max: ${this.maxQueueSize}). Please try again later.`
      );
    }

    // Check for duplicate request (deduplication)
    const cacheKey = this.getCacheKey(prompt, options?.modelName);
    const cachedRequest = this.requestCache.get(cacheKey);
    if (cachedRequest && cachedRequest.status !== RequestStatus.FAILED) {
      logger.info(
        { requestId: id, cachedRequestId: cachedRequest.id },
        "Deduplicating request - returning existing promise"
      );
      return new Promise<T>((resolve, reject) => {
        // Piggyback on existing request
        const originalResolve = cachedRequest.resolve;
        const originalReject = cachedRequest.reject;
        cachedRequest.resolve = (value: any) => {
          originalResolve(value);
          resolve(value);
        };
        cachedRequest.reject = (error: Error) => {
          originalReject(error);
          reject(error);
        };
      });
    }

    return new Promise<T>((resolve, reject) => {
      const request: QueuedRequest<T> = {
        id,
        priority,
        status: RequestStatus.QUEUED,
        prompt,
        modelName: options?.modelName,
        temperature: options?.temperature,
        maxTokens: options?.maxTokens,
        systemInstruction: options?.systemInstruction,
        createdAt: Date.now(),
        resolve,
        reject,
      };

      // Add to queue
      this.queue.push(request);
      this.requestCache.set(cacheKey, request);

      // Sort queue by priority
      this.queue.sort((a, b) => a.priority - b.priority);

      logger.info(
        {
          requestId: id,
          priority,
          queueLength: this.queue.length,
          processing: this.processing.size,
        },
        "Request enqueued"
      );

      // Try to process queue
      this.processQueue();
    });
  }

  /**
   * Process queued requests
   */
  private processQueue(): void {
    // Check if we can process more requests
    while (this.processing.size < this.maxConcurrent && this.queue.length > 0) {
      const request = this.queue.shift();
      if (!request) break;

      this.processing.add(request.id);
      request.status = RequestStatus.PROCESSING;
      request.startedAt = Date.now();

      logger.debug(
        {
          requestId: request.id,
          priority: request.priority,
          queueLength: this.queue.length,
          processing: this.processing.size,
        },
        "Processing request from queue"
      );
    }
  }

  /**
   * Mark request as completed
   */
  public completeRequest<T>(id: string, result: T): void {
    this.processing.delete(id);

    // Find request in cache
    const request = Array.from(this.requestCache.values()).find(
      (r) => r.id === id
    );
    if (request) {
      request.status = RequestStatus.COMPLETED;
      request.completedAt = Date.now();
      request.result = result;
      request.resolve(result);

      const duration = request.completedAt - request.createdAt;
      logger.info(
        {
          requestId: id,
          duration,
          queueLength: this.queue.length,
          processing: this.processing.size,
        },
        "Request completed"
      );
    }

    // Process next request
    this.processQueue();
  }

  /**
   * Mark request as failed
   */
  public failRequest(id: string, error: Error): void {
    this.processing.delete(id);

    // Find request in cache
    const request = Array.from(this.requestCache.values()).find(
      (r) => r.id === id
    );
    if (request) {
      request.status = RequestStatus.FAILED;
      request.completedAt = Date.now();
      request.error = error;
      request.reject(error);

      logger.error(
        {
          requestId: id,
          error: error.message,
          queueLength: this.queue.length,
          processing: this.processing.size,
        },
        "Request failed"
      );
    }

    // Process next request
    this.processQueue();
  }

  /**
   * Get cache key for deduplication
   */
  private getCacheKey(prompt: string, modelName?: string): string {
    const hash = this.simpleHash(prompt);
    return `${modelName || "default"}-${hash}`;
  }

  /**
   * Simple hash function for cache keys
   */
  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
  }

  /**
   * Get queue metrics
   */
  public getMetrics() {
    const now = Date.now();
    const completedRequests = Array.from(this.requestCache.values()).filter(
      (r) => r.status === RequestStatus.COMPLETED
    );
    const failedRequests = Array.from(this.requestCache.values()).filter(
      (r) => r.status === RequestStatus.FAILED
    );

    const avgWaitTime =
      completedRequests.length > 0
        ? completedRequests.reduce(
            (sum, r) => sum + ((r.startedAt || now) - r.createdAt),
            0
          ) / completedRequests.length
        : 0;

    const avgProcessingTime =
      completedRequests.length > 0
        ? completedRequests.reduce(
            (sum, r) => sum + ((r.completedAt || now) - (r.startedAt || now)),
            0
          ) / completedRequests.length
        : 0;

    return {
      queueLength: this.queue.length,
      processing: this.processing.size,
      completed: completedRequests.length,
      failed: failedRequests.length,
      successRate:
        completedRequests.length + failedRequests.length > 0
          ? completedRequests.length /
            (completedRequests.length + failedRequests.length)
          : 0,
      avgWaitTimeMs: Math.round(avgWaitTime),
      avgProcessingTimeMs: Math.round(avgProcessingTime),
    };
  }

  /**
   * Clear completed requests from cache (cleanup)
   */
  public cleanup(olderThanMs: number = 3600000): void {
    const now = Date.now();
    const toDelete: string[] = [];

    this.requestCache.forEach((request, key) => {
      if (
        request.status === RequestStatus.COMPLETED ||
        request.status === RequestStatus.FAILED
      ) {
        if (now - request.createdAt > olderThanMs) {
          toDelete.push(key);
        }
      }
    });

    toDelete.forEach((key) => this.requestCache.delete(key));

    if (toDelete.length > 0) {
      logger.debug(
        { cleaned: toDelete.length },
        "Cleaned up old requests from cache"
      );
    }
  }
}
