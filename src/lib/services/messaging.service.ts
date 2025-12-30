/**
 * Messaging Service
 * Handles secure messaging between patients and care team
 */

import { getInMemoryRepositories } from '$lib/repositories/repoFactory';
import { logCreate, type AuditContext } from './audit.service';
import type { MessageThread, Message, UserRole } from '$lib/models/types';

const repos = getInMemoryRepositories();

/**
 * Create a new message thread
 */
export async function createThread(
	patientId: string,
	subject: string,
	context?: AuditContext
): Promise<MessageThread> {
	const thread = await repos.message.createThread({ patientId, subject });
	await logCreate('messageThread', thread.id, context);
	return thread;
}

/**
 * Send a message
 */
export async function sendMessage(
	threadId: string,
	senderId: string,
	senderRole: UserRole,
	content: string,
	context?: AuditContext
): Promise<Message> {
	const message = await repos.message.createMessage({
		threadId,
		senderId,
		senderRole,
		content
	});
	await logCreate('message', message.id, context);
	return message;
}

/**
 * Get thread by ID
 */
export async function getThreadById(id: string): Promise<MessageThread | null> {
	return repos.message.findThreadById(id);
}

/**
 * Get all threads for a patient
 */
export async function getPatientThreads(patientId: string): Promise<MessageThread[]> {
	return repos.message.findThreadsByPatientId(patientId);
}

/**
 * Get messages in a thread
 */
export async function getThreadMessages(threadId: string): Promise<Message[]> {
	return repos.message.findMessagesByThreadId(threadId);
}

/**
 * Mark a message as read
 */
export async function markMessageAsRead(messageId: string): Promise<boolean> {
	return repos.message.markAsRead(messageId);
}

/**
 * Close a thread
 */
export async function closeThread(
	threadId: string,
	context?: AuditContext
): Promise<MessageThread | null> {
	const thread = await repos.message.updateThreadStatus(threadId, 'closed');
	return thread;
}

/**
 * Get unread message count for a patient
 */
export async function getUnreadCount(patientId: string): Promise<number> {
	const threads = await repos.message.findThreadsByPatientId(patientId);
	let count = 0;

	for (const thread of threads) {
		const messages = await repos.message.findMessagesByThreadId(thread.id);
		count += messages.filter((m) => !m.isRead && m.senderRole !== 'patient').length;
	}

	return count;
}

/**
 * Start a new conversation
 */
export async function startConversation(
	patientId: string,
	subject: string,
	initialMessage: string,
	senderId: string,
	senderRole: UserRole,
	context?: AuditContext
): Promise<{ thread: MessageThread; message: Message }> {
	const thread = await createThread(patientId, subject, context);
	const message = await sendMessage(thread.id, senderId, senderRole, initialMessage, context);
	return { thread, message };
}

