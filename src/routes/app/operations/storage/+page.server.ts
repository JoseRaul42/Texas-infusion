import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { 
	getStorageUnitStatuses, 
	getTempExcursions,
	recordTemperature
} from '$lib/services/operations/storage.service';
import { getOperationsRepositories } from '$lib/repositories/inmemory/operations.repo';

export const load: PageServerLoad = async ({ parent }) => {
	const { permissions } = await parent();

	const [storageStatuses, openExcursions] = await Promise.all([
		getStorageUnitStatuses(),
		getTempExcursions()
	]);

	// Get recent temp logs (all units, last 20)
	const repos = getOperationsRepositories();
	const allLogs = [];
	for (const status of storageStatuses) {
		const logs = await repos.tempLog.findByStorageUnitId(status.unit.id, 10);
		allLogs.push(...logs);
	}
	// Sort by date, most recent first
	const recentLogs = allLogs
		.sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
		.slice(0, 20);

	return {
		storageStatuses,
		openExcursions,
		recentLogs,
		permissions
	};
};

export const actions: Actions = {
	recordTemp: async ({ request, locals }) => {
		if (!locals.session?.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		const storageUnitId = formData.get('storageUnitId') as string;
		const tempC = parseFloat(formData.get('tempC') as string);
		const notes = formData.get('notes') as string;

		if (!storageUnitId) {
			return fail(400, { error: 'Storage unit is required' });
		}

		if (isNaN(tempC)) {
			return fail(400, { error: 'Valid temperature is required' });
		}

		try {
			await recordTemperature({
				storageUnitId,
				recordedAt: new Date(),
				recordedByUserId: locals.session.user.id,
				tempC,
				source: 'manual',
				notes: notes || undefined
			}, {
				userId: locals.session.user.id,
				role: locals.session.user.role
			});

			return { success: true };
		} catch (error) {
			console.error('Error recording temperature:', error);
			return fail(500, { error: 'Failed to record temperature' });
		}
	}
};

