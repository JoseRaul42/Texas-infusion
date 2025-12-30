import { redirect, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getAuthorizationUrl, isEpicEnabled } from '$lib/services/epic/epicAuth.service';
import { config } from '$lib/utils/env';

const DEFAULT_ORG_KEY = 'default';

export const GET: RequestHandler = async ({ cookies }) => {
	if (!isEpicEnabled()) {
		error(400, 'Epic integration is not enabled');
	}

	try {
		const { url, state } = await getAuthorizationUrl(DEFAULT_ORG_KEY);

		// Store state in cookie for verification on callback
		cookies.set('epic_oauth_state', state, {
			path: '/',
			httpOnly: true,
			secure: config.nodeEnv === 'production',
			maxAge: 60 * 10 // 10 minutes
		});

		redirect(302, url);
	} catch (err) {
		console.error('Error starting Epic OAuth:', err);
		error(500, 'Failed to start Epic authorization');
	}
};
