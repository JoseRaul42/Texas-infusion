import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';
import { updateVisitStatus, updateVisitChecklist, recordVitals } from '$lib/services/scheduling.service';
import type { VisitChecklist } from '$lib/models/types';

export const load: PageServerLoad = async ({ params }) => {
	const repos = getInMemoryRepositories();
	const visit = await repos.visit.findById(params.visitId);
	return { visit };
};

export const actions: Actions = {
	updateChecklist: async ({ request, params, locals }) => {
		const formData = await request.formData();
		const section = formData.get('section') as 'preVisit' | 'duringVisit' | 'postVisit';

		const repos = getInMemoryRepositories();
		const visit = await repos.visit.findById(params.visitId);
		if (!visit) return fail(404, { error: 'Visit not found' });

		// Update checklist items based on form data
		const updatedChecklist: VisitChecklist = {
			...visit.checklist,
			[section]: visit.checklist[section].map((item) => ({
				...item,
				completed: formData.get(`item_${item.id}`) === 'on',
				completedAt: formData.get(`item_${item.id}`) === 'on' ? new Date() : undefined
			}))
		};

		await updateVisitChecklist(params.visitId, updatedChecklist, {
			userId: locals.user?.id,
			role: locals.user?.role
		});

		return { success: true };
	},

	recordVitals: async ({ request, params, locals }) => {
		const formData = await request.formData();

		const vitals = {
			bloodPressureSystolic: formData.get('bloodPressureSystolic')
				? parseFloat(formData.get('bloodPressureSystolic') as string)
				: undefined,
			bloodPressureDiastolic: formData.get('bloodPressureDiastolic')
				? parseFloat(formData.get('bloodPressureDiastolic') as string)
				: undefined,
			heartRate: formData.get('heartRate')
				? parseFloat(formData.get('heartRate') as string)
				: undefined,
			temperature: formData.get('temperature')
				? parseFloat(formData.get('temperature') as string)
				: undefined,
			oxygenSaturation: formData.get('oxygenSaturation')
				? parseFloat(formData.get('oxygenSaturation') as string)
				: undefined,
			weight: formData.get('weight')
				? parseFloat(formData.get('weight') as string)
				: undefined
		};

		await recordVitals(params.visitId, vitals, {
			userId: locals.user?.id,
			role: locals.user?.role
		});

		return { success: true };
	},

	startVisit: async ({ params, locals }) => {
		await updateVisitStatus(params.visitId, 'in_progress', {
			userId: locals.user?.id,
			role: locals.user?.role
		});
		return { success: true };
	},

	completeVisit: async ({ params, locals }) => {
		await updateVisitStatus(params.visitId, 'completed', {
			userId: locals.user?.id,
			role: locals.user?.role
		});
		return { success: true };
	}
};

