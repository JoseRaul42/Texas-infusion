/**
 * Role-Based Access Control (RBAC) Service
 * Defines permissions and access control rules
 */

import type { UserRole } from '$lib/models/types';

/**
 * Route protection rules
 * Maps route patterns to required roles
 */
const routeProtection: Record<string, UserRole[]> = {
	// Patient portal - patients only
	'/app/patient': ['patient'],
	'/app/patient/intake': ['patient'],
	'/app/patient/appointments': ['patient'],
	'/app/patient/messages': ['patient'],
	'/app/patient/documents': ['patient'],

	// Nurse portal - nurses and admins
	'/app/nurse': ['nurse', 'admin'],
	'/app/nurse/visits': ['nurse', 'admin'],
	'/app/nurse/patients': ['nurse', 'admin'],
	'/app/nurse/schedule': ['nurse', 'admin'],

	// Admin portal - admins only
	'/app/admin': ['admin'],
	'/app/admin/referrals': ['admin'],
	'/app/admin/patients': ['admin'],
	'/app/admin/nurses': ['admin'],
	'/app/admin/authorizations': ['admin'],
	'/app/admin/audit': ['admin'],
	'/app/admin/compliance': ['admin'],
	'/app/admin/integrations': ['admin'],

	// Epic integration - admins only
	'/integrations/epic': ['admin'],
	'/app/admin/integrations/epic': ['admin']
};

/**
 * Check if a role has access to a specific route
 */
export function hasRouteAccess(role: UserRole, pathname: string): boolean {
	// Find the most specific matching route
	const sortedRoutes = Object.keys(routeProtection).sort((a, b) => b.length - a.length);

	for (const route of sortedRoutes) {
		if (pathname.startsWith(route)) {
			return routeProtection[route].includes(role);
		}
	}

	// If no specific rule, allow access (public routes)
	return true;
}

/**
 * Get required roles for a route
 */
export function getRequiredRoles(pathname: string): UserRole[] | null {
	const sortedRoutes = Object.keys(routeProtection).sort((a, b) => b.length - a.length);

	for (const route of sortedRoutes) {
		if (pathname.startsWith(route)) {
			return routeProtection[route];
		}
	}

	return null; // No protection required
}

/**
 * Check if route requires authentication
 */
export function requiresAuth(pathname: string): boolean {
	return pathname.startsWith('/app') || pathname.startsWith('/integrations');
}

/**
 * Permission types for fine-grained access control
 */
export type Permission =
	| 'patient:read'
	| 'patient:write'
	| 'patient:delete'
	| 'nurse:read'
	| 'nurse:write'
	| 'nurse:delete'
	| 'visit:read'
	| 'visit:write'
	| 'visit:delete'
	| 'referral:read'
	| 'referral:write'
	| 'referral:triage'
	| 'audit:read'
	| 'compliance:read'
	| 'compliance:write'
	| 'epic:read'
	| 'epic:write';

/**
 * Role to permissions mapping
 */
const rolePermissions: Record<UserRole, Permission[]> = {
	patient: [
		'patient:read' // Own data only
	],
	nurse: [
		'patient:read',
		'visit:read',
		'visit:write',
		'referral:read'
	],
	admin: [
		'patient:read',
		'patient:write',
		'patient:delete',
		'nurse:read',
		'nurse:write',
		'nurse:delete',
		'visit:read',
		'visit:write',
		'visit:delete',
		'referral:read',
		'referral:write',
		'referral:triage',
		'audit:read',
		'compliance:read',
		'compliance:write',
		'epic:read',
		'epic:write'
	],
	referrer: [
		'referral:write' // Can submit referrals
	]
};

/**
 * Check if a role has a specific permission
 */
export function hasPermission(role: UserRole, permission: Permission): boolean {
	return rolePermissions[role]?.includes(permission) ?? false;
}

/**
 * Get all permissions for a role
 */
export function getPermissions(role: UserRole): Permission[] {
	return rolePermissions[role] || [];
}

/**
 * Get the default redirect path for a role after login
 */
export function getDefaultRedirectPath(role: UserRole): string {
	switch (role) {
		case 'patient':
			return '/app/patient';
		case 'nurse':
			return '/app/nurse';
		case 'admin':
			return '/app/admin';
		case 'referrer':
			return '/referrals';
		default:
			return '/';
	}
}

/**
 * Role display names
 */
export const roleDisplayNames: Record<UserRole, string> = {
	patient: 'Patient',
	nurse: 'Nurse',
	admin: 'Administrator',
	referrer: 'Referring Provider'
};

/**
 * Get display name for a role
 */
export function getRoleDisplayName(role: UserRole): string {
	return roleDisplayNames[role] || role;
}

