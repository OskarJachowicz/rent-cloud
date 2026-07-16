import api from '../../../lib/axios';

export type ConversationDto = {
    propertyId: number;
    propertyTitle: string;
    withUserId: number;
    withUserName: string;
    lastMessageContent: string;
    lastMessageAt: string;
};

export type MessageDto = {
    id: number;
    senderId: number;
    receiverId: number;
    propertyId: number;
    content: string;
    sentAt: string;
};

export async function getConversations() {
    const response = await api.get<ConversationDto[]>('/messages/conversations');
    return response.data;
}

export async function getChatHistory(propertyId: number, withUserId: number) {
    const response = await api.get<MessageDto[]>(`/messages/property/${propertyId}/chat/${withUserId}`);
    return response.data;
}

export async function sendMessage(data: { receiverId: number; propertyId: number; content: string }) {
    const response = await api.post<MessageDto>('/messages', {
        id: null,
        senderId: null,
        receiverId: data.receiverId,
        propertyId: data.propertyId,
        content: data.content,
        sentAt: null,
    });

    return response.data;
}
