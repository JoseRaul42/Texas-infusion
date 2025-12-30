import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	return {
		user: locals.user
			? {
					id: locals.user.id,
					email: locals.user.email,
					role: locals.user.role,
					isActive: locals.user.isActive,
					createdAt: locals.user.createdAt,
					updatedAt: locals.user.updatedAt,
					passwordHash: '' // Never send password hash to client
				}
			: undefined
	};
};

