import { Router } from "express";
import { Routes } from "@/interfaces/routes.interface";
import { ConversationController } from "../controllers/conversation.controller";
import { ZodValidationMiddleware } from "../middleware/zodValidation.middleware";
import { AuthMiddleware } from "../middleware/auth.middleware";
import { generalRateLimiter } from "../middleware/rateLimiter";
import {
  CreateConversationSchema,
  AddMessageSchema,
  UpdateConversationSchema,
  ConversationIdSchema,
  ListConversationsQuerySchema,
  SearchConversationsSchema,
} from "../schemas/conversation.schema";

export class ConversationRoute implements Routes {
  public path = "/api/conversations";
  public router = Router();
  private conversationController = new ConversationController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    //CREATE CONVERSATION
    this.router.post(
      `${this.path}`,
      AuthMiddleware,
      generalRateLimiter,
      ZodValidationMiddleware(CreateConversationSchema, "body"),
      this.conversationController.createConversation
    );

    //LIST CONVERSATIONS
    this.router.get(
      `${this.path}`,
      AuthMiddleware,
      generalRateLimiter,
      ZodValidationMiddleware(ListConversationsQuerySchema, "query"),
      this.conversationController.listConversations
    );

    //SEARCH CONVERSATIONS
    this.router.get(
      `${this.path}/search`,
      AuthMiddleware,
      generalRateLimiter,
      ZodValidationMiddleware(SearchConversationsSchema, "query"),
      this.conversationController.searchConversations
    );

    //GET CONVERSATION BY ID
    this.router.get(
      `${this.path}/:id`,
      AuthMiddleware,
      generalRateLimiter,
      ZodValidationMiddleware(ConversationIdSchema, "params"),
      this.conversationController.getConversation
    );

    //ADD MESSAGE TO CONVERSATION
    this.router.post(
      `${this.path}/:id/messages`,
      AuthMiddleware,
      generalRateLimiter,
      ZodValidationMiddleware(ConversationIdSchema, "params"),
      ZodValidationMiddleware(AddMessageSchema, "body"),
      this.conversationController.addMessage
    );

    //UPDATE CONVERSATION
    this.router.put(
      `${this.path}/:id`,
      AuthMiddleware,
      generalRateLimiter,
      ZodValidationMiddleware(ConversationIdSchema, "params"),
      ZodValidationMiddleware(UpdateConversationSchema, "body"),
      this.conversationController.updateConversation
    );

    //DELETE CONVERSATION
    this.router.delete(
      `${this.path}/:id`,
      AuthMiddleware,
      generalRateLimiter,
      ZodValidationMiddleware(ConversationIdSchema, "params"),
      this.conversationController.deleteConversation
    );
  }
}
