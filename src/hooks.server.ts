import { redirect, type Handle } from '@sveltejs/kit';
import { validateSession } from '$lib/services/auth.service';
import { requiresAuth, hasRouteAccess, getRequiredRoles, getDefaultRedirectPath } from '$lib/services/rbac.service';
import { logAccessDenied } from '$lib/services/audit.service';

const SESSION_COOKIE_NAME = 'session_id';

export const handle: Handle = async ({ event, resolve }) => {
	// Get session from cookie
	const sessionId = event.cookies.get(SESSION_COOKIE_NAME);

	if (sessionId) {
		const { valid, user, session } = await validateSession(sessionId);

		if (valid && user && session) {
			event.locals.user = user;
			event.locals.sessionId = sessionId;
		} else {
			// Invalid session, clear cookie
			event.cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
		}
	}

	const pathname = event.url.pathname;

	// Check if route requires authentication
	if (requiresAuth(pathname)) {
		if (!event.locals.user) {
			// Redirect to login with return URL
			const returnTo = encodeURIComponent(pathname + event.url.search);
			redirect(303, `/login?returnTo=${returnTo}`);
		}

		// Check RBAC permissions
		const hasAccess = hasRouteAccess(event.locals.user.role, pathname);

		if (!hasAccess) {
			// Log access denied attempt
			const requiredRoles = getRequiredRoles(pathname);
			await logAccessDenied(pathname, requiredRoles?.[0] || 'admin', {
				userId: event.locals.user.id,
				role: event.locals.user.role,
				ipAddress: event.getClientAddress(),
				userAgent: event.request.headers.get('user-agent') || undefined
			});

			// Redirect to their appropriate portal
			const redirectPath = getDefaultRedirectPath(event.locals.user.role);
			redirect(303, redirectPath);
		}
	}

	// Handle logout redirect
	if (pathname === '/logout' && event.locals.user) {
		// This will be handled by the logout action
	}

	const response = await resolve(event);

	return response;
};

