import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { config } from '$lib/utils/env';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';
import { isEpicConnected, isEpicEnabled, disconnectEpic } from '$lib/services/epic/epicAuth.service';
import { getPatient } from '$lib/services/epic/fhirClient.service';
import { logAuditEvent } from '$lib/services/audit.service';

const DEFAULT_ORG_KEY = 'default';

export const load: PageServerLoad = async ({ locals }) => {
	const repos = getInMemoryRepositories();
	const featureEnabled = isEpicEnabled();

	let isConnected = false;
	let connection = null;

	if (featureEnabled) {
		isConnected = await isEpicConnected(DEFAULT_ORG_KEY);

		if (isConnected) {
			const token = await repos.epicToken.findByOrgKey(DEFAULT_ORG_KEY);
			if (token) {
				connection = {
					issuer: token.issuer,
					expiresAt: token.expiresAt.toISOString(),
					scope: token.scope,
					patientId: token.patientId
				};
			}
		}
	}

	return {
		featureEnabled,
		isConnected,
		connection,
		config: featureEnabled
			? {
					clientId: config.epic.clientId,
					redirectUri: config.epic.redirectUri,
					issuer: config.epic.issuer,
					scopes: config.epic.scopes
				}
			: null
	};
};

export const actions: Actions = {
	disconnect: async ({ locals }) => {
		await disconnectEpic(DEFAULT_ORG_KEY, {
			userId: locals.user?.id,
			role: locals.user?.role
		});

		return { success: true };
	},

	testConnection: async ({ locals }) => {
		try {
			// For testing, we'll try to fetch a test patient
			// In a real scenario, you'd use the patient ID from the token context
			const testPatient = await getPatient('Tbt3KuCY0B5PSrJvCu2j-PlK.aiทดสอบ', DEFAULT_ORG_KEY);

			await logAuditEvent('epic_test', 'epicToken', 'test', { success: !!testPatient }, {
				userId: locals.user?.id,
				role: locals.user?.role
			});

			return {
				success: true,
				testResult: testPatient || { message: 'No patient data returned (expected for sandbox)' }
			};
		} catch (error) {
			return fail(500, {
				error: 'Connection test failed',
				testResult: { error: error instanceof Error ? error.message : 'Unknown error' }
			});
		}
	}
};
