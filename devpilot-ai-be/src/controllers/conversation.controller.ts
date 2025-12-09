import { Request, Response, NextFunction } from "express";
import { ConversationService } from "../services/conversation.service";
import { generateChatResponse, streamChatResponse } from "../services/chat.service";
import { logger } from "../utils/logger";
import {
  CreateConversationInput,
  AddMessageInput,
  UpdateConversationInput,
  ListConversationsQueryInput,
  SearchConversationsInput,
} from "../schemas/conversation.schema";

export class ConversationController {
  private conversationService = new ConversationService();

  //CREATE CONVERSATION
  public createConversation = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!request.user) {
        logger.error("createConversation called without user in request");
        throw new Error("User not authenticated");
      }

      const userId = request.user.id;
      const { title, firstMessage } = request.body as CreateConversationInput;

      logger.info({ userId }, "Creating conversation");

      const conversation = await this.conversationService.createConversation(
        userId,
        title,
        firstMessage
      );

      response.status(201).json({
        message: "Conversation created successfully",
        conversation,
      });
    } catch (error) {
      next(error);
    }
  };

  //LIST CONVERSATIONS
  public listConversations = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!request.user) {
        logger.error("listConversations called without user in request");
        throw new Error("User not authenticated");
      }

      const userId = request.user.id;
      const { page, limit, search } =
        request.query as unknown as ListConversationsQueryInput;

      logger.info({ userId, page, limit }, "Listing conversations");

      const result = await this.conversationService.listConversations(
        userId,
        page,
        limit,
        search
      );

      response.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  //GET CONVERSATION
  public getConversation = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!request.user) {
        logger.error("getConversation called without user in request");
        throw new Error("User not authenticated");
      }

      const userId = request.user.id;
      const { id } = request.params;

      logger.info({ userId, conversationId: id }, "Getting conversation");

      const conversation = await this.conversationService.getConversationById(
        id,
        userId
      );

      response.status(200).json({
        conversation,
      });
    } catch (error) {
      next(error);
    }
  };

  //ADD MESSAGE
  public addMessage = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!request.user) {
        logger.error("addMessage called without user in request");
        throw new Error("User not authenticated");
      }

      const userId = request.user.id;
      const { id } = request.params;
      const { role, content, metadata } = request.body as AddMessageInput;

      logger.info({ userId, conversationId: id }, "Adding message");

      const messageData = await this.conversationService.addMessage(
        id,
        userId,
        role,
        content,
        metadata
      );

      // If user message, generate AI response
      if (role === "user") {
        try {
          const conversation = await this.conversationService.getConversationById(id, userId);
          const aiResponse = await generateChatResponse(conversation.messages, userId);
          
          // Save AI response
          const aiMessage = await this.conversationService.addMessage(
            id,
            userId,
            "assistant",
            aiResponse
          );

          response.status(201).json({
            message: "Message added successfully",
            messageData,
            aiResponse: aiMessage,
          });
        } catch (aiError: any) {
          logger.error({ error: aiError }, "Failed to generate AI response");
          // Still return user message even if AI fails
          response.status(201).json({
            message: "Message added successfully",
            messageData,
            aiError: aiError.message,
          });
        }
      } else {
        response.status(201).json({
          message: "Message added successfully",
          messageData,
        });
      }
    } catch (error) {
      next(error);
    }
  };

  //STREAM AI RESPONSE
  public streamAIResponse = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!request.user) {
        logger.error("streamAIResponse called without user in request");
        throw new Error("User not authenticated");
      }

      const userId = request.user.id;
      const { id } = request.params;

      // Get conversation with messages
      const conversation = await this.conversationService.getConversationById(id, userId);

      // SET UP SSE HEADERS
      response.setHeader("Content-Type", "text/event-stream");
      response.setHeader("Cache-Control", "no-cache");
      response.setHeader("Connection", "keep-alive");
      response.setHeader("X-Accel-Buffering", "no");

      // SEND INITIAL CONNECTION MESSAGE
      response.write(
        `data: ${JSON.stringify({
          type: "connected",
          message: "Streaming started",
        })}\n\n`
      );

      try {
        let fullResponse = "";
        for await (const chunk of streamChatResponse(conversation.messages, userId)) {
          fullResponse += chunk;
          response.write(
            `data: ${JSON.stringify({
              type: "chunk",
              data: chunk,
              fullResponse: fullResponse,
            })}\n\n`
          );

          if (typeof (response as any).flush === "function") {
            (response as any).flush();
          }
        }

        // Save AI response to database
        const aiMessage = await this.conversationService.addMessage(
          id,
          userId,
          "assistant",
          fullResponse
        );

        // Send complete message
        response.write(
          `data: ${JSON.stringify({
            type: "complete",
            message: aiMessage,
          })}\n\n`
        );
      } catch (streamError: any) {
        logger.error({ error: streamError }, "Error during streaming");
        response.write(
          `data: ${JSON.stringify({
            type: "error",
            message: streamError.message || "Streaming error occurred",
          })}\n\n`
        );
      }

      // CLOSE THE STREAM
      response.write(
        `data: ${JSON.stringify({
          type: "closed",
          message: "Stream ended",
        })}\n\n`
      );
      response.end();
    } catch (error) {
      if (!response.headersSent) {
        next(error);
      } else {
        const errorEvent = {
          type: "error",
          message: error instanceof Error ? error.message : "Unknown error",
        };
        response.write(`data: ${JSON.stringify(errorEvent)}\n\n`);
        response.end();
      }
    }
  };

  //UPDATE CONVERSATION
  public updateConversation = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!request.user) {
        logger.error("updateConversation called without user in request");
        throw new Error("User not authenticated");
      }

      const userId = request.user.id;
      const { id } = request.params;
      const { title } = request.body as UpdateConversationInput;

      logger.info({ userId, conversationId: id }, "Updating conversation");

      const conversation = await this.conversationService.updateConversation(
        id,
        userId,
        title
      );

      response.status(200).json({
        message: "Conversation updated successfully",
        conversation,
      });
    } catch (error) {
      next(error);
    }
  };

  //DELETE CONVERSATION
  public deleteConversation = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!request.user) {
        logger.error("deleteConversation called without user in request");
        throw new Error("User not authenticated");
      }

      const userId = request.user.id;
      const { id } = request.params;

      logger.info({ userId, conversationId: id }, "Deleting conversation");

      await this.conversationService.deleteConversation(id, userId);

      response.status(200).json({
        message: "Conversation deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  };

  //SEARCH CONVERSATIONS
  public searchConversations = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!request.user) {
        logger.error("searchConversations called without user in request");
        throw new Error("User not authenticated");
      }

      const userId = request.user.id;
      const { query, limit } =
        request.query as unknown as SearchConversationsInput;

      logger.info({ userId, query }, "Searching conversations");

      const conversations = await this.conversationService.searchConversations(
        userId,
        query,
        limit
      );

      response.status(200).json({
        conversations,
      });
    } catch (error) {
      next(error);
    }
  };
}
