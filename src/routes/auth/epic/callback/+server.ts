import { redirect, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { exchangeCodeForTokens, isEpicEnabled } from '$lib/services/epic/epicAuth.service';
import { logAuditEvent } from '$lib/services/audit.service';

const DEFAULT_ORG_KEY = 'default';

export const GET: RequestHandler = async ({ url, cookies, locals }) => {
	if (!isEpicEnabled()) {
		error(400, 'Epic integration is not enabled');
	}

	const code = url.searchParams.get('code');
	const state = url.searchParams.get('state');
	const errorParam = url.searchParams.get('error');
	const errorDescription = url.searchParams.get('error_description');

	// Handle OAuth errors
	if (errorParam) {
		console.error('Epic OAuth error:', errorParam, errorDescription);
		error(400, `Epic authorization failed: ${errorDescription || errorParam}`);
	}

	// Verify state
	const storedState = cookies.get('epic_oauth_state');
	if (!state || state !== storedState) {
		error(400, 'Invalid state parameter - possible CSRF attack');
	}

	// Clear state cookie
	cookies.delete('epic_oauth_state', { path: '/' });

	if (!code) {
		error(400, 'No authorization code received');
	}

	try {
		const token = await exchangeCodeForTokens(code, DEFAULT_ORG_KEY, {
			userId: locals.user?.id,
			role: locals.user?.role
		});

		await logAuditEvent('epic_callback_success', 'epicToken', token.id, {
			patientId: token.patientId,
			scope: token.scope
		}, {
			userId: locals.user?.id,
			role: locals.user?.role
		});

		redirect(302, '/integrations/epic?connected=true');
	} catch (err) {
		console.error('Epic token exchange error:', err);

		await logAuditEvent('epic_callback_failed', 'epicToken', 'error', {
			error: err instanceof Error ? err.message : 'Unknown error'
		}, {
			userId: locals.user?.id,
			role: locals.user?.role
		});

		error(500, 'Failed to complete Epic authorization');
	}
};
