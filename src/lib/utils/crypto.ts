import { hash, compare } from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const SALT_ROUNDS = 12;

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
	return hash(password, SALT_ROUNDS);
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
	return compare(password, hashedPassword);
}

/**
 * Generate a UUID v4
 */
export function generateId(): string {
	return uuidv4();
}

/**
 * Generate a secure random session ID
 */
export function generateSessionId(): string {
	return uuidv4();
}

/**
 * Create a SHA-256 hash of a string (for file metadata, etc.)
 */
export async function sha256(data: string): Promise<string> {
	const encoder = new TextEncoder();
	const dataBuffer = encoder.encode(data);
	const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
	const hashArray = Array.from(new Uint8Array(hashBuffer));
	return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Generate a secure random string for tokens, etc.
 */
export function generateSecureToken(length: number = 32): string {
	const array = new Uint8Array(length);
	crypto.getRandomValues(array);
	return Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Alias for generateSecureToken for OAuth state/nonce
 */
export function generateRandomString(length: number = 32): string {
	return generateSecureToken(length);
}

