import prisma from "@/db/prisma.client";
import { logger } from "@/utils/logger";
import { NotFoundException, BadRequestException } from "@/exceptions";
import {
  IConversation,
  IMessage,
  IConversationWithMessages,
  IPaginatedConversations,
} from "@/interfaces/conversation.interface";
import { Prisma } from "@prisma/client";

export class ConversationService {
  //CREATE CONVERSATION
  public async createConversation(
    userId: string,
    title?: string,
    firstMessage?: {
      role: string;
      content: string;
      metadata?: Prisma.JsonValue;
    }
  ): Promise<IConversationWithMessages> {
    try {
      const conversation = await prisma.conversation.create({
        data: {
          userId,
          title: title || "New Conversation",
          messages: firstMessage
            ? {
                create: {
                  role: firstMessage.role,
                  content: firstMessage.content,
                  metadata: firstMessage.metadata as Prisma.InputJsonValue,
                },
              }
            : undefined,
        },
        include: {
          messages: {
            orderBy: { createdAt: "asc" },
          },
        },
      });

      logger.info(
        { conversationId: conversation.id, userId },
        "Conversation created"
      );

      return conversation as IConversationWithMessages;
    } catch (error) {
      logger.error({ error, userId }, "Failed to create conversation");
      throw new BadRequestException("Failed to create conversation");
    }
  }

  //LIST CONVERSATIONS
  public async listConversations(
    userId: string,
    page: number = 1,
    limit: number = 10,
    search?: string
  ): Promise<IPaginatedConversations> {
    try {
      const skip = (page - 1) * limit;

      const where: Prisma.ConversationWhereInput = {
        userId,
        deletedAt: null,
        ...(search && {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            {
              messages: {
                some: {
                  content: { contains: search, mode: "insensitive" },
                },
              },
            },
          ],
        }),
      };

      const [conversations, total] = await Promise.all([
        prisma.conversation.findMany({
          where,
          include: {
            messages: {
              orderBy: { createdAt: "asc" },
            },
            _count: {
              select: { messages: true },
            },
          },
          orderBy: { updatedAt: "desc" },
          skip,
          take: limit,
        }),
        prisma.conversation.count({ where }),
      ]);

      const conversationsWithCount = conversations.map((conv) => ({
        ...conv,
        messageCount: conv._count.messages,
        _count: undefined,
      })) as unknown as IConversationWithMessages[];

      return {
        conversations: conversationsWithCount,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error({ error, userId }, "Failed to list conversations");
      throw new BadRequestException("Failed to list conversations");
    }
  }

  //GET CONVERSATION BY ID
  public async getConversationById(
    conversationId: string,
    userId: string
  ): Promise<IConversationWithMessages> {
    try {
      const conversation = await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          userId,
          deletedAt: null,
        },
        include: {
          messages: {
            orderBy: { createdAt: "asc" },
          },
        },
      });

      if (!conversation) {
        throw new NotFoundException("Conversation not found");
      }

      return conversation as IConversationWithMessages;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      logger.error(
        { error, conversationId, userId },
        "Failed to get conversation"
      );
      throw new BadRequestException("Failed to get conversation");
    }
  }

  //ADD MESSAGE
  public async addMessage(
    conversationId: string,
    userId: string,
    role: string,
    content: string,
    metadata?: Prisma.JsonValue
  ): Promise<IMessage> {
    try {
      // VERIFY CONVERSATION OWNERSHIP
      const conversation = await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          userId,
          deletedAt: null,
        },
      });

      if (!conversation) {
        throw new NotFoundException("Conversation not found");
      }

      // CREATE MESSAGE AND UPDATE CONVERSATION
      const [message] = await prisma.$transaction([
        prisma.message.create({
          data: {
            conversationId,
            role,
            content,
            metadata: metadata as Prisma.InputJsonValue,
          },
        }),
        prisma.conversation.update({
          where: { id: conversationId },
          data: { updatedAt: new Date() },
        }),
      ]);

      logger.info({ messageId: message.id, conversationId }, "Message added");

      return message as IMessage;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      logger.error({ error, conversationId, userId }, "Failed to add message");
      throw new BadRequestException("Failed to add message");
    }
  }

  //UPDATE CONVERSATION
  public async updateConversation(
    conversationId: string,
    userId: string,
    title: string
  ): Promise<IConversation> {
    try {
      // VERIFY OWNERSHIP
      const existing = await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          userId,
          deletedAt: null,
        },
      });

      if (!existing) {
        throw new NotFoundException("Conversation not found");
      }

      const conversation = await prisma.conversation.update({
        where: { id: conversationId },
        data: { title },
      });

      logger.info({ conversationId, userId }, "Conversation updated");

      return conversation as IConversation;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      logger.error(
        { error, conversationId, userId },
        "Failed to update conversation"
      );
      throw new BadRequestException("Failed to update conversation");
    }
  }

  //DELETE CONVERSATION (SOFT DELETE)
  public async deleteConversation(
    conversationId: string,
    userId: string
  ): Promise<void> {
    try {
      // VERIFY OWNERSHIP
      const existing = await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          userId,
          deletedAt: null,
        },
      });

      if (!existing) {
        throw new NotFoundException("Conversation not found");
      }

      await prisma.conversation.update({
        where: { id: conversationId },
        data: { deletedAt: new Date() },
      });

      logger.info({ conversationId, userId }, "Conversation deleted");
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      logger.error(
        { error, conversationId, userId },
        "Failed to delete conversation"
      );
      throw new BadRequestException("Failed to delete conversation");
    }
  }

  //SEARCH CONVERSATIONS
  public async searchConversations(
    userId: string,
    query: string,
    limit: number = 20
  ): Promise<IConversationWithMessages[]> {
    try {
      const conversations = await prisma.conversation.findMany({
        where: {
          userId,
          deletedAt: null,
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            {
              messages: {
                some: {
                  content: { contains: query, mode: "insensitive" },
                },
              },
            },
          ],
        },
        include: {
          messages: {
            orderBy: { createdAt: "asc" },
          },
        },
        orderBy: { updatedAt: "desc" },
        take: limit,
      });

      return conversations as IConversationWithMessages[];
    } catch (error) {
      logger.error({ error, userId, query }, "Failed to search conversations");
      throw new BadRequestException("Failed to search conversations");
    }
  }
}
