import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { logout } from '$lib/services/auth.service';

const SESSION_COOKIE_NAME = 'session_id';

export const load: PageServerLoad = async () => {
	// Redirect to home if accessed via GET
	redirect(303, '/');
};

export const actions: Actions = {
	default: async ({ cookies, locals }) => {
		const sessionId = cookies.get(SESSION_COOKIE_NAME);

		if (sessionId) {
			await logout(sessionId);
			cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
		}

		redirect(303, '/');
	}
};

