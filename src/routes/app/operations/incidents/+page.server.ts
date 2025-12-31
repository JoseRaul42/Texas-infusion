import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { 
	getIncidentReports,
	createIncidentReport,
	updateIncidentStatus,
	getIncidentStats
} from '$lib/services/operations/incident.service';

export const load: PageServerLoad = async ({ parent }) => {
	const { permissions } = await parent();

	const [incidents, stats] = await Promise.all([
		getIncidentReports(),
		getIncidentStats()
	]);

	return {
		incidents,
		stats,
		permissions
	};
};

export const actions: Actions = {
	createIncident: async ({ request, locals }) => {
		if (!locals.session?.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		
		const incidentType = formData.get('incidentType') as 'hd_spill' | 'exposure' | 'needle_stick' | 'med_error_near_miss' | 'other';
		const occurredAt = formData.get('occurredAt') as string;
		const location = formData.get('location') as string;
		const description = formData.get('description') as string;
		const immediateActionsTaken = formData.get('immediateActionsTaken') as string;
		const medicalEvaluationNeeded = formData.get('medicalEvaluationNeeded') === 'true';
		const supervisorNotified = formData.get('supervisorNotified') === 'true';

		if (!incidentType || !occurredAt || !location || !description) {
			return fail(400, { error: 'Required fields missing' });
		}

		try {
			await createIncidentReport({
				incidentType,
				occurredAt: new Date(occurredAt),
				location,
				reportedByUserId: locals.session.user.id,
				description,
				immediateActionsTaken: immediateActionsTaken || undefined,
				medicalEvaluationNeeded,
				supervisorNotified
			}, {
				userId: locals.session.user.id,
				role: locals.session.user.role
			});

			return { success: true };
		} catch (error) {
			console.error('Error creating incident:', error);
			return fail(500, { error: 'Failed to create incident report' });
		}
	},

	updateStatus: async ({ request, locals }) => {
		if (!locals.session?.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		const incidentId = formData.get('incidentId') as string;
		const status = formData.get('status') as 'open' | 'in_review' | 'closed';

		if (!incidentId || !status) {
			return fail(400, { error: 'Incident ID and status required' });
		}

		try {
			await updateIncidentStatus(incidentId, status, {
				userId: locals.session.user.id,
				role: locals.session.user.role
			});

			return { success: true };
		} catch (error) {
			console.error('Error updating incident status:', error);
			return fail(500, { error: 'Failed to update status' });
		}
	}
};

