import { GoogleGenerativeAI } from "@google/generative-ai";
import { logger } from "../../utils/logger";
import { GEMINI_API_KEY, LLM_CONFIG } from "../../config";
import { ModelSelector } from "./modelSelector.service";
import { RequestPriority } from "./requestQueue.service";

/**
 * LLM Request State
 */
export interface LLMState {
  requestId: string;
  prompt: string;
  systemInstruction?: string;
  temperature: number;
  maxTokens: number;
  priority: RequestPriority;

  // Model selection
  selectedModel?: string;
  attemptedModels: string[];

  // Response
  response?: string;
  error?: Error;

  // Metadata
  startTime: number;
  retryCount: number;
  isValid: boolean;
}

/**
 * LLM Orchestrator - Simplified without LangGraph
 * Coordinates multi-agent workflow for LLM requests
 *
 * Note: LangGraph integration can be complex. This version uses a simpler
 * state machine approach that achieves the same goals.
 */
export class LLMOrchestrator {
  private modelSelector: ModelSelector;
  private static instance: LLMOrchestrator;

  private constructor() {
    this.modelSelector = ModelSelector.getInstance();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): LLMOrchestrator {
    if (!LLMOrchestrator.instance) {
      LLMOrchestrator.instance = new LLMOrchestrator();
    }
    return LLMOrchestrator.instance;
  }

  /**
   * Router Agent - Selects optimal model
   */
  private async routerAgent(state: LLMState): Promise<LLMState> {
    logger.debug(
      { requestId: state.requestId },
      "Router agent selecting model"
    );

    const model = this.modelSelector.selectModel(state.selectedModel);

    if (!model) {
      logger.error(
        { requestId: state.requestId },
        "No available models - all circuit breakers open"
      );
      return {
        ...state,
        error: new Error(
          "All LLM models are currently unavailable. Please try again later."
        ),
      };
    }

    logger.info(
      {
        requestId: state.requestId,
        selectedModel: model.name,
        priority: model.priority,
      },
      "Model selected by router"
    );

    return {
      ...state,
      selectedModel: model.name,
      attemptedModels: [...state.attemptedModels, model.name],
    };
  }

  /**
   * Generator Agent - Executes LLM request
   */
  private async generatorAgent(state: LLMState): Promise<LLMState> {
    if (!state.selectedModel) {
      return { ...state, error: new Error("No model selected") };
    }

    logger.info(
      {
        requestId: state.requestId,
        model: state.selectedModel,
        promptLength: state.prompt.length,
      },
      "Generator agent executing request"
    );

    try {
      // Create timeout promise
      const timeoutMs = LLM_CONFIG.requestTimeoutMs;
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(
          () => reject(new Error(`Request timeout after ${timeoutMs}ms`)),
          timeoutMs
        );
      });

      // Execute LLM request with timeout
      const responsePromise = this.executeLLMRequest(
        state.prompt,
        state.selectedModel,
        state.systemInstruction,
        state.temperature,
        state.maxTokens
      );

      const response = await Promise.race([responsePromise, timeoutPromise]);

      // Record success
      this.modelSelector.recordSuccess(state.selectedModel);

      logger.info(
        {
          requestId: state.requestId,
          model: state.selectedModel,
          responseLength: response.length,
        },
        "Generator agent completed successfully"
      );

      return { ...state, response, error: undefined };
    } catch (error: any) {
      logger.error(
        {
          requestId: state.requestId,
          model: state.selectedModel,
          error: error.message,
        },
        "Generator agent failed"
      );

      // Record failure
      this.modelSelector.recordFailure(state.selectedModel, error);

      return {
        ...state,
        error,
        retryCount: state.retryCount + 1,
      };
    }
  }

  /**
   * Validator Agent - Validates response quality
   */
  private async validatorAgent(state: LLMState): Promise<LLMState> {
    if (!state.response) {
      return { ...state, isValid: false };
    }

    logger.debug(
      { requestId: state.requestId },
      "Validator agent checking response"
    );

    // Basic validation rules
    const isValid =
      state.response.trim().length > 100 && // Minimum length
      !state.response.includes("Error:") && // No error messages
      !state.response.includes("I cannot") && // No refusals
      state.response.length < 100000; // Maximum length

    logger.info(
      {
        requestId: state.requestId,
        isValid,
        responseLength: state.response.length,
      },
      "Validator agent completed"
    );

    return { ...state, isValid };
  }

  /**
   * Fallback Agent - Handles failures and selects alternative models
   */
  private async fallbackAgent(state: LLMState): Promise<LLMState> {
    logger.warn(
      {
        requestId: state.requestId,
        retryCount: state.retryCount,
        attemptedModels: state.attemptedModels,
      },
      "Fallback agent selecting alternative model"
    );

    // Try to select a different model
    const availableModels = this.modelSelector.getAllModelsStatus();
    const nextModel = availableModels.find(
      (m) => m.isAvailable && !state.attemptedModels.includes(m.name)
    );

    if (!nextModel) {
      logger.error(
        { requestId: state.requestId },
        "No fallback models available"
      );
      return {
        ...state,
        error: new Error(
          "All fallback models exhausted. Please try again later."
        ),
      };
    }

    logger.info(
      {
        requestId: state.requestId,
        fallbackModel: nextModel.name,
      },
      "Fallback agent selected alternative model"
    );

    return {
      ...state,
      selectedModel: nextModel.name,
      attemptedModels: [...state.attemptedModels, nextModel.name],
      error: undefined, // Clear previous error
    };
  }

  /**
   * Execute LLM request using Google Generative AI
   */
  private async executeLLMRequest(
    prompt: string,
    modelName: string,
    systemInstruction?: string,
    temperature: number = 0.7,
    maxTokens: number = 8192
  ): Promise<string> {
    const apiKey = GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    const modelConfig: any = { model: modelName };
    if (systemInstruction) {
      modelConfig.systemInstruction = systemInstruction;
    }

    const model = genAI.getGenerativeModel(modelConfig);

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature,
        maxOutputTokens: maxTokens,
      },
    });

    const response = result.response;
    return response.text();
  }

  /**
   * Execute workflow - State machine approach
   */
  private async executeWorkflow(state: LLMState): Promise<LLMState> {
    let currentState = state;
    const maxIterations = 10; // Prevent infinite loops
    let iterations = 0;

    while (iterations < maxIterations) {
      iterations++;

      // Router: Select model if not selected
      if (!currentState.selectedModel || currentState.error) {
        currentState = await this.routerAgent(currentState);
        if (currentState.error && currentState.retryCount >= 3) {
          break; // Max retries reached
        }
        if (!currentState.selectedModel) {
          break; // No models available
        }
      }

      // Generator: Execute request
      if (currentState.selectedModel && !currentState.response) {
        currentState = await this.generatorAgent(currentState);
        if (currentState.error) {
          // Try fallback
          if (currentState.retryCount < 3) {
            currentState = await this.fallbackAgent(currentState);
            continue; // Retry with new model
          } else {
            break; // Max retries reached
          }
        }
      }

      // Validator: Check response quality
      if (currentState.response && !currentState.isValid) {
        currentState = await this.validatorAgent(currentState);
        if (!currentState.isValid && currentState.retryCount < 3) {
          // Try fallback for better response
          currentState = await this.fallbackAgent(currentState);
          currentState = { ...currentState, response: undefined }; // Clear invalid response
          continue; // Retry with new model
        }
      }

      // Success condition
      if (currentState.response && currentState.isValid) {
        break;
      }

      // Failure condition
      if (currentState.error || currentState.retryCount >= 3) {
        break;
      }
    }

    return currentState;
  }

  /**
   * Generate text using orchestrator
   */
  public async generateText(
    requestId: string,
    prompt: string,
    systemInstruction?: string,
    temperature: number = 0.7,
    maxTokens: number = 8192,
    priority: RequestPriority = RequestPriority.NORMAL
  ): Promise<string> {
    logger.info(
      {
        requestId,
        promptLength: prompt.length,
        priority,
      },
      "Orchestrator received request"
    );

    // Create initial state
    const initialState: LLMState = {
      requestId,
      prompt,
      systemInstruction,
      temperature,
      maxTokens,
      priority,
      attemptedModels: [],
      startTime: Date.now(),
      retryCount: 0,
      isValid: false,
    };

    try {
      // Execute workflow
      const finalState = await this.executeWorkflow(initialState);

      if (finalState.error) {
        throw finalState.error;
      }

      if (!finalState.response) {
        throw new Error("No response generated");
      }

      const duration = Date.now() - finalState.startTime;
      logger.info(
        {
          requestId,
          duration,
          model: finalState.selectedModel,
          retries: finalState.retryCount,
        },
        "Orchestrator completed successfully"
      );

      return finalState.response;
    } catch (error: any) {
      logger.error(
        {
          requestId,
          error: error.message,
        },
        "Orchestrator failed"
      );
      throw error;
    }
  }

  /**
   * Get orchestrator metrics
   */
  public getMetrics() {
    return {
      models: this.modelSelector.getAllModelsStatus(),
    };
  }
}
