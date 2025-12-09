import { Prisma } from "@prisma/client";

//CONVERSATION INTERFACE
export interface IConversation {
  id: string;
  userId: string;
  title: string;
  metadata?: Prisma.JsonValue;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

//MESSAGE INTERFACE
export interface IMessage {
  id: string;
  conversationId: string;
  role: string;
  content: string;
  metadata?: Prisma.JsonValue;
  createdAt: Date;
}

//CONVERSATION WITH MESSAGES
export interface IConversationWithMessages extends IConversation {
  messages: IMessage[];
  messageCount?: number;
}

//PAGINATED CONVERSATIONS RESPONSE
export interface IPaginatedConversations {
  conversations: IConversationWithMessages[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
