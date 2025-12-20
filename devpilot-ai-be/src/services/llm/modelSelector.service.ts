import { logger } from "../../utils/logger";
import { LLM_CONFIG } from "../../config";
import { CircuitBreaker } from "./circuitBreaker.service";

/**
 * Model priority levels
 */
export enum ModelPriority {
  PRIMARY = 1,
  SECONDARY = 2,
  TERTIARY = 3,
  FALLBACK = 4,
}

/**
 * Model configuration
 */
export interface ModelConfig {
  name: string;
  priority: ModelPriority;
  maxTokens: number;
  costPer1kTokens: number; // For cost tracking
  circuitBreaker: CircuitBreaker;
}

/**
 * Model Selector Service
 * Intelligently selects the best available model based on health and priority
 */
export class ModelSelector {
  private models: Map<string, ModelConfig> = new Map();
  private static instance: ModelSelector;

  private constructor() {
    this.initializeModels();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): ModelSelector {
    if (!ModelSelector.instance) {
      ModelSelector.instance = new ModelSelector();
    }
    return ModelSelector.instance;
  }

  /**
   * Initialize available models
   */
  private initializeModels(): void {
    // Primary model - fastest and newest
    this.models.set(LLM_CONFIG.primaryModel, {
      name: LLM_CONFIG.primaryModel,
      priority: ModelPriority.PRIMARY,
      maxTokens: 8192,
      costPer1kTokens: 0.0001, // Estimated
      circuitBreaker: new CircuitBreaker(LLM_CONFIG.primaryModel),
    });

    // Secondary model - stable and reliable
    this.models.set(LLM_CONFIG.secondaryModel, {
      name: LLM_CONFIG.secondaryModel,
      priority: ModelPriority.SECONDARY,
      maxTokens: 8192,
      costPer1kTokens: 0.0001,
      circuitBreaker: new CircuitBreaker(LLM_CONFIG.secondaryModel),
    });

    // Tertiary model - more capable but slower
    this.models.set(LLM_CONFIG.tertiaryModel, {
      name: LLM_CONFIG.tertiaryModel,
      priority: ModelPriority.TERTIARY,
      maxTokens: 8192,
      costPer1kTokens: 0.0005,
      circuitBreaker: new CircuitBreaker(LLM_CONFIG.tertiaryModel),
    });

    logger.info(
      { models: Array.from(this.models.keys()) },
      "Model selector initialized with available models"
    );
  }

  /**
   * Select the best available model
   */
  public selectModel(preferredModel?: string): ModelConfig | null {
    // If preferred model is specified and available, try it first
    if (preferredModel && this.models.has(preferredModel)) {
      const model = this.models.get(preferredModel)!;
      if (model.circuitBreaker.canExecute()) {
        logger.debug({ model: preferredModel }, "Using preferred model");
        return model;
      }
    }

    // Sort models by priority and select first available
    const sortedModels = Array.from(this.models.values()).sort(
      (a, b) => a.priority - b.priority
    );

    for (const model of sortedModels) {
      if (model.circuitBreaker.canExecute()) {
        logger.info(
          {
            selectedModel: model.name,
            priority: model.priority,
            state: model.circuitBreaker.getState(),
          },
          "Selected model for request"
        );
        return model;
      }
    }

    logger.error("No available models - all circuit breakers are open");
    return null;
  }

  /**
   * Record successful execution for a model
   */
  public recordSuccess(modelName: string): void {
    const model = this.models.get(modelName);
    if (model) {
      model.circuitBreaker.recordSuccess();
      logger.debug({ model: modelName }, "Recorded successful execution");
    }
  }

  /**
   * Record failed execution for a model
   */
  public recordFailure(modelName: string, error: any): void {
    const model = this.models.get(modelName);
    if (model) {
      model.circuitBreaker.recordFailure(error);
      logger.warn(
        {
          model: modelName,
          error: error.message,
          state: model.circuitBreaker.getState(),
        },
        "Recorded failed execution"
      );
    }
  }

  /**
   * Get model by name
   */
  public getModel(modelName: string): ModelConfig | undefined {
    return this.models.get(modelName);
  }

  /**
   * Get all models status
   */
  public getAllModelsStatus() {
    return Array.from(this.models.values()).map((model) => ({
      name: model.name,
      priority: model.priority,
      ...model.circuitBreaker.getStatus(),
    }));
  }

  /**
   * Reset all circuit breakers (for testing or manual intervention)
   */
  public resetAllCircuitBreakers(): void {
    logger.info("Resetting all circuit breakers");
    this.models.forEach((model) => {
      model.circuitBreaker.reset();
    });
  }

  /**
   * Check if any model is available
   */
  public hasAvailableModel(): boolean {
    return Array.from(this.models.values()).some((model) =>
      model.circuitBreaker.canExecute()
    );
  }
}
