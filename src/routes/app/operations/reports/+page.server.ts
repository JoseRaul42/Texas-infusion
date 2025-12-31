import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { getStorageUnits } from '$lib/services/operations/storage.service';
import { 
	exportReceivingLogsCSV, 
	exportTempLogsCSV,
	generateAuditPacketHTML 
} from '$lib/services/operations/export.service';

export const load: PageServerLoad = async ({ parent }) => {
	const { permissions } = await parent();

	const storageUnits = await getStorageUnits(true);

	return {
		storageUnits,
		permissions
	};
};

export const actions: Actions = {
	generateAuditPacket: async ({ request, locals }) => {
		if (!locals.session?.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		const startDate = new Date(formData.get('startDate') as string);
		const endDate = new Date(formData.get('endDate') as string);
		
		const includeReceivingLogs = formData.get('includeReceivingLogs') === 'true';
		const includeExcursions = formData.get('includeExcursions') === 'true';
		const includeWasteManifests = formData.get('includeWasteManifests') === 'true';
		const includeIncidents = formData.get('includeIncidents') === 'true';
		const includeTrainingAttestations = formData.get('includeTrainingAttestations') === 'true';

		if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
			return fail(400, { error: 'Invalid date range' });
		}

		try {
			const html = await generateAuditPacketHTML({
				startDate,
				endDate,
				includeReceivingLogs,
				includeExcursions,
				includeWasteManifests,
				includeIncidents,
				includeTrainingAttestations
			});

			return {
				success: true,
				html,
				contentType: 'text/html'
			};
		} catch (error) {
			console.error('Error generating audit packet:', error);
			return fail(500, { error: 'Failed to generate audit packet' });
		}
	},

	exportReceivingCSV: async ({ request, locals }) => {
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
				filename: `receiving-logs-${startDate.toISOString().split('T')[0]}-${endDate.toISOString().split('T')[0]}.csv`,
				contentType: 'text/csv'
			};
		} catch (error) {
			console.error('Error exporting receiving CSV:', error);
			return fail(500, { error: 'Failed to export CSV' });
		}
	},

	exportTempCSV: async ({ request, locals }) => {
		if (!locals.session?.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		const storageUnitId = formData.get('storageUnitId') as string;
		const startDate = new Date(formData.get('startDate') as string);
		const endDate = new Date(formData.get('endDate') as string);

		if (!storageUnitId) {
			return fail(400, { error: 'Storage unit is required' });
		}

		if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
			return fail(400, { error: 'Invalid date range' });
		}

		try {
			const csv = await exportTempLogsCSV(storageUnitId, startDate, endDate);
			
			return {
				success: true,
				csv,
				filename: `temp-logs-${startDate.toISOString().split('T')[0]}-${endDate.toISOString().split('T')[0]}.csv`,
				contentType: 'text/csv'
			};
		} catch (error) {
			console.error('Error exporting temp CSV:', error);
			return fail(500, { error: 'Failed to export CSV' });
		}
	}
};

