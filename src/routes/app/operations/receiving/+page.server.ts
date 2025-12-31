import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { getReceivingLogs, getReceivingItems } from '$lib/services/operations/receiving.service';
import { getPharmacyPartners } from '$lib/services/operations/pharmacy.service';
import { exportReceivingLogsCSV } from '$lib/services/operations/export.service';

export const load: PageServerLoad = async ({ parent }) => {
	const { permissions } = await parent();

	const [logs, partners] = await Promise.all([
		getReceivingLogs(),
		getPharmacyPartners()
	]);

	// Get items for each log
	const itemsByLog: Record<string, Awaited<ReturnType<typeof getReceivingItems>>> = {};
	for (const log of logs) {
		itemsByLog[log.id] = await getReceivingItems(log.id);
	}

	// Calculate stats
	const now = new Date();
	const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
	
	let pendingPutAway = 0;
	let issues = 0;
	
	for (const log of logs) {
		const items = itemsByLog[log.id] || [];
		if (items.some(i => !i.putAwayCompletedAt)) {
			pendingPutAway++;
		}
		if (log.conditionOnArrival !== 'ok' || !log.tamperSealIntact) {
			issues++;
		}
	}

	const stats = {
		total: logs.length,
		thisWeek: logs.filter(l => new Date(l.receivedAt) >= weekAgo).length,
		pendingPutAway,
		issues
	};

	return {
		logs,
		partners,
		itemsByLog,
		stats,
		permissions
	};
};

export const actions: Actions = {
	exportCSV: async ({ request, locals }) => {
		if (!locals.session?.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		const startDate = new Date(formData.get('startDate') as string);
		const endDate = new Date(formData.get('endDate') as string);

		if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
			return fail(400, { error: 'Invalid date range' });
		}

		try {
			const csv = await exportReceivingLogsCSV(startDate, endDate);
			
			return {
				success: true,
				csv,
				filename: `receiving-logs-${startDate.toISOString().split('T')[0]}-${endDate.toISOString().split('T')[0]}.csv`
			};
		} catch (error) {
			console.error('Error exporting CSV:', error);
			return fail(500, { error: 'Failed to export CSV' });
		}
	}
};

