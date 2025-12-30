import { generateId } from '$lib/utils/crypto';
import type { MessageThread, Message } from '$lib/models/types';
import type { MessageRepository, CreateMessageThreadInput, CreateMessageInput } from '../interfaces';

// In-memory storage
const threads: Map<string, MessageThread> = new Map();
const messages: Map<string, Message> = new Map();

export const messageRepo: MessageRepository = {
	async findThreadById(id: string): Promise<MessageThread | null> {
		return threads.get(id) || null;
	},

	async findThreadsByPatientId(patientId: string): Promise<MessageThread[]> {
		return Array.from(threads.values())
			.filter((t) => t.patientId === patientId)
			.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
	},

	async createThread(data: CreateMessageThreadInput): Promise<MessageThread> {
		const now = new Date();
		const thread: MessageThread = {
			id: generateId(),
			patientId: data.patientId,
			subject: data.subject,
			status: 'open',
			createdAt: now,
			updatedAt: now
		};
		threads.set(thread.id, thread);
		return thread;
	},

	async updateThreadStatus(
		id: string,
		status: MessageThread['status']
	): Promise<MessageThread | null> {
		const thread = threads.get(id);
		if (!thread) return null;

		const updated: MessageThread = {
			...thread,
			status,
			updatedAt: new Date()
		};
		threads.set(id, updated);
		return updated;
	},

	async findMessagesByThreadId(threadId: string): Promise<Message[]> {
		return Array.from(messages.values())
			.filter((m) => m.threadId === threadId)
			.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
	},

	async createMessage(data: CreateMessageInput): Promise<Message> {
		const now = new Date();
		const message: Message = {
			id: generateId(),
			threadId: data.threadId,
			senderId: data.senderId,
			senderRole: data.senderRole,
			content: data.content,
			isRead: false,
			createdAt: now
		};
		messages.set(message.id, message);

		// Update thread's updatedAt
		const thread = threads.get(data.threadId);
		if (thread) {
			threads.set(data.threadId, { ...thread, updatedAt: now });
		}

		return message;
	},

	async markAsRead(messageId: string): Promise<boolean> {
		const message = messages.get(messageId);
		if (!message) return false;

		messages.set(messageId, { ...message, isRead: true });
		return true;
	}
};

export function resetMessages(): void {
	threads.clear();
	messages.clear();
}

