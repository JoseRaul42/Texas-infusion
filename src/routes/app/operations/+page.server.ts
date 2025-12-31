import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { 
	getDashboardStats, 
	getActiveAlerts,
	acknowledgeAlert 
} from '$lib/services/operations/compliance.service';
import { getReceivingLogs } from '$lib/services/operations/receiving.service';
import { getStorageUnitStatuses } from '$lib/services/operations/storage.service';

export const load: PageServerLoad = async ({ parent }) => {
	const { user, permissions, stats } = await parent();

	// Get additional data for dashboard
	const [alerts, recentReceiving, storageStatuses] = await Promise.all([
		getActiveAlerts(10),
		getReceivingLogs(5),
		getStorageUnitStatuses()
	]);

	return {
		user,
		permissions,
		stats,
		alerts,
		recentReceiving,
		storageStatuses
	};
};

export const actions: Actions = {
	acknowledgeAlert: async ({ request, locals }) => {
		if (!locals.session?.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		const alertId = formData.get('alertId') as string;

		if (!alertId) {
			return fail(400, { error: 'Alert ID required' });
		}

		try {
			await acknowledgeAlert(alertId, locals.session.user.id, {
				userId: locals.session.user.id,
				role: locals.session.user.role
			});

			return { success: true };
		} catch (error) {
			console.error('Error acknowledging alert:', error);
			return fail(500, { error: 'Failed to acknowledge alert' });
		}
	}
};

