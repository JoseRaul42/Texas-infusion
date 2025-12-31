import type { LayoutServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import { getDashboardStats } from '$lib/services/operations';
import { ROLE_PERMISSIONS, type OperationsRole } from '$lib/models/operations.types';

export const load: LayoutServerLoad = async ({ locals }) => {
	// Check authentication
	if (!locals.session?.user) {
		throw redirect(303, '/login?redirect=/app/operations');
	}

	const user = locals.session.user;

	// Map user role to operations role (default to viewer if not mapped)
	const roleMapping: Record<string, OperationsRole> = {
		admin: 'admin',
		ops_manager: 'ops_manager',
		pharmacist: 'pharmacist',
		nurse: 'nurse',
		auditor: 'auditor',
		viewer: 'viewer',
		patient: 'viewer' // Patients shouldn't access this, but fallback to viewer
	};

	const opsRole = roleMapping[user.role] || 'viewer';
	const permissions = ROLE_PERMISSIONS[opsRole];

	// Get dashboard stats
	const stats = await getDashboardStats();

	return {
		user: {
			id: user.id,
			name: `${user.firstName} ${user.lastName}`,
			email: user.email,
			role: opsRole
		},
		permissions,
		stats
	};
};

