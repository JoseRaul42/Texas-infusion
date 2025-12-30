import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { loginSchema } from '$lib/utils/validators';
import { login } from '$lib/services/auth.service';
import { getDefaultRedirectPath } from '$lib/services/rbac.service';

const SESSION_COOKIE_NAME = 'session_id';

export const load: PageServerLoad = async ({ locals, url }) => {
	// If already logged in, redirect to appropriate portal
	if (locals.user) {
		const returnTo = url.searchParams.get('returnTo');
		if (returnTo) {
			redirect(303, returnTo);
		}
		redirect(303, getDefaultRedirectPath(locals.user.role));
	}
};

export const actions: Actions = {
	default: async ({ request, cookies, url, getClientAddress }) => {
		const formData = await request.formData();
		const email = formData.get('email') as string;
		const password = formData.get('password') as string;

		// Validate input
		const validation = loginSchema.safeParse({ email, password });
		if (!validation.success) {
			const errors: Record<string, string> = {};
			for (const issue of validation.error.issues) {
				errors[issue.path[0] as string] = issue.message;
			}
			return fail(400, { email, errors });
		}

		// Attempt login
		const result = await login(email, password, {
			ipAddress: getClientAddress(),
			userAgent: request.headers.get('user-agent') || undefined
		});

		if (!result.success || !result.session || !result.user) {
			return fail(401, { email, error: result.error || 'Invalid credentials' });
		}

		// Set session cookie
		cookies.set(SESSION_COOKIE_NAME, result.session.id, {
			path: '/',
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'lax',
			expires: result.session.expiresAt
		});

		// Redirect to return URL or default portal
		const returnTo = url.searchParams.get('returnTo');
		if (returnTo && returnTo.startsWith('/')) {
			redirect(303, returnTo);
		}

		redirect(303, getDefaultRedirectPath(result.user.role));
	}
};

