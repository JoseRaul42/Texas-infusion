/**
 * Authentication Service
 * Handles user registration, login, session management
 */

import { getInMemoryRepositories } from '$lib/repositories/repoFactory';
import { hashPassword, verifyPassword } from '$lib/utils/crypto';
import { getSessionExpiryDate } from '$lib/utils/dates';
import { logLogin, logFailedLogin, logLogout, logCreate } from './audit.service';
import type { AuthUser, Session, UserRole } from '$lib/models/types';

const repos = getInMemoryRepositories();

export interface LoginResult {
	success: boolean;
	user?: AuthUser;
	session?: Session;
	error?: string;
}

export interface RegisterResult {
	success: boolean;
	user?: AuthUser;
	error?: string;
}

/**
 * Authenticate a user with email and password
 */
export async function login(
	email: string,
	password: string,
	context?: { ipAddress?: string; userAgent?: string }
): Promise<LoginResult> {
	const user = await repos.authUser.findByEmail(email);

	if (!user) {
		await logFailedLogin(email, 'User not found', context);
		return { success: false, error: 'Invalid email or password' };
	}

	if (!user.isActive) {
		await logFailedLogin(email, 'Account disabled', context);
		return { success: false, error: 'Account is disabled' };
	}

	const isValid = await verifyPassword(password, user.passwordHash);
	if (!isValid) {
		await logFailedLogin(email, 'Invalid password', context);
		return { success: false, error: 'Invalid email or password' };
	}

	// Create session
	const expiresAt = getSessionExpiryDate();
	const session = await repos.session.create(user.id, expiresAt);

	await logLogin(user.id, user.role, context);

	return { success: true, user, session };
}

/**
 * Register a new user
 */
export async function register(
	email: string,
	password: string,
	role: UserRole = 'patient',
	context?: { ipAddress?: string; userAgent?: string }
): Promise<RegisterResult> {
	// Check if user already exists
	const existing = await repos.authUser.findByEmail(email);
	if (existing) {
		return { success: false, error: 'An account with this email already exists' };
	}

	// Hash password
	const passwordHash = await hashPassword(password);

	// Create user
	const user = await repos.authUser.create({
		email,
		passwordHash,
		role
	});

	await logCreate('user', user.id, {
		userId: user.id,
		role: user.role,
		...context
	});

	return { success: true, user };
}

/**
 * Validate a session and return the associated user
 */
export async function validateSession(sessionId: string): Promise<{
	valid: boolean;
	user?: AuthUser;
	session?: Session;
}> {
	const session = await repos.session.findById(sessionId);
	if (!session) {
		return { valid: false };
	}

	// Check expiration
	if (session.expiresAt < new Date()) {
		await repos.session.delete(session.id);
		return { valid: false };
	}

	const user = await repos.authUser.findById(session.userId);
	if (!user || !user.isActive) {
		return { valid: false };
	}

	return { valid: true, user, session };
}

/**
 * Logout - delete session
 */
export async function logout(sessionId: string): Promise<void> {
	const session = await repos.session.findById(sessionId);
	if (session) {
		const user = await repos.authUser.findById(session.userId);
		if (user) {
			await logLogout(user.id, user.role);
		}
		await repos.session.delete(sessionId);
	}
}

/**
 * Delete all sessions for a user (logout everywhere)
 */
export async function logoutAllSessions(userId: string): Promise<void> {
	const user = await repos.authUser.findById(userId);
	if (user) {
		await logLogout(user.id, user.role);
	}
	await repos.session.deleteByUserId(userId);
}

/**
 * Get user by ID
 */
export async function getUserById(id: string): Promise<AuthUser | null> {
	return repos.authUser.findById(id);
}

/**
 * Update user password
 */
export async function updatePassword(
	userId: string,
	newPassword: string
): Promise<boolean> {
	const passwordHash = await hashPassword(newPassword);
	const updated = await repos.authUser.update(userId, { passwordHash });
	return !!updated;
}

/**
 * Clean up expired sessions
 */
export async function cleanupExpiredSessions(): Promise<number> {
	return repos.session.deleteExpired();
}

