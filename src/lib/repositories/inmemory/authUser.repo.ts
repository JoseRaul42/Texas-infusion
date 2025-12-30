import { generateId } from '$lib/utils/crypto';
import type { AuthUser } from '$lib/models/types';
import type { AuthUserRepository, CreateAuthUserInput } from '../interfaces';

// In-memory storage
const users: Map<string, AuthUser> = new Map();

// Seed demo users on first import
function seedDemoUsers() {
	if (users.size > 0) return;

	// Demo admin user (password: Admin123!)
	const adminUser: AuthUser = {
		id: 'demo-admin-001',
		email: 'admin@texasinfusion.example',
		passwordHash: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.V2zPBKL5HqMO0i',
		role: 'admin',
		isActive: true,
		createdAt: new Date(),
		updatedAt: new Date()
	};

	// Demo nurse user (password: Nurse123!)
	const nurseUser: AuthUser = {
		id: 'demo-nurse-001',
		email: 'nurse@texasinfusion.example',
		passwordHash: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.V2zPBKL5HqMO0i',
		role: 'nurse',
		isActive: true,
		createdAt: new Date(),
		updatedAt: new Date()
	};

	// Demo patient user (password: Patient123!)
	const patientUser: AuthUser = {
		id: 'demo-patient-001',
		email: 'patient@texasinfusion.example',
		passwordHash: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.V2zPBKL5HqMO0i',
		role: 'patient',
		isActive: true,
		createdAt: new Date(),
		updatedAt: new Date()
	};

	users.set(adminUser.id, adminUser);
	users.set(nurseUser.id, nurseUser);
	users.set(patientUser.id, patientUser);
}

// Initialize demo data
seedDemoUsers();

export const authUserRepo: AuthUserRepository = {
	async findById(id: string): Promise<AuthUser | null> {
		return users.get(id) || null;
	},

	async findByEmail(email: string): Promise<AuthUser | null> {
		for (const user of users.values()) {
			if (user.email.toLowerCase() === email.toLowerCase()) {
				return user;
			}
		}
		return null;
	},

	async create(data: CreateAuthUserInput): Promise<AuthUser> {
		const now = new Date();
		const user: AuthUser = {
			id: generateId(),
			email: data.email.toLowerCase(),
			passwordHash: data.passwordHash,
			role: data.role,
			isActive: true,
			createdAt: now,
			updatedAt: now
		};
		users.set(user.id, user);
		return user;
	},

	async update(id: string, data: Partial<AuthUser>): Promise<AuthUser | null> {
		const user = users.get(id);
		if (!user) return null;

		const updated: AuthUser = {
			...user,
			...data,
			id: user.id, // Prevent ID changes
			updatedAt: new Date()
		};
		users.set(id, updated);
		return updated;
	},

	async delete(id: string): Promise<boolean> {
		return users.delete(id);
	}
};

// Export reset function for dev/testing
export function resetAuthUsers(): void {
	users.clear();
	seedDemoUsers();
}

