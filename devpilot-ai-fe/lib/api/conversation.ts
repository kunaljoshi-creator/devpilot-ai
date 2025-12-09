import { API_ENDPOINTS, handleApiResponse } from './config';
import { getToken } from './auth';

// Types
export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  metadata?: any;
  createdAt: string;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface ConversationWithMessages extends Conversation {
  messages: Message[];
  messageCount?: number;
}

export interface PaginatedConversations {
  conversations: ConversationWithMessages[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateConversationRequest {
  title?: string;
  firstMessage?: {
    role: 'user' | 'assistant';
    content: string;
    metadata?: any;
  };
}

export interface AddMessageRequest {
  role: 'user' | 'assistant';
  content: string;
  metadata?: any;
}

export interface UpdateConversationRequest {
  title: string;
}

export interface ListConversationsQuery {
  page?: number;
  limit?: number;
  search?: string;
}

/**
 * Get authentication headers
 */
function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

/**
 * Create a new conversation
 */
export async function createConversation(
  data: CreateConversationRequest
): Promise<ConversationWithMessages> {
  const response = await fetch(API_ENDPOINTS.CONVERSATIONS.CREATE, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  const result = await handleApiResponse<{ success: boolean; conversation: ConversationWithMessages }>(response);
  return result.conversation;
}

/**
 * List conversations with pagination
 */
export async function listConversations(
  query?: ListConversationsQuery
): Promise<PaginatedConversations> {
  const params = new URLSearchParams();
  if (query?.page) params.append('page', query.page.toString());
  if (query?.limit) params.append('limit', query.limit.toString());
  if (query?.search) params.append('search', query.search);

  const url = `${API_ENDPOINTS.CONVERSATIONS.LIST}${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: getHeaders(),
  });

  const result = await handleApiResponse<{ success: boolean; conversations: ConversationWithMessages[]; pagination: any }>(response);
  return {
    conversations: result.conversations,
    pagination: result.pagination,
  };
}

/**
 * Get conversation by ID
 */
export async function getConversation(id: string): Promise<ConversationWithMessages> {
  const response = await fetch(API_ENDPOINTS.CONVERSATIONS.GET(id), {
    method: 'GET',
    headers: getHeaders(),
  });

  const result = await handleApiResponse<{ success: boolean; conversation: ConversationWithMessages }>(response);
  return result.conversation;
}

/**
 * Add message to conversation
 */
export async function addMessage(
  conversationId: string,
  message: AddMessageRequest
): Promise<Message> {
  const response = await fetch(API_ENDPOINTS.CONVERSATIONS.ADD_MESSAGE(conversationId), {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(message),
  });

  const result = await handleApiResponse<{ success: boolean; message: Message }>(response);
  return result.message;
}

/**
 * Update conversation
 */
export async function updateConversation(
  id: string,
  data: UpdateConversationRequest
): Promise<Conversation> {
  const response = await fetch(API_ENDPOINTS.CONVERSATIONS.UPDATE(id), {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  const result = await handleApiResponse<{ success: boolean; conversation: Conversation }>(response);
  return result.conversation;
}

/**
 * Delete conversation
 */
export async function deleteConversation(id: string): Promise<void> {
  const response = await fetch(API_ENDPOINTS.CONVERSATIONS.DELETE(id), {
    method: 'DELETE',
    headers: getHeaders(),
  });

  await handleApiResponse<{ success: boolean; message: string }>(response);
}

/**
 * Search conversations
 */
export async function searchConversations(
  query: string,
  limit?: number
): Promise<ConversationWithMessages[]> {
  const params = new URLSearchParams();
  params.append('query', query);
  if (limit) params.append('limit', limit.toString());

  const response = await fetch(`${API_ENDPOINTS.CONVERSATIONS.SEARCH}?${params.toString()}`, {
    method: 'GET',
    headers: getHeaders(),
  });

  const result = await handleApiResponse<{ success: boolean; conversations: ConversationWithMessages[] }>(response);
  return result.conversations;
}
